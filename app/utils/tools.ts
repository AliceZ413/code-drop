import { customAlphabet } from 'nanoid';

const nanoid = customAlphabet(
  '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
);

export const generateUniqueFileName = (originalName: string) => {
  const parts = originalName.split('.');
  const extension = parts.length > 1 ? '.' + parts.pop() : '';

  return `${nanoid(16)}${extension}`;
};
