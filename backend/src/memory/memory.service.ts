import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { Letter } from './letter.entity';
import { Anniversary } from './anniversary.entity';
import { Album } from './album.entity';
import { Avatar } from '../avatar/avatar.entity';
import { ChatMessage } from '../chat/chat-message.entity';
import { Membership, MembershipPlan } from '../user/membership.entity';
import { User } from '../user/user.entity';
import { CreateLetterDto } from './dto/create-letter.dto';
import { CreateAnniversaryDto } from './dto/create-anniversary.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class MemoryService {
  constructor(
    @InjectRepository(Letter)
    private readonly letterRepo: Repository<Letter>,
    @InjectRepository(Anniversary)
    private readonly anniversaryRepo: Repository<Anniversary>,
    @InjectRepository(Album)
    private readonly albumRepo: Repository<Album>,
    @InjectRepository(Avatar)
    private readonly avatarRepo: Repository<Avatar>,
    @InjectRepository(ChatMessage)
    private readonly messageRepo: Repository<ChatMessage>,
    @InjectRepository(Membership)
    private readonly membershipRepo: Repository<Membership>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly configService: ConfigService,
  ) {}

  private async checkMembership(userId: string): Promise<boolean> {
    const membership = await this.membershipRepo.findOne({ where: { userId } });
    return (
      !!membership &&
      membership.plan !== MembershipPlan.FREE &&
      !!membership.expiresAt &&
      new Date(membership.expiresAt) > new Date()
    );
  }

  // ===== 时空信件 =====
  async createLetter(userId: string, dto: CreateLetterDto) {
    const isMember = await this.checkMembership(userId);
    if (!isMember) throw new ForbiddenException('时空信件为会员专属功能');

    const avatar = await this.avatarRepo.findOne({
      where: { id: dto.avatarId, userId },
    });
    if (!avatar) throw new NotFoundException('分身不存在');

    // 调用skill获取AI回信
    const replyContent = await this.getLetterReply(avatar, dto.content);

    const letter = this.letterRepo.create({
      userId,
      avatarId: dto.avatarId,
      userContent: dto.content,
      replyContent,
      templateId: dto.templateId,
    });
    return this.letterRepo.save(letter);
  }

  private async getLetterReply(
    avatar: Avatar,
    content: string,
  ): Promise<string> {
    const skillApiUrl = this.configService.get<string>(
      'SKILL_API_URL',
      'http://localhost:5000',
    );
    try {
      const response = await axios.post<{ reply: string }>(
        `${skillApiUrl}/api/letter-reply`,
        {
          sessionId: avatar.skillSessionId,
          avatarId: avatar.id,
          mode: avatar.mode,
          name: avatar.name,
          letterContent: content,
        },
      );
      return response.data.reply;
    } catch {
      return '收到你的来信了，虽然不知道该怎么回复，但我一直都在这里陪着你。';
    }
  }

  async getLetters(userId: string, avatarId: string) {
    return this.letterRepo.find({
      where: { userId, avatarId },
      order: { createdAt: 'DESC' },
    });
  }

  // ===== 纪念日 =====
  async createAnniversary(userId: string, dto: CreateAnniversaryDto) {
    const anniversary = this.anniversaryRepo.create({
      userId,
      avatarId: dto.avatarId,
      title: dto.title,
      date: dto.date,
      recurring: dto.recurring ?? true,
    });
    return this.anniversaryRepo.save(anniversary);
  }

  async getAnniversaries(userId: string) {
    return this.anniversaryRepo.find({
      where: { userId },
      order: { date: 'ASC' },
    });
  }

  async deleteAnniversary(userId: string, id: string) {
    const ann = await this.anniversaryRepo.findOne({ where: { id, userId } });
    if (!ann) throw new NotFoundException('纪念日不存在');
    await this.anniversaryRepo.remove(ann);
    return { success: true };
  }

  // ===== 回忆日记 =====
  async generateDiary(userId: string, avatarId: string) {
    const isMember = await this.checkMembership(userId);
    const messages = await this.messageRepo.find({
      where: { userId, avatarId },
      order: { createdAt: 'ASC' },
      take: isMember ? 1000 : 100,
    });

    if (messages.length === 0) {
      throw new NotFoundException('暂无聊天记录，无法生成回忆日记');
    }

    const skillApiUrl = this.configService.get<string>(
      'SKILL_API_URL',
      'http://localhost:5000',
    );
    try {
      const response = await axios.post<{ diary: string }>(
        `${skillApiUrl}/api/generate-diary`,
        {
          messages: messages.map((m) => ({
            role: m.role,
            content: m.content,
            date: m.createdAt,
          })),
          isMember,
        },
      );
      return {
        content: response.data.diary,
        hasWatermark: !isMember,
      };
    } catch {
      return {
        content:
          '回忆如同温暖的河流，承载着那些已经过去但永远不会消失的时光...',
        hasWatermark: !isMember,
      };
    }
  }

  // ===== 老照片修复 =====
  async repairPhoto(userId: string, photoUrl: string) {
    const isMember = await this.checkMembership(userId);
    if (!isMember) {
      const user = await this.userRepo.findOne({ where: { id: userId } });
      if (!user) throw new NotFoundException('用户不存在');
      const currentMonth = new Date().toISOString().slice(0, 7);
      if (user.photoRepairResetMonth !== currentMonth) {
        user.monthlyPhotoRepairCount = 0;
        user.photoRepairResetMonth = currentMonth;
      }
      if (user.monthlyPhotoRepairCount >= 1) {
        throw new ForbiddenException(
          '免费用户每月仅可使用1次照片修复，请开通会员',
        );
      }
      user.monthlyPhotoRepairCount += 1;
      await this.userRepo.save(user);
    }

    const skillApiUrl = this.configService.get<string>(
      'SKILL_API_URL',
      'http://localhost:5000',
    );
    try {
      const response = await axios.post<{ repairedUrl: string }>(
        `${skillApiUrl}/api/photo-repair`,
        {
          photoUrl,
          userId,
        },
      );
      return { repairedUrl: response.data.repairedUrl };
    } catch {
      return { repairedUrl: photoUrl, error: '照片修复服务暂不可用' };
    }
  }

  // ===== 电子相册 =====
  async createAlbum(
    userId: string,
    avatarId: string,
    title: string,
    photos: string[],
  ) {
    const album = this.albumRepo.create({
      userId,
      avatarId,
      title,
      photos,
    });
    return this.albumRepo.save(album);
  }

  async getAlbums(userId: string) {
    return this.albumRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async shareAlbum(userId: string, albumId: string, password: string) {
    const album = await this.albumRepo.findOne({
      where: { id: albumId, userId },
    });
    if (!album) throw new NotFoundException('相册不存在');
    album.sharePassword = password;
    album.shareToken = uuidv4();
    await this.albumRepo.save(album);
    return { shareToken: album.shareToken };
  }

  async viewSharedAlbum(token: string, password: string) {
    const album = await this.albumRepo.findOne({
      where: { shareToken: token },
    });
    if (!album) throw new NotFoundException('分享链接无效');
    if (album.sharePassword !== password) {
      throw new ForbiddenException('密码错误');
    }
    return {
      title: album.title,
      photos: album.photos,
      captions: album.captions,
    };
  }

  // ===== 回忆壁纸 =====
  async generateWallpaper(userId: string, photoUrl: string, text?: string) {
    const skillApiUrl = this.configService.get<string>(
      'SKILL_API_URL',
      'http://localhost:5000',
    );
    try {
      const response = await axios.post<{ wallpaperUrl: string }>(
        `${skillApiUrl}/api/generate-wallpaper`,
        {
          photoUrl,
          text,
          userId,
        },
      );
      return { wallpaperUrl: response.data.wallpaperUrl };
    } catch {
      return { wallpaperUrl: photoUrl, message: '壁纸生成服务暂不可用' };
    }
  }
}
