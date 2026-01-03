import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ComplianceService {
  constructor(private prisma: PrismaService) {}

  async getExpiringLicenses(days: number = 30) {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    return this.prisma.credential.findMany({
      where: {
        expiryDate: {
          lte: futureDate,
        },
        status: 'ACTIVE',
      },
      include: {
        worker: {
          include: {
            user: true,
            clinic: true,
          },
        },
      },
      orderBy: { expiryDate: 'asc' },
    });
  }

  async createCredential(data: any) {
    return this.prisma.credential.create({ data });
  }

  async listCredentials(workerId?: string) {
    const where = workerId ? { workerId } : {};
    return this.prisma.credential.findMany({
      where,
      include: {
        worker: { include: { user: true } },
      },
      orderBy: { expiryDate: 'asc' },
    });
  }
}
