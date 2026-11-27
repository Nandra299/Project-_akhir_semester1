import {
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthUser } from '../auth/types/jwt-payload.type.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { ReportSupportService } from './reportsuppoart.service.js';

type AuthenticatedRequest = { user: AuthUser };

@Controller('reports/:reportId/supports')
export class ReportSupportController {
  constructor(private readonly supports: ReportSupportService) {}

  @Get()
  findForReport(@Param('reportId', ParseIntPipe) reportId: number) {
    return this.supports.findForReport(reportId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Param('reportId', ParseIntPipe) reportId: number,
    @Request() request: AuthenticatedRequest,
  ) {
    return this.supports.create(request.user.userId, reportId);
  }

  @Delete('me')
  @UseGuards(JwtAuthGuard)
  remove(
    @Param('reportId', ParseIntPipe) reportId: number,
    @Request() request: AuthenticatedRequest,
  ) {
    return this.supports.remove(request.user.userId, reportId);
  }
}
