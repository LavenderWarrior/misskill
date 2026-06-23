import { IsNotEmpty, IsString, IsEnum, IsOptional } from 'class-validator';
import { MessageType } from '../chat-message.entity';

export class SendMessageDto {
  @IsNotEmpty({ message: '分身ID不能为空' })
  @IsString()
  avatarId: string;

  @IsNotEmpty({ message: '消息内容不能为空' })
  @IsString()
  content: string;

  @IsOptional()
  @IsEnum(MessageType)
  type?: MessageType;

  @IsOptional()
  @IsString()
  scene?: string;
}
