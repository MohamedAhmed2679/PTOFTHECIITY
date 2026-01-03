import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RecruitingService } from './recruiting.service';

@Controller('recruiting')
@UseGuards(AuthGuard('jwt'))
export class RecruitingController {
  constructor(private recruitingService: RecruitingService) {}

  @Post('requisitions')
  async createRequisition(@Body() data: any) {
    return this.recruitingService.createRequisition(data);
  }

  @Get('requisitions')
  async listRequisitions() {
    return this.recruitingService.listRequisitions();
  }

  @Post('candidates')
  async createCandidate(@Body() data: any) {
    return this.recruitingService.createCandidate(data);
  }

  @Get('candidates')
  async listCandidates() {
    return this.recruitingService.listCandidates();
  }

  @Post('applications')
  async createApplication(@Body() data: any) {
    return this.recruitingService.createApplication(data);
  }

  @Post('interviews')
  async scheduleInterview(@Body() data: any) {
    return this.recruitingService.scheduleInterview(data);
  }

  @Post('offers')
  async createOffer(@Body() data: any) {
    return this.recruitingService.createOffer(data);
  }
}
