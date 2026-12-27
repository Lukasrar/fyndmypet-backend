import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { PetsModule } from './pets/pets.module.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ThrottlerModule } from '@nestjs/throttler';
import { FIFTEEN_MINUTES, ONE_HOUR } from './util/index.js';
import { QrScanModule } from './qr-scan/qr-scan.module.js';
import { ModerationModule } from './moderation/moderation.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('MONGODB_URI'),
      }),
    }),
    ThrottlerModule.forRoot([
      {
        name: 'forgot-password',
        ttl: FIFTEEN_MINUTES,
        limit: 5,
      },
      {
        name: 'photo-upload',
        ttl: ONE_HOUR,
        limit: 10,
      },
    ]),
    PetsModule,
    UsersModule,
    AuthModule,
    QrScanModule,
    ModerationModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
