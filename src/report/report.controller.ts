import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthUser } from '../auth/types/jwt-payload.type.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CreateReportDto } from './dto/create-report.dto.js';
import { ReportService } from './report.service.js';

type AuthenticatedRequest = { user: AuthUser };

@Controller('reports')
export class ReportController {
  constructor(private readonly reports: ReportService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Request() request: AuthenticatedRequest,
    @Body() dto: CreateReportDto,
  ) {
    return this.reports.create(request.user.userId, dto);
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  findMine(@Request() request: AuthenticatedRequest) {
    return this.reports.findMine(request.user.userId);
  }

  @Get()
  findAll(@Query('status') status?: string) {
    return this.reports.findAll(status);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.reports.findOne(id);
  }
}
