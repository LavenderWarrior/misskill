import { post } from '../utils/request';

export const parseChatRecord = (rawText) => post('/tools/parse-chat', { rawText });
export const importBulkText = (text) => post('/tools/import-text', { text });
export const trainVoice = (avatarId, voiceFileUrls) =>
  post('/tools/train-voice', { avatarId, voiceFileUrls });
export const textToSpeech = (avatarId, text) =>
  post('/tools/tts', { avatarId, text });
