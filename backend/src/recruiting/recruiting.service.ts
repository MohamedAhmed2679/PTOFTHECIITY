import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RecruitingService {
  constructor(private prisma: PrismaService) {}

  async createRequisition(data: any) {
    return this.prisma.jobRequisition.create({ data });
  }

  async listRequisitions(filters?: any) {
    return this.prisma.jobRequisition.findMany({
      include: {
        clinic: true,
        hiringManager: true,
        _count: {
          select: { applications: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createCandidate(data: any) {
    return this.prisma.candidate.create({ data });
  }

  async listCandidates() {
    return this.prisma.candidate.findMany({
      include: {
        applications: {
          include: { requisition: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createApplication(data: any) {
    return this.prisma.application.create({
      data,
      include: {
        candidate: true,
        requisition: true,
      },
    });
  }

  async scheduleInterview(data: any) {
    return this.prisma.interview.create({ data });
  }

  async createOffer(data: any) {
    return this.prisma.offer.create({
      data,
      include: {
        candidate: true,
        requisition: true,
      },
    });
  }
}
