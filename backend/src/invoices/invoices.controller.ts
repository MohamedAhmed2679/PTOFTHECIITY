import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Res,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { InvoicesService } from './invoices.service';
import { AzureStorageService } from './azure-storage.service';

@Controller('invoices')
@UseGuards(AuthGuard('jwt'))
export class InvoicesController {
  constructor(
    private invoicesService: InvoicesService,
    private azureStorage: AzureStorageService,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async createInvoice(
    @UploadedFile() file: Express.Multer.File,
    @Query('type') type: 'VENDOR' | 'PAYER',
    @Query('channel') channel: 'OUTLOOK' | 'SHAREPOINT' | 'MANUAL_UPLOAD',
  ) {
    return this.invoicesService.createInvoice({
      type,
      file,
      channel: channel || 'MANUAL_UPLOAD',
    });
  }

  @Get()
  async listInvoices(
    @Query('status') status?: string,
    @Query('type') type?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.invoicesService.listInvoices({
      status,
      type,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 50,
    });
  }

  @Get(':id')
  async getInvoice(@Param('id') id: string) {
    return this.invoicesService.getInvoice(id);
  }

  @Get(':id/ocr-fields')
  async getOcrFields(@Param('id') id: string) {
    return this.invoicesService.getOcrFields(id);
  }

  @Get(':id/pdf')
  async getPdf(@Param('id') id: string, @Res() res: Response) {
    const invoice = await this.invoicesService.getInvoice(id);
    const pdfBuffer = await this.azureStorage.downloadPdf(invoice.pdfUrl);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="invoice-${id}.pdf"`);
    res.send(pdfBuffer);
  }

  @Post(':id/validate')
  async validateInvoice(@Param('id') id: string) {
    return this.invoicesService.validateInvoice(id);
  }

  @Post(':id/transfer')
  async transferToAp(@Param('id') id: string) {
    return this.invoicesService.transferToAp(id);
  }
}
