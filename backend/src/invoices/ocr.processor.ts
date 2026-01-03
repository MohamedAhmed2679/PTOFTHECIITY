import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OcrService } from './ocr.service';

@Processor('ocr-queue')
@Injectable()
export class OcrProcessor extends WorkerHost {
  constructor(
    private prisma: PrismaService,
    private ocrService: OcrService,
  ) {
    super();
  }

  async process(job: Job<{ invoiceId: string }>): Promise<any> {
    const { invoiceId } = job.data;

    const ocrJob = await this.prisma.ocrJob.findFirst({
      where: { invoiceId, status: 'PENDING' },
    });

    if (!ocrJob) {
      throw new Error('OCR job not found');
    }

    try {
      await this.prisma.ocrJob.update({
        where: { id: ocrJob.id },
        data: { status: 'PROCESSING', startedAt: new Date() },
      });

      const invoice = await this.prisma.invoice.findUnique({
        where: { id: invoiceId },
      });

      await this.prisma.invoice.update({
        where: { id: invoiceId },
        data: { status: 'OCR_PROCESSING' },
      });

      await this.ocrService.processInvoice(invoiceId, invoice.pdfUrl);

      await this.prisma.ocrJob.update({
        where: { id: ocrJob.id },
        data: { status: 'COMPLETED', completedAt: new Date() },
      });

      return { success: true };
    } catch (error) {
      await this.prisma.ocrJob.update({
        where: { id: ocrJob.id },
        data: {
          status: 'FAILED',
          error: error.message,
          completedAt: new Date(),
        },
      });

      await this.prisma.invoice.update({
        where: { id: invoiceId },
        data: { status: 'ERROR' },
      });

      throw error;
    }
  }
}
