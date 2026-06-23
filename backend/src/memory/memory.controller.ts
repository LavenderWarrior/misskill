import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { MemoryService } from './memory.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CreateLetterDto } from './dto/create-letter.dto';
import { CreateAnniversaryDto } from './dto/create-anniversary.dto';

@Controller('memory')
@UseGuards(JwtAuthGuard)
export class MemoryController {
  constructor(private readonly memoryService: MemoryService) {}

  // 时空信件
  @Post('letter')
  createLetter(
    @CurrentUser('userId') userId: string,
    @Body() dto: CreateLetterDto,
  ) {
    return this.memoryService.createLetter(userId, dto);
  }

  @Get('letters/:avatarId')
  getLetters(
    @CurrentUser('userId') userId: string,
    @Param('avatarId') avatarId: string,
  ) {
    return this.memoryService.getLetters(userId, avatarId);
  }

  // 纪念日
  @Post('anniversary')
  createAnniversary(
    @CurrentUser('userId') userId: string,
    @Body() dto: CreateAnniversaryDto,
  ) {
    return this.memoryService.createAnniversary(userId, dto);
  }

  @Get('anniversaries')
  getAnniversaries(@CurrentUser('userId') userId: string) {
    return this.memoryService.getAnniversaries(userId);
  }

  @Delete('anniversary/:id')
  deleteAnniversary(
    @CurrentUser('userId') userId: string,
    @Param('id') id: string,
  ) {
    return this.memoryService.deleteAnniversary(userId, id);
  }

  // 回忆日记
  @Get('diary/:avatarId')
  generateDiary(
    @CurrentUser('userId') userId: string,
    @Param('avatarId') avatarId: string,
  ) {
    return this.memoryService.generateDiary(userId, avatarId);
  }

  // 老照片修复
  @Post('photo-repair')
  repairPhoto(
    @CurrentUser('userId') userId: string,
    @Body('photoUrl') photoUrl: string,
  ) {
    return this.memoryService.repairPhoto(userId, photoUrl);
  }

  // 电子相册
  @Post('album')
  createAlbum(
    @CurrentUser('userId') userId: string,
    @Body() body: { avatarId: string; title: string; photos: string[] },
  ) {
    return this.memoryService.createAlbum(
      userId,
      body.avatarId,
      body.title,
      body.photos,
    );
  }

  @Get('albums')
  getAlbums(@CurrentUser('userId') userId: string) {
    return this.memoryService.getAlbums(userId);
  }

  @Post('album/:id/share')
  shareAlbum(
    @CurrentUser('userId') userId: string,
    @Param('id') id: string,
    @Body('password') password: string,
  ) {
    return this.memoryService.shareAlbum(userId, id, password);
  }

  @Get('album/shared')
  viewSharedAlbum(
    @Query('token') token: string,
    @Query('password') password: string,
  ) {
    return this.memoryService.viewSharedAlbum(token, password);
  }

  // 回忆壁纸
  @Post('wallpaper')
  generateWallpaper(
    @CurrentUser('userId') userId: string,
    @Body() body: { photoUrl: string; text?: string },
  ) {
    return this.memoryService.generateWallpaper(
      userId,
      body.photoUrl,
      body.text,
    );
  }
}
