import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class CreateLetterDto {
  @IsNotEmpty()
  @IsString()
  avatarId: string;

  @IsNotEmpty({ message: '信件内容不能为空' })
  @IsString()
  content: string;

  @IsOptional()
  @IsString()
  templateId?: string;
}
