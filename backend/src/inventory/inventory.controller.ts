import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { InventoryService } from './inventory.service';

@Controller('inventory')
@UseGuards(AuthGuard('jwt'))
export class InventoryController {
  constructor(private inventoryService: InventoryService) {}

  @Post('items')
  async createItem(@Body() data: any) {
    return this.inventoryService.createItem(data);
  }

  @Get('items')
  async listItems() {
    return this.inventoryService.listItems();
  }

  @Get('stock')
  async getStockLevels(@Query('clinicId') clinicId?: string) {
    return this.inventoryService.getStockLevels(clinicId);
  }

  @Post('stock')
  async updateStockLevel(@Body() data: any) {
    return this.inventoryService.updateStockLevel(data);
  }
}
