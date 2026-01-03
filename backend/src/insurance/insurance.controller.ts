import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { InsuranceService } from './insurance.service';

@Controller('insurance')
@UseGuards(AuthGuard('jwt'))
export class InsuranceController {
  constructor(private insuranceService: InsuranceService) {}

  @Post('payers')
  async createPayer(@Body() data: any) {
    return this.insuranceService.createPayer(data);
  }

  @Get('payers')
  async listPayers() {
    return this.insuranceService.listPayers();
  }

  @Post('contracts')
  async createContract(@Body() data: any) {
    return this.insuranceService.createContract(data);
  }

  @Post('claims')
  async createClaim(@Body() data: any) {
    return this.insuranceService.createClaim(data);
  }

  @Get('claims')
  async listClaims() {
    return this.insuranceService.listClaims();
  }
}
