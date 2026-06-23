import { Controller, Get, Post, Delete, Body, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CreateOrderDto } from './dto/create-order.dto';

@Controller('user')
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('profile')
  getProfile(@CurrentUser('userId') userId: string) {
    return this.userService.getProfile(userId);
  }

  @Post('order')
  createOrder(
    @CurrentUser('userId') userId: string,
    @Body() dto: CreateOrderDto,
  ) {
    return this.userService.createOrder(userId, dto.planType);
  }

  @Post('payment/confirm')
  confirmPayment(@Body() body: { orderNo: string; transactionId: string }) {
    return this.userService.confirmPayment(body.orderNo, body.transactionId);
  }

  @Get('orders')
  getOrders(@CurrentUser('userId') userId: string) {
    return this.userService.getOrders(userId);
  }

  @Delete('data')
  deleteAllData(@CurrentUser('userId') userId: string) {
    return this.userService.deleteAllData(userId);
  }
}
