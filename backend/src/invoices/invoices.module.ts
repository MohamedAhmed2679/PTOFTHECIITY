import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { InvoicesController } from './invoices.controller';
import { InvoicesService } from './invoices.service';
import { OcrService } from './ocr.service';
import { OcrProcessor } from './ocr.processor';
import { AzureStorageService } from './azure-storage.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'ocr-queue',
    }),
  ],
  controllers: [InvoicesController],
  providers: [InvoicesService, OcrService, OcrProcessor, AzureStorageService],
  exports: [InvoicesService],
})
export class InvoicesModule {}
