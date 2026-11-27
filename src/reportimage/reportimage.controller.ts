import {
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Request,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthUser } from '../auth/types/jwt-payload.type.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { MulterFile } from '../supabase-storage/supabase-storage.service.js';
import { ReportImageService } from './reportimage.service.js';

type AuthenticatedRequest = { user: AuthUser };

@Controller('reports/:reportId/images')
export class ReportImageController {
  constructor(private readonly images: ReportImageService) {}

  @Get()
  findForReport(@Param('reportId', ParseIntPipe) reportId: number) {
    return this.images.findForReport(reportId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }),
  )
  upload(
    @Param('reportId', ParseIntPipe) reportId: number,
    @Request() request: AuthenticatedRequest,
    @UploadedFile() file: MulterFile | undefined,
  ) {
    return this.images.upload(
      reportId,
      request.user.userId,
      request.user.role,
      file,
    );
  }

  @Delete(':imageId')
  @UseGuards(JwtAuthGuard)
  remove(
    @Param('reportId', ParseIntPipe) reportId: number,
    @Param('imageId', ParseIntPipe) imageId: number,
    @Request() request: AuthenticatedRequest,
  ) {
    return this.images.remove(
      reportId,
      imageId,
      request.user.userId,
      request.user.role,
    );
  }
}
