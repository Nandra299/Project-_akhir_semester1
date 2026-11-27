import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, ReportStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateReportUpdateDto } from './dto/create-report-update.dto.js';

@Injectable()
export class ReportUpdateService {
  constructor(private readonly prisma: PrismaService) {}

  async findForReport(reportId: number) {
    const exists = await this.prisma.report.findUnique({
      where: { id: reportId },
      select: { id: true },
    });
    if (!exists) {
      throw new NotFoundException('Laporan tidak ditemukan');
    }
    return this.prisma.reportUpdate.findMany({
      where: { reportId },
      include: { admin: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'asc' },
    });
  }

  async create(reportId: number, adminId: number, dto: CreateReportUpdateDto) {
    try {
      return await this.prisma.$transaction(async (transaction) => {
        await transaction.report.update({
          where: { id: reportId },
          data: { status: dto.status },
        });
        return transaction.reportUpdate.create({
          data: {
            reportId,
            adminId,
            status: dto.status as ReportStatus,
            note: dto.note,
          },
          include: { admin: { select: { id: true, name: true } } },
        });
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('Laporan tidak ditemukan');
      }
      throw error;
    }
  }
}
