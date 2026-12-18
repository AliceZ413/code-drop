import { customAlphabet } from 'nanoid';

const nanoid = customAlphabet('0123456789abcdefghijklmnopqrstuvwxyz');

// 生成一个 6 位长度的字母数字短代码
export const generateShortCode = () => {
  // nanoid(6) 生成一个 6 字符的唯一 ID
  return nanoid(5);
};

// 文件过期时间：24 小时
export const EXPIRATION_SECONDS = 3600 * 24;
