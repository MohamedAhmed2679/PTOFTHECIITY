import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FinanceService {
  constructor(private prisma: PrismaService) {}

  async createPayRate(data: any) {
    return this.prisma.payRate.create({ data });
  }

  async createBillRate(data: any) {
    return this.prisma.billRate.create({ data });
  }

  async getPayRates(workerId?: string) {
    const where = workerId ? { workerId } : {};
    return this.prisma.payRate.findMany({
      where,
      include: { worker: { include: { user: true } } },
      orderBy: { effectiveFrom: 'desc' },
    });
  }

  async getBillRates(clinicId?: string) {
    const where = clinicId ? { clinicId } : {};
    return this.prisma.billRate.findMany({
      where,
      include: { clinic: true },
      orderBy: { effectiveFrom: 'desc' },
    });
  }

  async getMargins() {
    // Calculate pay vs bill margins (simplified)
    return {
      message: 'Margin analytics would be calculated here',
    };
  }
}
