# 回忆杀 - AI分身复刻小程序

情感治愈类私密陪伴小程序，支持 AI女友 / AI老人 双模式分身复刻。

- **前端**：UniApp (Vue 3) — 支持微信小程序、H5
- **后端**：NestJS (TypeScript)
- **数据库**：MySQL 8.0+
- **AI模型**：前任.skill（独立部署，通过 HTTP API 调用）

---

## 目录结构

```
misskill/
├── backend/          # NestJS 后端服务
│   ├── src/
│   │   ├── auth/     # 微信登录 & JWT 认证
│   │   ├── user/     # 用户、会员、订单
│   │   ├── avatar/   # AI分身（创建/训练/管理）
│   │   ├── chat/     # 聊天消息（发送/历史）
│   │   ├── memory/   # 回忆功能（日记/信件/相册/照片修复/纪念日/壁纸）
│   │   ├── tools/    # 工具（聊天解析/文本导入/语音复刻/TTS）
│   │   └── common/   # 公共模块（守卫/装饰器/拦截器）
│   └── uploads/      # 上传文件存储
├── frontend/         # UniApp 前端
│   ├── pages/        # 页面
│   ├── api/          # API 请求封装
│   ├── store/        # Pinia 状态管理
│   ├── utils/        # 工具函数
│   └── static/       # 静态资源
└── docs/
    └── SKILL_API.md  # Skill 模型调用文档
```

---

## 快速开始

### 1. 环境准备

| 依赖 | 版本要求 |
|------|---------|
| Node.js | >= 18.x |
| npm | >= 9.x |
| MySQL | >= 8.0 |

### 2. 数据库配置

```bash
# 登录 MySQL
mysql -u root -p

# 创建数据库
CREATE DATABASE misskill CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

> 表结构由 TypeORM 自动同步（开发模式下 `synchronize: true`），无需手动建表。

### 3. 启动后端

```bash
cd backend

# 安装依赖
npm install

# 复制环境变量配置文件
cp .env.example .env

# 编辑 .env，填写你的配置
# 必填项：DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_DATABASE
# 可选项：WX_APPID, WX_SECRET, JWT_SECRET, SKILL_API_URL
```

编辑 `.env` 文件：

```env
# 数据库
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=你的数据库密码
DB_DATABASE=misskill

# JWT 密钥（随意设置一个复杂字符串）
JWT_SECRET=your-jwt-secret-key

# 微信小程序（从微信公众平台获取）
WX_APPID=你的小程序AppID
WX_SECRET=你的小程序Secret

# Skill API 地址（部署前任.skill服务后填写）
SKILL_API_URL=http://localhost:5000

# 服务端口
PORT=3000
NODE_ENV=development
```

```bash
# 启动开发服务器
npm run start:dev

# 服务运行在 http://localhost:3000
# API 前缀为 /api，例如 http://localhost:3000/api/auth/wx-login
```

### 4. 启动前端

```bash
cd frontend

# 安装依赖
npm install

# H5 开发模式（浏览器预览）
npm run dev:h5

# 微信小程序开发模式
npm run dev:mp-weixin
# 然后用微信开发者工具打开 dist/dev/mp-weixin 目录
```

### 5. 完整启动流程

```bash
# 终端1：启动后端
cd backend && npm run start:dev

# 终端2：启动前端（H5模式）
cd frontend && npm run dev:h5

# 终端3：启动前端（微信小程序模式）
cd frontend && npm run dev:mp-weixin
```

---

## 微信小程序发布

1. 前端执行 `npm run build:mp-weixin`
2. 用微信开发者工具打开 `dist/build/mp-weixin` 目录
3. 点击"上传"提交审核
4. 后端部署到你的服务器，修改前端 `utils/request.js` 中的 `BASE_URL` 为线上地址

---

## API 概览

所有接口前缀为 `/api`，需认证的接口携带 `Authorization: Bearer <token>` 请求头。

| 模块 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 认证 | POST | `/api/auth/wx-login` | 微信登录 |
| 用户 | GET | `/api/user/profile` | 获取用户信息 |
| 用户 | POST | `/api/user/order` | 创建会员订单 |
| 用户 | GET | `/api/user/orders` | 订单列表 |
| 分身 | POST | `/api/avatar` | 创建分身 |
| 分身 | GET | `/api/avatar` | 分身列表 |
| 分身 | PUT | `/api/avatar/:id/style` | 风格微调 |
| 分身 | DELETE | `/api/avatar/:id` | 删除分身 |
| 聊天 | POST | `/api/chat/send` | 发送消息 |
| 聊天 | GET | `/api/chat/history/:avatarId` | 聊天历史 |
| 回忆 | POST | `/api/memory/letter` | 写信 |
| 回忆 | POST | `/api/memory/anniversary` | 添加纪念日 |
| 回忆 | GET | `/api/memory/diary/:avatarId` | 生成回忆日记 |
| 回忆 | POST | `/api/memory/photo-repair` | 照片修复 |
| 回忆 | POST | `/api/memory/wallpaper` | 生成壁纸 |
| 工具 | POST | `/api/tools/parse-chat` | 聊天记录解析 |
| 工具 | POST | `/api/tools/train-voice` | 语音训练 |
| 工具 | POST | `/api/tools/tts` | 文字转语音 |

---

## Skill 模型调用

后端通过 HTTP API 调用 `前任.skill` 模型服务。模型服务需独立部署。

详细调用文档请参阅 [docs/SKILL_API.md](docs/SKILL_API.md)。

---

## 免费版 vs 会员版

| 功能 | 免费用户 | 会员 |
|------|---------|------|
| 上传照片 | 1张 | 1~8张 |
| 每日对话 | 10条 | 无限 |
| 分身数量 | 1个 | 无限 |
| 语音复刻 | 不可用 | 完整支持 |
| 照片修复 | 月1次 | 无限 |
| 时空信件 | 不可用 | 完整支持 |
| 睡前陪伴 | 不可用 | 完整支持 |

---

## 技术栈

- **前端**：UniApp + Vue 3 + Pinia
- **后端**：NestJS + TypeORM + MySQL
- **认证**：微信小程序登录 + JWT
- **文件存储**：本地磁盘（生产环境建议替换为 OSS）
- **AI模型**：前任.skill (Python 3.9+, MIT License)
