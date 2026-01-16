import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ServeStaticModule } from '@nestjs/serve-static'; // ✅ 1. เพิ่ม Import
import { join } from 'path'; // ✅ 2. เพิ่ม Import path
import { ProductsModule } from './products/products.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        // ใช้ key MONGODB_URI ตามโค้ดเดิมของคุณ
        uri: configService.get<string>('MONGODB_URI') || 'mongodb://localhost:27017/sarawut_shop',
      }),
      inject: [ConfigService],
    }),

    // ✅ 3. เพิ่ม ServeStaticModule เพื่อเปิดการเข้าถึงไฟล์รูปภาพ
    ServeStaticModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        // อ่านค่า UPLOAD_DEST จาก .env (ถ้าไม่มีใช้ค่า default './uploads')
        const uploadDest = configService.get<string>('UPLOAD_DEST') || './uploads';
        return [{
          rootPath: join(process.cwd(), uploadDest), // ชี้ไปที่โฟลเดอร์เก็บไฟล์จริง
          serveRoot: '/uploads',                     // URL Prefix (เช่น http://localhost:3001/uploads/...)
        }];
      },
    }),

    ProductsModule,
    AuthModule,
    UsersModule,
  ],
})
export class AppModule {}