import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FinanceService } from './finance.service';

@Controller('finance')
@UseGuards(AuthGuard('jwt'))
export class FinanceController {
  constructor(private financeService: FinanceService) {}

  @Post('pay-rates')
  async createPayRate(@Body() data: any) {
    return this.financeService.createPayRate(data);
  }

  @Get('pay-rates')
  async getPayRates(@Query('workerId') workerId?: string) {
    return this.financeService.getPayRates(workerId);
  }

  @Post('bill-rates')
  async createBillRate(@Body() data: any) {
    return this.financeService.createBillRate(data);
  }

  @Get('bill-rates')
  async getBillRates(@Query('clinicId') clinicId?: string) {
    return this.financeService.getBillRates(clinicId);
  }

  @Get('margins')
  async getMargins() {
    return this.financeService.getMargins();
  }
}
