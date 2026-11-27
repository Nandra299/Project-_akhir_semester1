import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ReportSupportService {
  constructor(private readonly prisma: PrismaService) {}

  async findForReport(reportId: number) {
    const exists = await this.prisma.report.findUnique({
      where: { id: reportId },
      select: { id: true },
    });
    if (!exists) {
      throw new NotFoundException('Laporan tidak ditemukan');
    }
    return this.prisma.reportSupport.findMany({
      where: { reportId },
      select: {
        id: true,
        createdAt: true,
        user: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: number, reportId: number) {
    try {
      return await this.prisma.reportSupport.create({
        data: { userId, reportId },
        select: { id: true, userId: true, reportId: true, createdAt: true },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Kamu sudah mendukung laporan ini');
      }
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new NotFoundException('Pengguna atau laporan tidak ditemukan');
      }
      throw error;
    }
  }

  async remove(userId: number, reportId: number) {
    const support = await this.prisma.reportSupport.findUnique({
      where: { userId_reportId: { userId, reportId } },
      select: { id: true },
    });
    if (!support) {
      throw new NotFoundException('Dukungan tidak ditemukan');
    }
    await this.prisma.reportSupport.delete({ where: { id: support.id } });
    return { message: 'Dukungan berhasil dihapus' };
  }
}
