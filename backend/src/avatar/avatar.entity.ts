import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { User } from '../user/user.entity';
import { ChatMessage } from '../chat/chat-message.entity';

export enum AvatarMode {
  GIRLFRIEND = 'girlfriend',
  ELDER = 'elder',
}

export enum AvatarStatus {
  PENDING = 'pending',
  TRAINING = 'training',
  READY = 'ready',
  FAILED = 'failed',
}

@Entity('avatars')
export class Avatar {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.avatars)
  user: User;

  @Column()
  userId: string;

  @Column({ comment: '分身昵称' })
  name: string;

  @Column({ type: 'enum', enum: AvatarMode, comment: '分身模式' })
  mode: AvatarMode;

  @Column({ type: 'json', comment: '上传的照片URL列表' })
  photos: string[];

  @Column({ type: 'longtext', nullable: true, comment: '上传的聊天记录素材' })
  chatMaterial: string;

  @Column({ nullable: true, comment: '聊天记录文件URL' })
  chatFileUrl: string;

  @Column({ type: 'enum', enum: AvatarStatus, default: AvatarStatus.PENDING })
  status: AvatarStatus;

  @Column({ nullable: true, comment: 'skill模型训练后的session/model ID' })
  skillSessionId: string;

  @Column({ nullable: true, comment: '语音音色模型ID' })
  voiceModelId: string;

  @Column({ type: 'json', nullable: true, comment: '情绪记忆库' })
  emotionMemory: Record<string, unknown>;

  @Column({ type: 'json', nullable: true, comment: '人物画像标签' })
  profileTags: Record<string, unknown>;

  @Column({ type: 'float', default: 0.5, comment: '温柔值 0-1' })
  gentleValue: number;

  @Column({ type: 'float', default: 0.5, comment: '傲娇值 0-1' })
  tsundereValue: number;

  @Column({ type: 'float', default: 0.5, comment: '唠叨值 0-1' })
  nagValue: number;

  @Column({ type: 'float', default: 0.5, comment: '直球程度 0-1' })
  directValue: number;

  @OneToMany(() => ChatMessage, (msg) => msg.avatar)
  messages: ChatMessage[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
