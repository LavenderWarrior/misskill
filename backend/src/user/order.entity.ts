import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
} from 'typeorm';
import { User } from './user.entity';

export enum OrderStatus {
  PENDING = 'pending',
  PAID = 'paid',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ comment: '订单号' })
  orderNo: string;

  @ManyToOne(() => User)
  user: User;

  @Column()
  userId: string;

  @Column({ comment: '套餐类型: monthly/yearly' })
  planType: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '支付金额' })
  amount: number;

  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING })
  status: OrderStatus;

  @Column({ nullable: true, comment: '微信支付交易号' })
  transactionId: string;

  @CreateDateColumn()
  createdAt: Date;
}
