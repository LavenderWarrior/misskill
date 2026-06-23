import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

interface JwtPayload {
  userId: string;
  openid: string;
}

const DEV_USER: JwtPayload = {
  userId: '00000000-0000-0000-0000-000000000000',
  openid: 'dev_openid',
};

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();

    // 开发环境跳过认证
    if (this.configService.get<string>('NODE_ENV', 'development') === 'development') {
      const token = this.extractToken(request);
      if (!token) {
        (request as Request & { user: JwtPayload }).user = DEV_USER;
        return true;
      }
      try {
        const payload: JwtPayload = this.jwtService.verify(token);
        (request as Request & { user: JwtPayload }).user = payload;
        return true;
      } catch {
        (request as Request & { user: JwtPayload }).user = DEV_USER;
        return true;
      }
    }

    const token = this.extractToken(request);
    if (!token) {
      throw new UnauthorizedException('缺少认证令牌');
    }
    try {
      const payload: JwtPayload = this.jwtService.verify(token);
      (request as Request & { user: JwtPayload }).user = payload;
      return true;
    } catch {
      throw new UnauthorizedException('认证令牌无效或已过期');
    }
  }

  private extractToken(request: Request): string | null {
    const auth = request.headers.authorization;
    if (auth && auth.startsWith('Bearer ')) {
      return auth.slice(7);
    }
    return null;
  }
}
