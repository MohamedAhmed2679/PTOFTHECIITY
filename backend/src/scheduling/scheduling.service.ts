import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SchedulingService {
  constructor(private prisma: PrismaService) {}

  async createSchedule(data: any) {
    return this.prisma.schedule.create({ data });
  }

  async listSchedules(filters?: any) {
    return this.prisma.schedule.findMany({
      include: {
        worker: { include: { user: true } },
        clinic: true,
      },
      orderBy: { startTime: 'asc' },
    });
  }

  async createTimesheet(data: any) {
    return this.prisma.timesheet.create({ data });
  }

  async listTimesheets() {
    return this.prisma.timesheet.findMany({
      include: {
        worker: { include: { user: true } },
        lines: true,
      },
      orderBy: { weekStart: 'desc' },
    });
  }

  async approveTimesheet(id: string, approvedBy: string) {
    return this.prisma.timesheet.update({
      where: { id },
      data: {
        status: 'APPROVED',
        approvedAt: new Date(),
        approvedBy,
      },
    });
  }
}
