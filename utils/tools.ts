import { customAlphabet } from 'nanoid';

const nanoid = customAlphabet(
  '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
);

// 生成一个 6 位长度的字母数字短代码
export const generateShortCode = () => {
  // nanoid(6) 生成一个 6 字符的唯一 ID
  return nanoid(6);
};

export const generateUniqueFileName = (originalName: string) => {
  const parts = originalName.split('.');
  const extension = parts.length > 1 ? '.' + parts.pop() : '';

  return `${nanoid(16)}${extension}`;
};

// 文件过期时间：24 小时
export const EXPIRATION_SECONDS = 3600 * 24;
