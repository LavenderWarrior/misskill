import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

export enum MembershipPlan {
  FREE = 'free',
  MONTHLY = 'monthly',
  YEARLY = 'yearly',
}

@Entity('memberships')
export class Membership {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: MembershipPlan, default: MembershipPlan.FREE })
  plan: MembershipPlan;

  @Column({ type: 'datetime', nullable: true, comment: '会员到期时间' })
  expiresAt: Date;

  @Column({ default: 0, comment: '连续续费月数' })
  consecutiveMonths: number;

  @Column({ default: 0, comment: '本月剩余照片精修次数(年会员)' })
  monthlyPhotoRetouchLeft: number;

  @OneToOne(() => User, (user) => user.membership)
  @JoinColumn()
  user: User;

  @Column()
  userId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
