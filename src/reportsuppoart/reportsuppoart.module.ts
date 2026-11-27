import { Module } from '@nestjs/common';
import { ReportSupportController } from './reportsuppoart.controller.js';
import { ReportSupportService } from './reportsuppoart.service.js';

@Module({
  controllers: [ReportSupportController],
  providers: [ReportSupportService],
})
export class ReportSupportModule {}
