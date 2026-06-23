import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
} from 'typeorm';
import { Avatar } from '../avatar/avatar.entity';
import { User } from '../user/user.entity';

export enum MessageRole {
  USER = 'user',
  AVATAR = 'avatar',
  SYSTEM = 'system',
}

export enum MessageType {
  TEXT = 'text',
  VOICE = 'voice',
  IMAGE = 'image',
}

@Entity('chat_messages')
export class ChatMessage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  user: User;

  @Column()
  userId: string;

  @ManyToOne(() => Avatar, (avatar) => avatar.messages)
  avatar: Avatar;

  @Column()
  avatarId: string;

  @Column({ type: 'enum', enum: MessageRole })
  role: MessageRole;

  @Column({ type: 'enum', enum: MessageType, default: MessageType.TEXT })
  type: MessageType;

  @Column({ type: 'longtext', comment: '消息内容' })
  content: string;

  @Column({ nullable: true, comment: '语音文件URL' })
  voiceUrl: string;

  @Column({ nullable: true, comment: '场景标签: normal/sleep/scene/emotion' })
  scene: string;

  @CreateDateColumn()
  createdAt: Date;
}
