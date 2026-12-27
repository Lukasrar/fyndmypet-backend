import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/auth.guard.js';
import { PetsService } from './pets.service.js';
import { CreatePetDto } from './dtos/create-pet.dto.js';
import { CurrentUser } from '../decorators/current-user.decorator.js';
import * as jwtStrategy from '../auth/jwt.strategy.js';
import { UpdatePetDto } from './dtos/update-pet.dto.js';
import { FileInterceptor } from '@nestjs/platform-express';
import 'multer';
import { MarkLostDto } from '../auth/dtos/mark-lost.dto.js';
import { QrScanService } from '../qr-scan/qr-scan.service.js';
import { ModerationService } from '../moderation/moderation.service.js';
import { UserThrottlerGuard } from './common/guards/user-throttler.guard.js';
import { Throttle } from '@nestjs/throttler';
import { ONE_HOUR } from '../util/index.js';

@Controller('pets')
@UseGuards(JwtAuthGuard)
export class PetsController {
  constructor(
    private readonly petsService: PetsService,
    private readonly qrScanService: QrScanService,
    private readonly moderationService: ModerationService,
  ) {}

  @Post('')
  @UseGuards(UserThrottlerGuard)
  @Throttle({ 'photo-upload': { limit: 10, ttl: ONE_HOUR } })
  @UseInterceptors(
    FileInterceptor('photo', {
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, callback) => {
        const allowed = ['image/jpeg', 'image/png'];
        if (!allowed.includes(file.mimetype)) {
          return callback(
            new BadRequestException('Invalid format. Use JPEG or PNG'),
            false,
          );
        }
        callback(null, true);
      },
    }),
  )
  async createPet(
    @Body() body: CreatePetDto,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
  ) {
    if (!file) {
      throw new BadRequestException('Pet photo is required');
    }

    await this.validatePetPhoto(file);

    const response = await this.petsService.create(body, user.userId, file);
    return response;
  }

  //initially we wont have pagination
  @Get('')
  async listAllPets(
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
    @Query('archived') archived: string,
  ) {
    const response = await this.petsService.get({
      userId: user.userId,
      filters: { archived: archived === 'true' },
    });

    return response;
  }

  @Get('/:id')
  async getPetById(
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
    @Param('id') id: string,
  ) {
    const response = await this.petsService.getById(user.userId, id);
    return response;
  }

  @Delete('/:id')
  @HttpCode(204)
  async archivePet(
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.petsService.archive(user.userId, id);
  }

  @Patch('/:id')
  async updatePet(
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
    @Param('id') id: string,
    @Body() body: UpdatePetDto,
  ) {
    return this.petsService.update(user.userId, id, body);
  }

  @Post('/:id/photo')
  @UseGuards(UserThrottlerGuard)
  @Throttle({ 'photo-upload': { limit: 10, ttl: ONE_HOUR } })
  @UseInterceptors(
    FileInterceptor('photo', {
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, callback) => {
        const allowed = ['image/jpeg', 'image/png'];
        if (!allowed.includes(file.mimetype)) {
          return callback(
            new BadRequestException('Invalid format. Use JPEG or PNG'),
            false,
          );
        }
        callback(null, true);
      },
    }),
  )
  async uploadPhoto(
    @Param('id') petId: string,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
  ) {
    await this.validatePetPhoto(file);

    return this.petsService.uploadPhoto(petId, user.userId, file);
  }

  @Post('/:id/qr/revoke')
  async revokeQr(
    @Param('id') id: string,
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
  ) {
    return this.petsService.revokeQr(id, user.userId);
  }

  @Post('/:id/mark-lost')
  async markLost(
    @Param('id') petId: string,
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
    @Body() body: MarkLostDto,
  ) {
    return this.petsService.markLost(petId, user.userId, body);
  }

  @Post('/:id/unmark-lost')
  async unmarkLost(
    @Param('id') petId: string,
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
  ) {
    return this.petsService.unmarkLost(petId, user.userId);
  }

  @Get('/:id/scans')
  async getScans(
    @Param('id') id: string,
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
  ) {
    await this.petsService.getById(user.userId, id);

    return this.qrScanService.getScans(id);
  }

  private async validatePetPhoto(file: Express.Multer.File) {
    const isAnimal = await this.moderationService.validateImage(
      file.buffer,
      file.mimetype,
    );

    if (!isAnimal) {
      throw new BadRequestException('Image must contain a pet');
    }

    const isSafe = await this.moderationService.validateContentSafety(
      file.buffer,
    );

    if (!isSafe) {
      throw new BadRequestException('Image contains NSFW content');
    }
  }
}
