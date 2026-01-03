import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InsuranceService {
  constructor(private prisma: PrismaService) {}

  async createPayer(data: any) {
    return this.prisma.payer.create({ data });
  }

  async listPayers() {
    return this.prisma.payer.findMany({
      include: {
        contracts: true,
        _count: {
          select: { claims: true },
        },
      },
    });
  }

  async createContract(data: any) {
    return this.prisma.payerContract.create({ data });
  }

  async createClaim(data: any) {
    return this.prisma.claim.create({ data });
  }

  async listClaims(filters?: any) {
    return this.prisma.claim.findMany({
      include: {
        payer: true,
        denials: true,
        remittances: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
