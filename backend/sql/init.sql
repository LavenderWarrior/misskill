-- ============================================================
-- MissKill 数据库初始化脚本
-- 适用于 MySQL 8.0+
-- 注意：开发环境中 TypeORM synchronize: true 会自动同步表结构，
--       此文件用于生产环境手动初始化或 CI/CD 部署。
-- ============================================================

-- 创建数据库（如不存在）
CREATE DATABASE IF NOT EXISTS `misskill`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `misskill`;

-- -----------------------------------------------------------
-- 用户表
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` CHAR(36) NOT NULL PRIMARY KEY,
  `openid` VARCHAR(255) NOT NULL UNIQUE COMMENT '微信openid',
  `unionid` VARCHAR(255) NULL COMMENT '微信unionid',
  `nickname` VARCHAR(255) NULL COMMENT '微信昵称',
  `avatarUrl` VARCHAR(500) NULL COMMENT '微信头像URL',
  `phone` VARCHAR(20) NULL,
  `dailyMessageCount` INT NOT NULL DEFAULT 0 COMMENT '今日已用对话次数',
  `messageCountResetDate` DATE NULL COMMENT '对话次数重置日期',
  `monthlyPhotoRepairCount` INT NOT NULL DEFAULT 0 COMMENT '本月已用照片修复次数',
  `photoRepairResetMonth` DATE NULL COMMENT '照片修复次数重置月份',
  `createdAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- 会员表
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `memberships` (
  `id` CHAR(36) NOT NULL PRIMARY KEY,
  `plan` ENUM('free', 'monthly', 'yearly') NOT NULL DEFAULT 'free',
  `expiresAt` DATETIME NULL COMMENT '会员到期时间',
  `consecutiveMonths` INT NOT NULL DEFAULT 0 COMMENT '连续续费月数',
  `monthlyPhotoRetouchLeft` INT NOT NULL DEFAULT 0 COMMENT '本月剩余照片精修次数(年会员)',
  `userId` CHAR(36) NOT NULL,
  `createdAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  UNIQUE KEY `uk_memberships_userId` (`userId`),
  CONSTRAINT `fk_memberships_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- 订单表
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `orders` (
  `id` CHAR(36) NOT NULL PRIMARY KEY,
  `orderNo` VARCHAR(255) NOT NULL COMMENT '订单号',
  `userId` CHAR(36) NOT NULL,
  `planType` VARCHAR(50) NOT NULL COMMENT '套餐类型: monthly/yearly',
  `amount` DECIMAL(10, 2) NOT NULL COMMENT '支付金额',
  `status` ENUM('pending', 'paid', 'cancelled', 'refunded') NOT NULL DEFAULT 'pending',
  `transactionId` VARCHAR(255) NULL COMMENT '微信支付交易号',
  `createdAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY `idx_orders_userId` (`userId`),
  KEY `idx_orders_orderNo` (`orderNo`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- AI 分身表
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `avatars` (
  `id` CHAR(36) NOT NULL PRIMARY KEY,
  `userId` CHAR(36) NOT NULL,
  `name` VARCHAR(255) NOT NULL COMMENT '分身昵称',
  `mode` ENUM('girlfriend', 'elder') NOT NULL COMMENT '分身模式',
  `photos` JSON NOT NULL COMMENT '上传的照片URL列表',
  `chatMaterial` LONGTEXT NULL COMMENT '上传的聊天记录素材',
  `chatFileUrl` VARCHAR(500) NULL COMMENT '聊天记录文件URL',
  `status` ENUM('pending', 'training', 'ready', 'failed') NOT NULL DEFAULT 'pending',
  `skillSessionId` VARCHAR(255) NULL COMMENT 'skill模型训练后的session/model ID',
  `voiceModelId` VARCHAR(255) NULL COMMENT '语音音色模型ID',
  `emotionMemory` JSON NULL COMMENT '情绪记忆库',
  `profileTags` JSON NULL COMMENT '人物画像标签',
  `gentleValue` FLOAT NOT NULL DEFAULT 0.5 COMMENT '温柔值 0-1',
  `tsundereValue` FLOAT NOT NULL DEFAULT 0.5 COMMENT '傲娇值 0-1',
  `nagValue` FLOAT NOT NULL DEFAULT 0.5 COMMENT '唠叨值 0-1',
  `directValue` FLOAT NOT NULL DEFAULT 0.5 COMMENT '直球程度 0-1',
  `createdAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  KEY `idx_avatars_userId` (`userId`),
  CONSTRAINT `fk_avatars_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- 聊天消息表
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `chat_messages` (
  `id` CHAR(36) NOT NULL PRIMARY KEY,
  `userId` CHAR(36) NOT NULL,
  `avatarId` CHAR(36) NOT NULL,
  `role` ENUM('user', 'avatar', 'system') NOT NULL,
  `type` ENUM('text', 'voice', 'image') NOT NULL DEFAULT 'text',
  `content` LONGTEXT NOT NULL COMMENT '消息内容',
  `voiceUrl` VARCHAR(500) NULL COMMENT '语音文件URL',
  `scene` VARCHAR(50) NULL COMMENT '场景标签: normal/sleep/scene/emotion',
  `createdAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY `idx_chat_messages_userId` (`userId`),
  KEY `idx_chat_messages_avatarId` (`avatarId`),
  KEY `idx_chat_messages_createdAt` (`createdAt`),
  CONSTRAINT `fk_chat_messages_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_chat_messages_avatar` FOREIGN KEY (`avatarId`) REFERENCES `avatars` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- 相册表
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `albums` (
  `id` CHAR(36) NOT NULL PRIMARY KEY,
  `userId` CHAR(36) NOT NULL,
  `avatarId` CHAR(36) NOT NULL,
  `title` VARCHAR(255) NOT NULL COMMENT '相册名称',
  `photos` JSON NOT NULL COMMENT '照片URL列表',
  `captions` JSON NULL COMMENT 'AI生成的文案列表',
  `sharePassword` VARCHAR(255) NULL COMMENT '加密分享密码',
  `shareToken` VARCHAR(255) NULL COMMENT '分享链接token',
  `createdAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY `idx_albums_userId` (`userId`),
  KEY `idx_albums_avatarId` (`avatarId`),
  CONSTRAINT `fk_albums_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_albums_avatar` FOREIGN KEY (`avatarId`) REFERENCES `avatars` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- 纪念日表
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `anniversaries` (
  `id` CHAR(36) NOT NULL PRIMARY KEY,
  `userId` CHAR(36) NOT NULL,
  `avatarId` CHAR(36) NOT NULL,
  `title` VARCHAR(255) NOT NULL COMMENT '纪念日名称',
  `date` DATE NOT NULL COMMENT '纪念日日期',
  `recurring` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否每年重复提醒',
  `enabled` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用提醒',
  `createdAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY `idx_anniversaries_userId` (`userId`),
  KEY `idx_anniversaries_avatarId` (`avatarId`),
  CONSTRAINT `fk_anniversaries_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_anniversaries_avatar` FOREIGN KEY (`avatarId`) REFERENCES `avatars` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- 信件表（时光信）
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `letters` (
  `id` CHAR(36) NOT NULL PRIMARY KEY,
  `userId` CHAR(36) NOT NULL,
  `avatarId` CHAR(36) NOT NULL,
  `userContent` LONGTEXT NOT NULL COMMENT '用户写的信',
  `replyContent` LONGTEXT NULL COMMENT 'AI分身回信',
  `templateId` VARCHAR(255) NULL COMMENT '信纸皮肤模板ID',
  `createdAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  KEY `idx_letters_userId` (`userId`),
  KEY `idx_letters_avatarId` (`avatarId`),
  CONSTRAINT `fk_letters_user` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_letters_avatar` FOREIGN KEY (`avatarId`) REFERENCES `avatars` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
