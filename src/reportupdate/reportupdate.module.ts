import { Module } from '@nestjs/common';
import { ReportUpdateController } from './reportupdate.controller.js';
import { ReportUpdateService } from './reportupdate.service.js';
import { RolesGuard } from '../auth/guards/roles.guards.js';

@Module({
  controllers: [ReportUpdateController],
  providers: [ReportUpdateService, RolesGuard],
})
export class ReportUpdateModule {}
