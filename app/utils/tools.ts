import { customAlphabet } from 'nanoid';

const nanoid = customAlphabet(
  '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
);

export const generateUniqueFileName = (originalName: string) => {
  const parts = originalName.split('.');
  const extension = parts.length > 1 ? '.' + parts.pop() : '';

  return `${nanoid(16)}${extension}`;
};

export const generateUniqueFilePath = (originalName: string) => {
  const uniquePath = nanoid(16);

  const today = new Date();
  const prefix = `${today.getFullYear()}-${
    today.getMonth() + 1
  }-${today.getDate()}`;

  return {
    uniqueFilePath: `${prefix}/${uniquePath}/${originalName}`,
    uniquePath: uniquePath,
  };
};
