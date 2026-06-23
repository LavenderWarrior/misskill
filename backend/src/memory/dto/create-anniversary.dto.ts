import { IsNotEmpty, IsString, IsOptional, IsBoolean } from 'class-validator';

export class CreateAnniversaryDto {
  @IsNotEmpty()
  @IsString()
  avatarId: string;

  @IsNotEmpty({ message: '纪念日名称不能为空' })
  @IsString()
  title: string;

  @IsNotEmpty({ message: '日期不能为空' })
  @IsString()
  date: string;

  @IsOptional()
  @IsBoolean()
  recurring?: boolean;
}
