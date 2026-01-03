import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getConditionalAccessStatus() {
    return {
      message: 'Conditional Access policies configured in Entra ID',
      policies: [
        { name: 'Require MFA for all users', enabled: true },
        { name: 'Block legacy authentication', enabled: true },
        { name: 'Device compliance for Finance/Admin', enabled: true },
      ],
    };
  }

  async getDlpStatus() {
    return {
      message: 'Microsoft Purview DLP policies',
      policies: [
        { name: 'HR Data Protection', scope: ['Outlook', 'SharePoint', 'Teams'], enabled: true },
        { name: 'Finance Data Protection', scope: ['Outlook', 'OneDrive'], enabled: true },
        { name: 'Power BI Sensitivity Labels', scope: ['Power BI'], enabled: true },
      ],
    };
  }

  async getPdplCompliance() {
    const dpoRegistries = await this.prisma.dpoRegistry.findMany({
      where: { status: 'ACTIVE' },
    });

    return {
      licenseNumber: process.env.PDPL_LICENSE_NUMBER,
      registrationDate: process.env.PDPL_REGISTRATION_DATE,
      dpoRegistries,
      breachSlaHours: parseInt(process.env.BREACH_NOTIFICATION_SLA_HOURS || '72'),
      crossBorderTransfers: {
        permitted: true,
        regions: ['EU', 'US'],
      },
    };
  }

  async listDpoRegistries() {
    return this.prisma.dpoRegistry.findMany({
      orderBy: { registeredAt: 'desc' },
    });
  }

  async createDpoRegistry(data: any) {
    return this.prisma.dpoRegistry.create({ data });
  }
}
