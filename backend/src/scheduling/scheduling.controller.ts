import { Controller, Get, Post, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { SchedulingService } from './scheduling.service';

@Controller('scheduling')
@UseGuards(AuthGuard('jwt'))
export class SchedulingController {
  constructor(private schedulingService: SchedulingService) {}

  @Post('schedules')
  async createSchedule(@Body() data: any) {
    return this.schedulingService.createSchedule(data);
  }

  @Get('schedules')
  async listSchedules() {
    return this.schedulingService.listSchedules();
  }

  @Post('timesheets')
  async createTimesheet(@Body() data: any) {
    return this.schedulingService.createTimesheet(data);
  }

  @Get('timesheets')
  async listTimesheets() {
    return this.schedulingService.listTimesheets();
  }

  @Patch('timesheets/:id/approve')
  async approveTimesheet(@Param('id') id: string, @Body() body: any) {
    return this.schedulingService.approveTimesheet(id, body.approvedBy);
  }
}
