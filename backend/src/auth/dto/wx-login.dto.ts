import { IsNotEmpty, IsString } from 'class-validator';

export class WxLoginDto {
  @IsNotEmpty({ message: '微信登录code不能为空' })
  @IsString()
  code: string;
}
