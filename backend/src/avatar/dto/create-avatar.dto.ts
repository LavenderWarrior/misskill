import {
  IsNotEmpty,
  IsString,
  IsEnum,
  IsArray,
  ArrayMinSize,
  ArrayMaxSize,
  IsOptional,
} from 'class-validator';
import { AvatarMode } from '../avatar.entity';

export class CreateAvatarDto {
  @IsNotEmpty({ message: '分身昵称不能为空' })
  @IsString()
  name: string;

  @IsEnum(AvatarMode, { message: '模式必须是 girlfriend 或 elder' })
  mode: AvatarMode;

  @IsArray()
  @ArrayMinSize(1, { message: '至少上传1张照片' })
  @ArrayMaxSize(8, { message: '最多上传8张照片' })
  photos: string[];

  @IsOptional()
  @IsString()
  chatMaterial?: string;

  @IsOptional()
  @IsString()
  chatFileUrl?: string;
}
