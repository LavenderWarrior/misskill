import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { Avatar, AvatarStatus } from './avatar.entity';
import { Membership, MembershipPlan } from '../user/membership.entity';
import { CreateAvatarDto } from './dto/create-avatar.dto';
import { UpdateStyleDto } from './dto/update-style.dto';

@Injectable()
export class AvatarService {
  constructor(
    @InjectRepository(Avatar)
    private readonly avatarRepo: Repository<Avatar>,
    @InjectRepository(Membership)
    private readonly membershipRepo: Repository<Membership>,
    private readonly configService: ConfigService,
  ) {}

  async create(userId: string, dto: CreateAvatarDto) {
    const membership = await this.membershipRepo.findOne({ where: { userId } });
    const isMember =
      membership &&
      membership.plan !== MembershipPlan.FREE &&
      membership.expiresAt &&
      new Date(membership.expiresAt) > new Date();

    // 免费用户只能上传1张照片
    if (!isMember && dto.photos.length > 1) {
      throw new ForbiddenException('免费用户仅可上传1张照片，请开通会员');
    }

    // 免费用户只能创建1个分身
    if (!isMember) {
      const existingCount = await this.avatarRepo.count({ where: { userId } });
      if (existingCount >= 1) {
        throw new ForbiddenException('免费用户仅可创建1个分身，请开通会员');
      }
    }

    // 免费用户聊天记录上限500字
    if (!isMember && dto.chatMaterial && dto.chatMaterial.length > 500) {
      throw new ForbiddenException('免费用户聊天记录上传上限500字，请开通会员');
    }

    const avatar = this.avatarRepo.create({
      userId,
      name: dto.name,
      mode: dto.mode,
      photos: dto.photos,
      chatMaterial: dto.chatMaterial,
      chatFileUrl: dto.chatFileUrl,
      status: AvatarStatus.PENDING,
    });

    const saved = await this.avatarRepo.save(avatar);

    // 异步调用skill训练
    this.trainAvatar(saved.id).catch((err) => {
      console.error('Avatar training failed:', err);
    });

    return saved;
  }

  async trainAvatar(avatarId: string) {
    const avatar = await this.avatarRepo.findOne({ where: { id: avatarId } });
    if (!avatar) return;

    avatar.status = AvatarStatus.TRAINING;
    await this.avatarRepo.save(avatar);

    try {
      const skillApiUrl = this.configService.get<string>(
        'SKILL_API_URL',
        'http://localhost:5000',
      );

      const response = await axios.post<{ sessionId: string }>(
        `${skillApiUrl}/api/train`,
        {
          avatarId: avatar.id,
          mode: avatar.mode,
          name: avatar.name,
          photos: avatar.photos,
          chatMaterial: avatar.chatMaterial,
          styleParams: {
            gentleValue: avatar.gentleValue,
            tsundereValue: avatar.tsundereValue,
            nagValue: avatar.nagValue,
            directValue: avatar.directValue,
          },
        },
      );

      avatar.skillSessionId = response.data.sessionId;
      avatar.status = AvatarStatus.READY;
    } catch {
      avatar.status = AvatarStatus.FAILED;
    }

    await this.avatarRepo.save(avatar);
  }

  async findAllByUser(userId: string) {
    return this.avatarRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(userId: string, avatarId: string) {
    const avatar = await this.avatarRepo.findOne({
      where: { id: avatarId, userId },
    });
    if (!avatar) throw new NotFoundException('分身不存在');
    return avatar;
  }

  async updateStyle(userId: string, avatarId: string, dto: UpdateStyleDto) {
    const avatar = await this.findOne(userId, avatarId);
    Object.assign(avatar, dto);
    return this.avatarRepo.save(avatar);
  }

  async delete(userId: string, avatarId: string) {
    const avatar = await this.findOne(userId, avatarId);
    await this.avatarRepo.remove(avatar);
    return { success: true, message: '分身已删除' };
  }

  async retrain(userId: string, avatarId: string) {
    const avatar = await this.findOne(userId, avatarId);
    await this.trainAvatar(avatar.id);
    return { success: true, message: '重新训练已启动' };
  }
}
