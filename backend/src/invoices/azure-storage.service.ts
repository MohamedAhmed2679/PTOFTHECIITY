import { Injectable } from '@nestjs/common';
import { BlobServiceClient } from '@azure/storage-blob';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AzureStorageService {
  private blobServiceClient: BlobServiceClient;
  private containerName: string;

  constructor(private configService: ConfigService) {
    const accountName = this.configService.get('AZURE_STORAGE_ACCOUNT_NAME');
    const accountKey = this.configService.get('AZURE_STORAGE_ACCOUNT_KEY');
    this.containerName = this.configService.get('AZURE_STORAGE_CONTAINER_NAME', 'invoices');

    if (accountName && accountKey) {
      const connectionString = `DefaultEndpointsProtocol=https;AccountName=${accountName};AccountKey=${accountKey};EndpointSuffix=core.windows.net`;
      this.blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
    }
  }

  async uploadPdf(file: Express.Multer.File): Promise<string> {
    if (!this.blobServiceClient) {
      throw new Error('Azure Storage not configured');
    }

    const containerClient = this.blobServiceClient.getContainerClient(this.containerName);
    
    await containerClient.createIfNotExists({
      access: 'blob',
    });

    const blobName = `${uuidv4()}-${file.originalname}`;
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);

    await blockBlobClient.uploadData(file.buffer, {
      blobHTTPHeaders: {
        blobContentType: 'application/pdf',
      },
    });

    return blockBlobClient.url;
  }

  async downloadPdf(blobUrl: string): Promise<Buffer> {
    if (!this.blobServiceClient) {
      throw new Error('Azure Storage not configured');
    }

    const containerClient = this.blobServiceClient.getContainerClient(this.containerName);
    const blobName = blobUrl.split('/').pop();
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);

    const downloadResponse = await blockBlobClient.download();
    const chunks: Buffer[] = [];
    
    for await (const chunk of downloadResponse.readableStreamBody) {
      chunks.push(Buffer.from(chunk));
    }

    return Buffer.concat(chunks);
  }
}
