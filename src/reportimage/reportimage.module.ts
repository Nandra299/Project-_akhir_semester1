import { Module } from '@nestjs/common';
import { ReportModule } from '../report/report.module.js';
import { ReportImageController } from './reportimage.controller.js';
import { ReportImageService } from './reportimage.service.js';

@Module({
  imports: [ReportModule],
  controllers: [ReportImageController],
  providers: [ReportImageService],
})
export class ReportImageModule {}
