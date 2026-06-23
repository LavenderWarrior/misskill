import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
} from 'typeorm';
import { User } from '../user/user.entity';
import { Avatar } from '../avatar/avatar.entity';

@Entity('letters')
export class Letter {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  user: User;

  @Column()
  userId: string;

  @ManyToOne(() => Avatar)
  avatar: Avatar;

  @Column()
  avatarId: string;

  @Column({ type: 'longtext', comment: '用户写的信' })
  userContent: string;

  @Column({ type: 'longtext', nullable: true, comment: 'AI分身回信' })
  replyContent: string;

  @Column({ nullable: true, comment: '信纸皮肤模板ID' })
  templateId: string;

  @CreateDateColumn()
  createdAt: Date;
}
