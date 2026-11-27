import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  MulterFile,
  SupabaseStorageService,
} from '../supabase-storage/supabase-storage.service.js';
import { ReportService } from '../report/report.service.js';

@Injectable()
export class ReportImageService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: SupabaseStorageService,
    private readonly reports: ReportService,
  ) {}

  async findForReport(reportId: number) {
    await this.reports.assertExists(reportId);
    return this.prisma.reportImage.findMany({
      where: { reportId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async upload(
    reportId: number,
    userId: number,
    role: string,
    file: MulterFile | undefined,
  ) {
    await this.reports.assertCanManage(reportId, userId, role);
    if (!file?.buffer?.length) {
      throw new BadRequestException('File gambar wajib diunggah');
    }
    if (
      !['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(
        file.mimetype,
      )
    ) {
      throw new BadRequestException('File harus berupa gambar');
    }

    const objectPath = `reports/${reportId}/${randomUUID()}`;
    const uploaded = await this.storage.uploadFile(file, objectPath);
    if (!uploaded.publicUrl) {
      await this.storage.deleteFile(uploaded.path);
      throw new BadRequestException('URL foto tidak dapat dibuat');
    }
    return this.prisma.reportImage.create({
      data: { reportId, imageUrl: uploaded.publicUrl },
    });
  }

  private getObjectPath(imageUrl: string): string {
    let url: URL;
    try {
      url = new URL(imageUrl);
    } catch {
      throw new BadRequestException('URL foto tersimpan tidak valid');
    }

    const marker = `/storage/v1/object/public/${this.storage.getBucketName()}/`;
    const pathStart = url.pathname.indexOf(marker);
    if (pathStart === -1) {
      throw new BadRequestException('Foto bukan berasal dari bucket aplikasi');
    }
    return decodeURIComponent(url.pathname.slice(pathStart + marker.length));
  }

  async remove(
    reportId: number,
    imageId: number,
    userId: number,
    role: string,
  ) {
    await this.reports.assertCanManage(reportId, userId, role);
    const image = await this.prisma.reportImage.findFirst({
      where: { id: imageId, reportId },
    });
    if (!image) {
      throw new NotFoundException('Foto laporan tidak ditemukan');
    }

    await this.storage.deleteFile(this.getObjectPath(image.imageUrl));
    await this.prisma.reportImage.delete({ where: { id: imageId } });
    return { message: 'Foto laporan berhasil dihapus' };
  }
}
