import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { ChatMessage, MessageRole, MessageType } from './chat-message.entity';
import { Avatar, AvatarStatus } from '../avatar/avatar.entity';
import { User } from '../user/user.entity';
import { Membership, MembershipPlan } from '../user/membership.entity';
import { SendMessageDto } from './dto/send-message.dto';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ChatMessage)
    private readonly messageRepo: Repository<ChatMessage>,
    @InjectRepository(Avatar)
    private readonly avatarRepo: Repository<Avatar>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Membership)
    private readonly membershipRepo: Repository<Membership>,
    private readonly configService: ConfigService,
  ) {}

  async sendMessage(userId: string, dto: SendMessageDto) {
    const avatar = await this.avatarRepo.findOne({
      where: { id: dto.avatarId, userId },
    });
    if (!avatar) throw new NotFoundException('分身不存在');
    if (avatar.status !== AvatarStatus.READY) {
      throw new ForbiddenException('分身尚未训练完成，请稍后再试');
    }

    // 检查免费用户每日消息限制
    const membership = await this.membershipRepo.findOne({ where: { userId } });
    const isMember =
      membership &&
      membership.plan !== MembershipPlan.FREE &&
      membership.expiresAt &&
      new Date(membership.expiresAt) > new Date();

    if (!isMember) {
      const user = await this.userRepo.findOne({ where: { id: userId } });
      if (!user) throw new NotFoundException('用户不存在');
      const today = new Date().toISOString().slice(0, 10);
      if (user.messageCountResetDate !== today) {
        user.dailyMessageCount = 0;
        user.messageCountResetDate = today;
      }
      if (user.dailyMessageCount >= 10) {
        throw new ForbiddenException('免费用户每日对话限制10条，请开通会员');
      }
      user.dailyMessageCount += 1;
      await this.userRepo.save(user);
    }

    // 检查会员专属场景
    if (!isMember && dto.scene && dto.scene !== 'normal') {
      throw new ForbiddenException('该场景需要会员才能使用');
    }

    // 保存用户消息
    const userMessage = this.messageRepo.create({
      userId,
      avatarId: dto.avatarId,
      role: MessageRole.USER,
      type: dto.type || MessageType.TEXT,
      content: dto.content,
      scene: dto.scene || 'normal',
    });
    await this.messageRepo.save(userMessage);

    // 获取历史对话作为上下文
    const history = await this.messageRepo.find({
      where: { userId, avatarId: dto.avatarId },
      order: { createdAt: 'DESC' },
      take: 20,
    });

    // 调用skill API获取AI回复
    const aiReply = await this.callSkillApi(
      avatar,
      dto.content,
      history,
      dto.scene,
    );

    // 保存AI回复
    const avatarMessage = this.messageRepo.create({
      userId,
      avatarId: dto.avatarId,
      role: MessageRole.AVATAR,
      type: MessageType.TEXT,
      content: aiReply,
      scene: dto.scene || 'normal',
    });
    await this.messageRepo.save(avatarMessage);

    // 更新情绪记忆库
    await this.updateEmotionMemory(avatar, dto.content);

    return {
      userMessage,
      avatarMessage,
    };
  }

  private async callSkillApi(
    avatar: Avatar,
    message: string,
    history: ChatMessage[],
    scene?: string,
  ): Promise<string> {
    const skillApiUrl = this.configService.get<string>(
      'SKILL_API_URL',
      'http://localhost:5000',
    );

    try {
      const response = await axios.post<{ reply: string }>(
        `${skillApiUrl}/api/chat`,
        {
          sessionId: avatar.skillSessionId,
          avatarId: avatar.id,
          mode: avatar.mode,
          name: avatar.name,
          message,
          scene: scene || 'normal',
          history: history.reverse().map((m) => ({
            role: m.role,
            content: m.content,
          })),
          styleParams: {
            gentleValue: avatar.gentleValue,
            tsundereValue: avatar.tsundereValue,
            nagValue: avatar.nagValue,
            directValue: avatar.directValue,
          },
          emotionMemory: avatar.emotionMemory,
        },
      );
      return response.data.reply;
    } catch {
      return '抱歉，我暂时无法回复，请稍后再试~';
    }
  }

  private async updateEmotionMemory(avatar: Avatar, userMessage: string) {
    // 简单的情绪记忆更新逻辑
    const memory = avatar.emotionMemory || {};
    const keywords = ['生日', '纪念日', '喜欢', '讨厌', '过敏', '忌口'];
    for (const keyword of keywords) {
      if (userMessage.includes(keyword)) {
        if (!memory['keywords']) memory['keywords'] = [];
        (memory['keywords'] as string[]).push(
          `${new Date().toISOString().slice(0, 10)}: ${userMessage.slice(0, 100)}`,
        );
      }
    }
    avatar.emotionMemory = memory;
    await this.avatarRepo.save(avatar);
  }

  async getHistory(userId: string, avatarId: string, page = 1, limit = 20) {
    const [messages, total] = await this.messageRepo.findAndCount({
      where: { userId, avatarId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { messages: messages.reverse(), total, page, limit };
  }
}
