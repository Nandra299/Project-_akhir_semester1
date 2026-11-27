import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { SupabaseStorageModule } from './supabase-storage/supabase-storage.module.js';
import { BcryptModule } from './bcrypt/bcrypt.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UserModule } from './user/user.module.js';
import { CategoryModule } from './category/category.module.js';
import { ReportModule } from './report/report.module.js';
import { ReportImageModule } from './reportimage/reportimage.module.js';
import { ReportSupportModule } from './reportsuppoart/reportsuppoart.module.js';
import { ReportUpdateModule } from './reportupdate/reportupdate.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    SupabaseStorageModule,
    BcryptModule,
    AuthModule,
    UserModule,
    CategoryModule,
    ReportModule,
    ReportImageModule,
    ReportSupportModule,
    ReportUpdateModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
