import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ToolsService } from './tools.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('tools')
@UseGuards(JwtAuthGuard)
export class ToolsController {
  constructor(private readonly toolsService: ToolsService) {}

  @Post('parse-chat')
  parseChatRecord(
    @CurrentUser('userId') userId: string,
    @Body('rawText') rawText: string,
  ) {
    return this.toolsService.parseChatRecord(userId, rawText);
  }

  @Post('import-text')
  importBulkText(
    @CurrentUser('userId') userId: string,
    @Body('text') text: string,
  ) {
    return this.toolsService.importBulkText(userId, text);
  }

  @Post('train-voice')
  trainVoice(
    @CurrentUser('userId') userId: string,
    @Body() body: { avatarId: string; voiceFileUrls: string[] },
  ) {
    return this.toolsService.trainVoice(
      userId,
      body.avatarId,
      body.voiceFileUrls,
    );
  }

  @Post('tts')
  textToSpeech(
    @CurrentUser('userId') userId: string,
    @Body() body: { avatarId: string; text: string },
  ) {
    return this.toolsService.textToSpeech(userId, body.avatarId, body.text);
  }
}
