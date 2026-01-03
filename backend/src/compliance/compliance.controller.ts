import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ComplianceService } from './compliance.service';

@Controller('compliance')
@UseGuards(AuthGuard('jwt'))
export class ComplianceController {
  constructor(private complianceService: ComplianceService) {}

  @Get('licenses/expiring')
  async getExpiringLicenses(@Query('days') days?: string) {
    return this.complianceService.getExpiringLicenses(
      days ? parseInt(days) : 30,
    );
  }

  @Post('credentials')
  async createCredential(@Body() data: any) {
    return this.complianceService.createCredential(data);
  }

  @Get('credentials')
  async listCredentials(@Query('workerId') workerId?: string) {
    return this.complianceService.listCredentials(workerId);
  }
}
