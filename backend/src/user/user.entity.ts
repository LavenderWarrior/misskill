import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Membership } from './membership.entity';
import { Avatar } from '../avatar/avatar.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, comment: '微信openid' })
  openid: string;

  @Column({ nullable: true, comment: '微信unionid' })
  unionid: string;

  @Column({ nullable: true, comment: '微信昵称' })
  nickname: string;

  @Column({ nullable: true, comment: '微信头像URL' })
  avatarUrl: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ default: 0, comment: '今日已用对话次数' })
  dailyMessageCount: number;

  @Column({ type: 'date', nullable: true, comment: '对话次数重置日期' })
  messageCountResetDate: string;

  @Column({ default: 0, comment: '本月已用照片修复次数' })
  monthlyPhotoRepairCount: number;

  @Column({ type: 'date', nullable: true, comment: '照片修复次数重置月份' })
  photoRepairResetMonth: string;

  @OneToOne(() => Membership, (membership) => membership.user)
  membership: Membership;

  @OneToMany(() => Avatar, (avatar) => avatar.user)
  avatars: Avatar[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
