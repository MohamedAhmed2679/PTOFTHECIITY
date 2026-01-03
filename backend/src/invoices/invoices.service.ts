import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { AzureStorageService } from './azure-storage.service';

@Injectable()
export class InvoicesService {
  constructor(
    private prisma: PrismaService,
    private azureStorage: AzureStorageService,
    @InjectQueue('ocr-queue') private ocrQueue: Queue,
  ) {}

  async createInvoice(data: {
    type: 'VENDOR' | 'PAYER';
    file: Express.Multer.File;
    channel: 'OUTLOOK' | 'SHAREPOINT' | 'MANUAL_UPLOAD';
  }) {
    const pdfUrl = await this.azureStorage.uploadPdf(data.file);

    const invoice = await this.prisma.invoice.create({
      data: {
        type: data.type,
        pdfUrl,
        status: 'PENDING',
      },
    });

    await this.prisma.ocrJob.create({
      data: {
        invoiceId: invoice.id,
        channel: data.channel,
        status: 'PENDING',
      },
    });

    await this.ocrQueue.add('process-invoice', { invoiceId: invoice.id });

    return invoice;
  }

  async getInvoice(id: string) {
    return this.prisma.invoice.findUnique({
      where: { id },
      include: {
        ocrFields: true,
        exceptions: true,
        ocrJobs: true,
      },
    });
  }

  async listInvoices(filters?: {
    status?: string;
    type?: string;
    page?: number;
    limit?: number;
  }) {
    const { status, type, page = 1, limit = 50 } = filters || {};
    
    const where: any = {};
    if (status) where.status = status;
    if (type) where.type = type;

    const [invoices, total] = await Promise.all([
      this.prisma.invoice.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          exceptions: true,
          _count: {
            select: { ocrFields: true },
          },
        },
      }),
      this.prisma.invoice.count({ where }),
    ]);

    return {
      data: invoices,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getOcrFields(invoiceId: string) {
    return this.prisma.ocrField.findMany({
      where: { invoiceId },
      orderBy: { fieldName: 'asc' },
    });
  }

  async validateInvoice(invoiceId: string) {
    const invoice = await this.getInvoice(invoiceId);
    const exceptions: any[] = [];

    if (!invoice.vendorOrPayerRef) {
      exceptions.push({
        invoiceId,
        type: 'MISSING_VENDOR',
        message: 'Vendor or payer reference is missing',
        severity: 'ERROR',
      });
    }

    if (!invoice.amount || invoice.amount <= 0) {
      exceptions.push({
        invoiceId,
        type: 'INVALID_AMOUNT',
        message: 'Invoice amount is invalid',
        severity: 'ERROR',
      });
    }

    const duplicates = await this.prisma.invoice.findMany({
      where: {
        id: { not: invoiceId },
        invoiceNumber: invoice.invoiceNumber,
        vendorOrPayerRef: invoice.vendorOrPayerRef,
        createdAt: {
          gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000),
        },
      },
    });

    if (duplicates.length > 0) {
      exceptions.push({
        invoiceId,
        type: 'DUPLICATE',
        message: 'Potential duplicate invoice found within 365 days',
        severity: 'WARNING',
      });
    }

    if (exceptions.length > 0) {
      await this.prisma.invoiceException.createMany({
        data: exceptions,
      });
      await this.prisma.invoice.update({
        where: { id: invoiceId },
        data: { status: 'VALIDATION_FAILED' },
      });
    } else {
      await this.prisma.invoice.update({
        where: { id: invoiceId },
        data: { status: 'VALIDATED' },
      });
    }

    return { valid: exceptions.length === 0, exceptions };
  }

  async transferToAp(invoiceId: string) {
    const invoice = await this.getInvoice(invoiceId);

    if (invoice.status !== 'VALIDATED') {
      throw new Error('Invoice must be validated before transfer');
    }

    await this.prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        status: 'TRANSFERRED',
        transferredAt: new Date(),
      },
    });

    return { success: true, message: 'Invoice transferred to AP ledger' };
  }
}
