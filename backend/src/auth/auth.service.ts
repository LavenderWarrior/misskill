import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import axios from 'axios';
import { User } from '../user/user.entity';
import { Membership, MembershipPlan } from '../user/membership.entity';

interface WxSessionResponse {
  openid: string;
  session_key: string;
  unionid?: string;
  errcode?: number;
  errmsg?: string;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Membership)
    private readonly membershipRepo: Repository<Membership>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async wxLogin(code: string) {
    const appId = this.configService.get<string>('WX_APPID');
    const appSecret = this.configService.get<string>('WX_SECRET');

    const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${appId}&secret=${appSecret}&js_code=${code}&grant_type=authorization_code`;

    const { data } = await axios.get<WxSessionResponse>(url);
    if (data.errcode) {
      throw new UnauthorizedException(`微信登录失败: ${data.errmsg}`);
    }

    let user = await this.userRepo.findOne({
      where: { openid: data.openid },
      relations: ['membership'],
    });

    let isNewUser = false;
    if (!user) {
      isNewUser = true;
      user = this.userRepo.create({
        openid: data.openid,
        unionid: data.unionid,
      });
      user = await this.userRepo.save(user);

      const membership = this.membershipRepo.create({
        userId: user.id,
        plan: MembershipPlan.FREE,
      });
      await this.membershipRepo.save(membership);
    }

    const token = this.jwtService.sign({
      userId: user.id,
      openid: user.openid,
    });

    return { token, isNewUser, userId: user.id };
  }
}
