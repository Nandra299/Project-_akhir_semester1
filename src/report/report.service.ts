import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ReportStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateReportDto } from './dto/create-report.dto.js';

@Injectable()
export class ReportService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateReportDto) {
    const category = await this.prisma.category.findFirst({
      where: { id: dto.categoryId, isActive: true },
      select: { id: true },
    });
    if (!category) {
      throw new NotFoundException('Kategori tidak ditemukan atau tidak aktif');
    }

    return this.prisma.report.create({
      data: {
        userId,
        categoryId: dto.categoryId,
        title: dto.title,
        description: dto.description,
        address: dto.address,
        latitude: dto.latitude,
        longitude: dto.longitude,
      },
      include: {
        category: true,
        images: true,
        _count: { select: { supports: true } },
      },
    });
  }

  findAll(status?: string) {
    let parsedStatus: ReportStatus | undefined;
    if (status !== undefined) {
      if (!Object.values(ReportStatus).some((value) => value === status)) {
        throw new BadRequestException('Status laporan tidak valid');
      }
      parsedStatus = status as ReportStatus;
    }

    return this.prisma.report.findMany({
      where: parsedStatus ? { status: parsedStatus } : undefined,
      include: {
        category: true,
        images: true,
        _count: { select: { supports: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const report = await this.prisma.report.findUnique({
      where: { id },
      include: {
        category: true,
        images: true,
        _count: { select: { supports: true } },
      },
    });
    if (!report) {
      throw new NotFoundException('Laporan tidak ditemukan');
    }
    return report;
  }

  findMine(userId: number) {
    return this.prisma.report.findMany({
      where: { userId },
      include: {
        category: true,
        images: true,
        _count: { select: { supports: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async assertCanManage(reportId: number, userId: number, role: string) {
    const report = await this.prisma.report.findUnique({
      where: { id: reportId },
      select: { userId: true },
    });
    if (!report) {
      throw new NotFoundException('Laporan tidak ditemukan');
    }
    if (role !== 'ADMIN' && report.userId !== userId) {
      throw new ForbiddenException('Tidak diizinkan mengubah laporan ini');
    }
  }

  async assertExists(reportId: number) {
    const exists = await this.prisma.report.findUnique({
      where: { id: reportId },
      select: { id: true },
    });
    if (!exists) {
      throw new NotFoundException('Laporan tidak ditemukan');
    }
  }
}
