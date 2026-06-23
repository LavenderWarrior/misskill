import { IsNumber, Min, Max, IsOptional } from 'class-validator';

export class UpdateStyleDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  gentleValue?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  tsundereValue?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  nagValue?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  directValue?: number;
}
