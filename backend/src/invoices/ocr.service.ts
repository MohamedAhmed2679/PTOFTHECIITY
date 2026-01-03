import { Injectable } from '@nestjs/common';
import { AzureKeyCredential, DocumentAnalysisClient } from '@azure/ai-form-recognizer';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OcrService {
  private client: DocumentAnalysisClient;

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    const endpoint = this.configService.get('AZURE_FORM_RECOGNIZER_ENDPOINT');
    const key = this.configService.get('AZURE_FORM_RECOGNIZER_KEY');
    
    if (endpoint && key) {
      this.client = new DocumentAnalysisClient(
        endpoint,
        new AzureKeyCredential(key),
      );
    }
  }

  async processInvoice(invoiceId: string, pdfUrl: string) {
    if (!this.client) {
      throw new Error('Azure Form Recognizer not configured');
    }

    const poller = await this.client.beginAnalyzeDocumentFromUrl(
      'prebuilt-invoice',
      pdfUrl,
    );

    const result = await poller.pollUntilDone();

    if (!result.documents || result.documents.length === 0) {
      throw new Error('No invoice data extracted');
    }

    const document = result.documents[0];
    const fields = document.fields;

    const ocrFields: any[] = [];
    const updates: any = {
      status: 'OCR_COMPLETE',
    };

    if (fields?.VendorName?.content) {
      updates.vendorOrPayerRef = fields.VendorName.content;
      ocrFields.push({
        invoiceId,
        fieldName: 'VendorName',
        fieldValue: fields.VendorName.content,
        confidence: fields.VendorName.confidence,
        bboxJson: this.getBoundingBox(fields.VendorName),
      });
    }

    if (fields?.InvoiceId?.content) {
      updates.invoiceNumber = fields.InvoiceId.content;
      ocrFields.push({
        invoiceId,
        fieldName: 'InvoiceId',
        fieldValue: fields.InvoiceId.content,
        confidence: fields.InvoiceId.confidence,
        bboxJson: this.getBoundingBox(fields.InvoiceId),
      });
    }

    if (fields?.InvoiceDate?.content) {
      updates.invoiceDate = new Date(fields.InvoiceDate.content);
      ocrFields.push({
        invoiceId,
        fieldName: 'InvoiceDate',
        fieldValue: fields.InvoiceDate.content,
        confidence: fields.InvoiceDate.confidence,
        bboxJson: this.getBoundingBox(fields.InvoiceDate),
      });
    }

    if (fields?.DueDate?.content) {
      updates.dueDate = new Date(fields.DueDate.content);
      ocrFields.push({
        invoiceId,
        fieldName: 'DueDate',
        fieldValue: fields.DueDate.content,
        confidence: fields.DueDate.confidence,
        bboxJson: this.getBoundingBox(fields.DueDate),
      });
    }

    if (fields?.InvoiceTotal?.content) {
      const amount = parseFloat(fields.InvoiceTotal.content.replace(/[^0-9.-]+/g, ''));
      updates.amount = amount;
      ocrFields.push({
        invoiceId,
        fieldName: 'InvoiceTotal',
        fieldValue: fields.InvoiceTotal.content,
        confidence: fields.InvoiceTotal.confidence,
        bboxJson: this.getBoundingBox(fields.InvoiceTotal),
      });
    }

    if (fields?.CurrencyCode?.content) {
      updates.currency = fields.CurrencyCode.content;
      ocrFields.push({
        invoiceId,
        fieldName: 'CurrencyCode',
        fieldValue: fields.CurrencyCode.content,
        confidence: fields.CurrencyCode.confidence,
        bboxJson: this.getBoundingBox(fields.CurrencyCode),
      });
    }

    await this.prisma.$transaction([
      this.prisma.invoice.update({
        where: { id: invoiceId },
        data: updates,
      }),
      this.prisma.ocrField.createMany({
        data: ocrFields,
      }),
    ]);

    return {
      success: true,
      fieldsExtracted: ocrFields.length,
    };
  }

  private getBoundingBox(field: any): any {
    if (!field.boundingRegions || field.boundingRegions.length === 0) {
      return null;
    }
    
    const region = field.boundingRegions[0];
    return {
      pageNumber: region.pageNumber,
      polygon: region.polygon,
    };
  }
}
