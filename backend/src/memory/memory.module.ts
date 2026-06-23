import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MemoryController } from './memory.controller';
import { MemoryService } from './memory.service';
import { Letter } from './letter.entity';
import { Anniversary } from './anniversary.entity';
import { Album } from './album.entity';
import { Avatar } from '../avatar/avatar.entity';
import { ChatMessage } from '../chat/chat-message.entity';
import { Membership } from '../user/membership.entity';
import { User } from '../user/user.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Letter,
      Anniversary,
      Album,
      Avatar,
      ChatMessage,
      Membership,
      User,
    ]),
    AuthModule,
  ],
  controllers: [MemoryController],
  providers: [MemoryService],
})
export class MemoryModule {}
