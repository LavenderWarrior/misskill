import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
} from 'typeorm';
import { User } from '../user/user.entity';
import { Avatar } from '../avatar/avatar.entity';

@Entity('albums')
export class Album {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  user: User;

  @Column()
  userId: string;

  @ManyToOne(() => Avatar)
  avatar: Avatar;

  @Column()
  avatarId: string;

  @Column({ comment: '相册名称' })
  title: string;

  @Column({ type: 'json', comment: '照片URL列表' })
  photos: string[];

  @Column({ type: 'json', nullable: true, comment: 'AI生成的文案列表' })
  captions: string[];

  @Column({ nullable: true, comment: '加密分享密码' })
  sharePassword: string;

  @Column({ nullable: true, comment: '分享链接token' })
  shareToken: string;

  @CreateDateColumn()
  createdAt: Date;
}
