import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async log(data: {
    actorUpn: string;
    entity: string;
    action: string;
    details?: any;
  }) {
    return this.prisma.auditEvent.create({
      data: {
        actorUpn: data.actorUpn,
        entity: data.entity,
        action: data.action,
        details: data.details || {},
      },
    });
  }

  async list(filters?: {
    actorUpn?: string;
    entity?: string;
    startDate?: Date;
    endDate?: Date;
    page?: number;
    limit?: number;
  }) {
    const { actorUpn, entity, startDate, endDate, page = 1, limit = 50 } = filters || {};
    
    const where: any = {};
    if (actorUpn) where.actorUpn = actorUpn;
    if (entity) where.entity = entity;
    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) where.timestamp.gte = startDate;
      if (endDate) where.timestamp.lte = endDate;
    }

    const [events, total] = await Promise.all([
      this.prisma.auditEvent.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { timestamp: 'desc' },
        include: {
          actorUser: true,
        },
      }),
      this.prisma.auditEvent.count({ where }),
    ]);

    return {
      data: events,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
