import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { Membership, MembershipPlan } from '../user/membership.entity';

@Injectable()
export class ToolsService {
  constructor(
    @InjectRepository(Membership)
    private readonly membershipRepo: Repository<Membership>,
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

  /**
   * 聊天记录解析：自动提取有效对话，区分情绪片段
   */
  async parseChatRecord(userId: string, rawText: string) {
    const isMember = await this.checkMembership(userId);

    // 免费用户字数限制
    if (!isMember && rawText.length > 500) {
      throw new ForbiddenException('免费用户解析字数上限500字，请开通会员');
    }

    const skillApiUrl = this.configService.get<string>(
      'SKILL_API_URL',
      'http://localhost:5000',
    );
    try {
      const response = await axios.post<{
        segments: Array<{ text: string; emotion: string }>;
        totalLines: number;
      }>(`${skillApiUrl}/api/parse-chat`, {
        rawText,
        fullParse: isMember,
      });
      return response.data;
    } catch {
      // 降级：本地简单解析
      return this.localParseChatRecord(rawText);
    }
  }

  private localParseChatRecord(rawText: string) {
    const lines = rawText.split('\n').filter((l) => l.trim());
    const parsed = lines.map((line) => {
      let emotion = 'neutral';
      if (/[哈嘻笑开心]/g.test(line)) emotion = 'happy';
      if (/[生气怒火烦]/g.test(line)) emotion = 'angry';
      if (/[撒娇嘛呀啦哦嗯~]/g.test(line)) emotion = 'flirty';
      if (/[难过伤心哭泪]/g.test(line)) emotion = 'sad';
      return { text: line.trim(), emotion };
    });
    return { segments: parsed, totalLines: parsed.length };
  }

  /**
   * 批量文字导入清洗
   */
  async importBulkText(userId: string, text: string) {
    const isMember = await this.checkMembership(userId);
    if (!isMember && text.length > 2000) {
      throw new ForbiddenException('免费用户粘贴字数上限2000字，请开通会员');
    }

    // 去重、清洗
    const lines = text.split('\n').filter((l) => l.trim());
    const unique = [...new Set(lines)];
    const cleaned = unique
      .filter((l) => l.length > 1 && !/^\[.+\]$/.test(l))
      .map((l) => l.replace(/\s+/g, ' ').trim());

    return {
      original: lines.length,
      cleaned: cleaned.length,
      removed: lines.length - cleaned.length,
      content: cleaned.join('\n'),
    };
  }

  /**
   * 语音复刻：上传语音文件训练音色模型
   */
  async trainVoice(userId: string, avatarId: string, voiceFileUrls: string[]) {
    const isMember = await this.checkMembership(userId);
    if (!isMember) {
      throw new ForbiddenException('语音复刻为会员专属功能');
    }

    const skillApiUrl = this.configService.get<string>(
      'SKILL_API_URL',
      'http://localhost:5000',
    );
    try {
      const response = await axios.post<{ modelId: string }>(
        `${skillApiUrl}/api/train-voice`,
        {
          avatarId,
          voiceFiles: voiceFileUrls,
        },
      );
      return { voiceModelId: response.data.modelId, status: 'training' };
    } catch {
      return { error: '语音训练服务暂不可用' };
    }
  }

  /**
   * 文字转语音（使用已训练的音色）
   */
  async textToSpeech(userId: string, avatarId: string, text: string) {
    const isMember = await this.checkMembership(userId);
    if (!isMember) {
      throw new ForbiddenException('语音功能为会员专属');
    }

    const skillApiUrl = this.configService.get<string>(
      'SKILL_API_URL',
      'http://localhost:5000',
    );
    try {
      const response = await axios.post<{ audioUrl: string }>(
        `${skillApiUrl}/api/tts`,
        {
          avatarId,
          text,
        },
      );
      return { audioUrl: response.data.audioUrl };
    } catch {
      return { error: '语音合成服务暂不可用' };
    }
  }
}
