import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { AvatarService } from './avatar.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CreateAvatarDto } from './dto/create-avatar.dto';
import { UpdateStyleDto } from './dto/update-style.dto';

@Controller('avatar')
@UseGuards(JwtAuthGuard)
export class AvatarController {
  constructor(private readonly avatarService: AvatarService) {}

  @Post('upload-photos')
  @UseInterceptors(
    FilesInterceptor('photos', 8, {
      storage: diskStorage({
        destination: './uploads/photos',
        filename: (_req, file, cb) => {
          const name = `${uuidv4()}${extname(file.originalname)}`;
          cb(null, name);
        },
      }),
      fileFilter: (_req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
          cb(null, true);
        } else {
          cb(new Error('仅支持图片文件'), false);
        }
      },
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  uploadPhotos(@UploadedFiles() files: Express.Multer.File[]) {
    const urls = files.map((f) => `/uploads/photos/${f.filename}`);
    return { urls };
  }

  @Post()
  create(@CurrentUser('userId') userId: string, @Body() dto: CreateAvatarDto) {
    return this.avatarService.create(userId, dto);
  }

  @Get()
  findAll(@CurrentUser('userId') userId: string) {
    return this.avatarService.findAllByUser(userId);
  }

  @Get(':id')
  findOne(@CurrentUser('userId') userId: string, @Param('id') id: string) {
    return this.avatarService.findOne(userId, id);
  }

  @Put(':id/style')
  updateStyle(
    @CurrentUser('userId') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateStyleDto,
  ) {
    return this.avatarService.updateStyle(userId, id, dto);
  }

  @Post(':id/retrain')
  retrain(@CurrentUser('userId') userId: string, @Param('id') id: string) {
    return this.avatarService.retrain(userId, id);
  }

  @Delete(':id')
  delete(@CurrentUser('userId') userId: string, @Param('id') id: string) {
    return this.avatarService.delete(userId, id);
  }
}
