import { IsEnum } from 'class-validator';

export enum PlanType {
  MONTHLY = 'monthly',
  YEARLY = 'yearly',
}

export class CreateOrderDto {
  @IsEnum(PlanType, { message: '套餐类型必须是 monthly 或 yearly' })
  planType: PlanType;
}
