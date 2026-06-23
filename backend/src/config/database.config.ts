import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';

const logger = new Logger('DatabaseConfig');

export const getDatabaseConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => {
  const host = configService.get<string>('DB_HOST', 'localhost');
  const port = configService.get<number>('DB_PORT', 3306);
  const username = configService.get<string>('DB_USERNAME', 'root');
  const password = configService.get<string>('DB_PASSWORD');
  const database = configService.get<string>('DB_DATABASE', 'misskill');

  if (password == null) {
    logger.error(
      '未配置数据库密码 (DB_PASSWORD)。请复制 .env.example 为 .env 并填写数据库配置：\n' +
        '  cp .env.example .env\n' +
        '  然后编辑 .env 文件，设置 DB_PASSWORD 为你的 MySQL 密码\n' +
        '  如果 MySQL 无密码，请设置 DB_PASSWORD= （空值即可）',
    );
    throw new Error(
      '数据库配置缺失: DB_PASSWORD 未设置。请检查 .env 文件。',
    );
  }

  const isDev =
    configService.get<string>('NODE_ENV', 'development') === 'development';

  logger.log(`数据库连接: ${username}@${host}:${port}/${database}`);

  return {
    type: 'mysql',
    host,
    port,
    username,
    password,
    database,
    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
    synchronize: isDev,
    charset: 'utf8mb4',
    logging: isDev,
    retryAttempts: 3,
    retryDelay: 3000,
  };
};
