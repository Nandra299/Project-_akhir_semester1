import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthUser } from '../auth/types/jwt-payload.type.js';
import { Roles } from '../auth/decorator/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guards.js';
import { CreateReportUpdateDto } from './dto/create-report-update.dto.js';
import { ReportUpdateService } from './reportupdate.service.js';

type AuthenticatedRequest = { user: AuthUser };

@Controller('reports/:reportId/updates')
export class ReportUpdateController {
  constructor(private readonly updates: ReportUpdateService) {}

  @Get()
  findForReport(@Param('reportId', ParseIntPipe) reportId: number) {
    return this.updates.findForReport(reportId);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  create(
    @Param('reportId', ParseIntPipe) reportId: number,
    @Request() request: AuthenticatedRequest,
    @Body() dto: CreateReportUpdateDto,
  ) {
    return this.updates.create(reportId, request.user.userId, dto);
  }
}
