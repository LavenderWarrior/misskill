import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { Membership, MembershipPlan } from './membership.entity';
import { Order, OrderStatus } from './order.entity';
import { PlanType } from './dto/create-order.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Membership)
    private readonly membershipRepo: Repository<Membership>,
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
  ) {}

  async getProfile(userId: string) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: ['membership'],
    });
    if (!user) throw new NotFoundException('用户不存在');

    const isMember =
      user.membership &&
      user.membership.plan !== MembershipPlan.FREE &&
      user.membership.expiresAt &&
      new Date(user.membership.expiresAt) > new Date();

    return {
      id: user.id,
      nickname: user.nickname,
      avatarUrl: user.avatarUrl,
      membership: {
        plan: user.membership?.plan || MembershipPlan.FREE,
        expiresAt: user.membership?.expiresAt,
        isActive: isMember,
      },
      dailyMessageCount: user.dailyMessageCount,
      dailyMessageLimit: isMember ? -1 : 10,
    };
  }

  async createOrder(userId: string, planType: PlanType) {
    const amount = planType === PlanType.MONTHLY ? 9.9 : 66.6;
    const orderNo = `MS${Date.now()}${uuidv4().slice(0, 8).toUpperCase()}`;

    const order = this.orderRepo.create({
      orderNo,
      userId,
      planType,
      amount,
      status: OrderStatus.PENDING,
    });
    await this.orderRepo.save(order);

    // 这里返回订单信息，实际需要调用微信支付API生成预支付订单
    return { orderNo, amount, planType };
  }

  async confirmPayment(orderNo: string, transactionId: string) {
    const order = await this.orderRepo.findOne({ where: { orderNo } });
    if (!order) throw new NotFoundException('订单不存在');

    order.status = OrderStatus.PAID;
    order.transactionId = transactionId;
    await this.orderRepo.save(order);

    // 更新会员状态
    let membership = await this.membershipRepo.findOne({
      where: { userId: order.userId },
    });
    if (!membership) {
      membership = this.membershipRepo.create({ userId: order.userId });
    }

    const now = new Date();
    const currentExpiry =
      membership.expiresAt && new Date(membership.expiresAt) > now
        ? new Date(membership.expiresAt)
        : now;

    const days = order.planType === 'monthly' ? 30 : 365;
    currentExpiry.setDate(currentExpiry.getDate() + days);

    membership.plan =
      order.planType === 'monthly'
        ? MembershipPlan.MONTHLY
        : MembershipPlan.YEARLY;
    membership.expiresAt = currentExpiry;

    if (order.planType === 'monthly') {
      membership.consecutiveMonths += 1;
    }
    if (order.planType === 'yearly') {
      membership.monthlyPhotoRetouchLeft = 3;
    }

    await this.membershipRepo.save(membership);
    return { success: true };
  }

  async getOrders(userId: string) {
    return this.orderRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async deleteAllData(userId: string) {
    // 删除用户所有数据（分身、聊天记录、照片等）
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('用户不存在');
    // 级联删除通过TypeORM实现
    await this.userRepo.remove(user);
    return { success: true, message: '所有数据已永久删除' };
  }
}
