import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
} from 'typeorm';
import { User } from '../user/user.entity';
import { Avatar } from '../avatar/avatar.entity';

@Entity('anniversaries')
export class Anniversary {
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

  @Column({ comment: '纪念日名称' })
  title: string;

  @Column({ type: 'date', comment: '纪念日日期' })
  date: string;

  @Column({ default: true, comment: '是否每年重复提醒' })
  recurring: boolean;

  @Column({ default: true, comment: '是否启用提醒' })
  enabled: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
