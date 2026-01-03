import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AdminService } from './admin.service';

@Controller('admin')
@UseGuards(AuthGuard('jwt'))
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('ca-status')
  async getConditionalAccessStatus() {
    return this.adminService.getConditionalAccessStatus();
  }

  @Get('dlp-status')
  async getDlpStatus() {
    return this.adminService.getDlpStatus();
  }

  @Get('pdpl-compliance')
  async getPdplCompliance() {
    return this.adminService.getPdplCompliance();
  }

  @Get('dpo-registries')
  async listDpoRegistries() {
    return this.adminService.listDpoRegistries();
  }

  @Post('dpo-registries')
  async createDpoRegistry(@Body() data: any) {
    return this.adminService.createDpoRegistry(data);
  }
}
