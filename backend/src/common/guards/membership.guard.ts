import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Membership, MembershipPlan } from '../../user/membership.entity';

interface RequestWithUser {
  user?: { userId: string; openid: string };
}

@Injectable()
export class MembershipGuard implements CanActivate {
  constructor(
    @InjectRepository(Membership)
    private readonly membershipRepo: Repository<Membership>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const userId = request.user?.userId;
    if (!userId) return false;

    const membership = await this.membershipRepo.findOne({ where: { userId } });
    if (
      !membership ||
      membership.plan === MembershipPlan.FREE ||
      (membership.expiresAt && new Date(membership.expiresAt) < new Date())
    ) {
      throw new ForbiddenException('该功能需要开通会员才能使用');
    }
    return true;
  }
}
