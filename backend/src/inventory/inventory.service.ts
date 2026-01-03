import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  async createItem(data: any) {
    return this.prisma.inventoryItem.create({ data });
  }

  async listItems() {
    return this.prisma.inventoryItem.findMany({
      include: {
        stockLevels: {
          include: { clinic: true },
        },
      },
    });
  }

  async getStockLevels(clinicId?: string) {
    const where = clinicId ? { clinicId } : {};
    return this.prisma.stockLevel.findMany({
      where,
      include: {
        item: true,
        clinic: true,
      },
    });
  }

  async updateStockLevel(data: any) {
    return this.prisma.stockLevel.upsert({
      where: {
        itemId_clinicId: {
          itemId: data.itemId,
          clinicId: data.clinicId,
        },
      },
      update: { quantity: data.quantity },
      create: data,
    });
  }
}
