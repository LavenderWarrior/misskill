# 前任.skill 模型调用文档

本文档描述后端调用 `前任.skill` 模型服务的全部 API 接口规范。你需要自行部署 Skill 模型服务，并按照以下接口规范实现对应的 HTTP API。

后端通过 `.env` 文件中的 `SKILL_API_URL` 配置项指定 Skill 服务地址（默认 `http://localhost:5000`）。

---

## 1. 分身训练接口

**后端调用时机**：用户创建分身或重新训练时。

```
POST {SKILL_API_URL}/api/train
Content-Type: application/json
```

### 请求参数

```json
{
  "avatarId": "uuid-string",
  "mode": "girlfriend | elder",
  "name": "小玥",
  "photos": [
    "/uploads/photos/xxx.jpg",
    "/uploads/photos/yyy.jpg"
  ],
  "chatMaterial": "聊天记录原文文本...",
  "styleParams": {
    "gentleValue": 0.7,
    "tsundereValue": 0.3,
    "nagValue": 0.2,
    "directValue": 0.5
  }
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| avatarId | string | 是 | 分身唯一ID |
| mode | string | 是 | `girlfriend`=AI女友, `elder`=AI老人 |
| name | string | 是 | 分身昵称 |
| photos | string[] | 是 | 照片URL数组（1~8张） |
| chatMaterial | string | 否 | 用户上传的聊天记录文本 |
| styleParams | object | 否 | 风格参数（0~1浮点数） |

### 响应

```json
{
  "sessionId": "skill-session-xxx",
  "status": "ready",
  "message": "训练完成"
}
```

| 字段 | 说明 |
|------|------|
| sessionId | 训练后的会话ID，后续对话时使用 |
| status | `ready`=训练成功, `failed`=失败 |

---

## 2. 对话聊天接口

**后端调用时机**：用户发送消息时，获取 AI 分身的回复。

```
POST {SKILL_API_URL}/api/chat
Content-Type: application/json
```

### 请求参数

```json
{
  "sessionId": "skill-session-xxx",
  "avatarId": "uuid-string",
  "mode": "girlfriend",
  "name": "小玥",
  "message": "你今天开心吗？",
  "scene": "normal | sleep | scene | emotion",
  "history": [
    { "role": "user", "content": "在吗？" },
    { "role": "avatar", "content": "在呢，怎么啦~" }
  ],
  "styleParams": {
    "gentleValue": 0.7,
    "tsundereValue": 0.3,
    "nagValue": 0.2,
    "directValue": 0.5
  },
  "emotionMemory": {
    "keywords": ["2024-01-15: 她喜欢吃草莓"]
  }
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| sessionId | string | 是 | 训练接口返回的会话ID |
| avatarId | string | 是 | 分身ID |
| mode | string | 是 | 分身模式 |
| name | string | 是 | 分身昵称 |
| message | string | 是 | 用户当前发送的消息 |
| scene | string | 否 | 场景：`normal`日常/`sleep`睡前/`scene`场景模拟/`emotion`情绪疏导 |
| history | array | 否 | 最近20条历史消息 |
| styleParams | object | 否 | 实时风格参数 |
| emotionMemory | object | 否 | 情绪记忆库内容 |

### 响应

```json
{
  "reply": "开心呀，因为你找我说话了嘛~ 你呢，今天怎么样？",
  "emotion": "happy",
  "memoryUpdate": {
    "keywords": ["2024-01-20: 用户问分身是否开心"]
  }
}
```

| 字段 | 说明 |
|------|------|
| reply | AI分身的回复文本 |
| emotion | 本条回复的情绪标签（可选） |
| memoryUpdate | 需要更新到情绪记忆库的内容（可选） |

---

## 3. 信件回复接口

**后端调用时机**：用户使用"时空信件"功能写信时。

```
POST {SKILL_API_URL}/api/letter-reply
Content-Type: application/json
```

### 请求参数

```json
{
  "sessionId": "skill-session-xxx",
  "avatarId": "uuid-string",
  "mode": "girlfriend",
  "name": "小玥",
  "letterContent": "好久不见，我很想你..."
}
```

### 响应

```json
{
  "reply": "看到你的信我好感动...其实我也一直在想你..."
}
```

---

## 4. 回忆日记生成接口

**后端调用时机**：用户请求生成回忆日记时。

```
POST {SKILL_API_URL}/api/generate-diary
Content-Type: application/json
```

### 请求参数

```json
{
  "messages": [
    {
      "role": "user",
      "content": "今天天气真好",
      "date": "2024-01-15T10:30:00Z"
    },
    {
      "role": "avatar",
      "content": "是呀，要不要出去走走？",
      "date": "2024-01-15T10:30:15Z"
    }
  ],
  "isMember": true
}
```

| 字段 | 说明 |
|------|------|
| messages | 全部历史聊天消息（按时间排序） |
| isMember | 是否会员（影响生成内容的完整度） |

### 响应

```json
{
  "diary": "那是一个阳光明媚的日子...\n\n你说想出去走走，我们就这样...\n\n..."
}
```

---

## 5. 老照片修复接口

**后端调用时机**：用户使用照片修复功能时。

```
POST {SKILL_API_URL}/api/photo-repair
Content-Type: application/json
```

### 请求参数

```json
{
  "photoUrl": "/uploads/photos/old-photo.jpg",
  "userId": "uuid-string"
}
```

### 响应

```json
{
  "repairedUrl": "/uploads/photos/repaired-xxx.jpg"
}
```

---

## 6. 语音训练接口

**后端调用时机**：会员用户上传语音素材训练音色模型时。

```
POST {SKILL_API_URL}/api/train-voice
Content-Type: application/json
```

### 请求参数

```json
{
  "avatarId": "uuid-string",
  "voiceFiles": [
    "/uploads/voice/clip1.mp3",
    "/uploads/voice/clip2.wav"
  ]
}
```

### 响应

```json
{
  "modelId": "voice-model-xxx",
  "status": "training"
}
```

---

## 7. 文字转语音 (TTS) 接口

**后端调用时机**：用户请求将AI回复文字转为分身语音时。

```
POST {SKILL_API_URL}/api/tts
Content-Type: application/json
```

### 请求参数

```json
{
  "avatarId": "uuid-string",
  "text": "晚安，早点休息哦~"
}
```

### 响应

```json
{
  "audioUrl": "/uploads/voice/tts-xxx.mp3"
}
```

---

## 8. 聊天记录解析接口

**后端调用时机**：用户上传聊天记录文本进行智能解析时。

```
POST {SKILL_API_URL}/api/parse-chat
Content-Type: application/json
```

### 请求参数

```json
{
  "rawText": "原始聊天记录文本...",
  "fullParse": true
}
```

| 字段 | 说明 |
|------|------|
| rawText | 原始聊天文本 |
| fullParse | 是否完整解析（会员=true，免费用户=false） |

### 响应

```json
{
  "segments": [
    { "text": "你吃饭了吗", "emotion": "neutral", "speaker": "other" },
    { "text": "吃了呀~你呢", "emotion": "happy", "speaker": "target" },
    { "text": "还没呢", "emotion": "sad", "speaker": "other" }
  ],
  "totalLines": 3,
  "targetPersonality": {
    "traits": ["温柔", "体贴", "爱撒娇"],
    "catchphrases": ["呀~", "嘛", "哼"],
    "emotionPatterns": {
      "happy": 0.45,
      "flirty": 0.25,
      "neutral": 0.2,
      "angry": 0.1
    }
  }
}
```

---

## 9. 壁纸生成接口

**后端调用时机**：用户请求生成回忆壁纸时。

```
POST {SKILL_API_URL}/api/generate-wallpaper
Content-Type: application/json
```

### 请求参数

```json
{
  "photoUrl": "/uploads/photos/photo.jpg",
  "text": "愿你一切都好",
  "userId": "uuid-string"
}
```

### 响应

```json
{
  "wallpaperUrl": "/uploads/wallpaper/wp-xxx.jpg"
}
```

---

## 调用方式总结

后端通过 `axios` 库发起 HTTP POST 请求，所有接口均为 JSON 格式。核心调用模式：

```typescript
import axios from 'axios';

const SKILL_API_URL = process.env.SKILL_API_URL || 'http://localhost:5000';

// 示例：调用对话接口
const response = await axios.post(`${SKILL_API_URL}/api/chat`, {
  sessionId: avatar.skillSessionId,
  avatarId: avatar.id,
  mode: avatar.mode,
  name: avatar.name,
  message: userMessage,
  history: recentMessages,
  styleParams: { gentleValue, tsundereValue, nagValue, directValue },
  emotionMemory: avatar.emotionMemory,
});

const aiReply = response.data.reply;
```

### 错误处理

所有 Skill API 调用均已在后端做了 try-catch 封装。当 Skill 服务不可用时：
- 对话接口返回兜底文案「抱歉，我暂时无法回复，请稍后再试~」
- 信件回复返回兜底文案
- 其他功能接口返回原始数据或错误提示

你只需要按照上述接口规范实现 Skill 服务，后端会自动对接。
