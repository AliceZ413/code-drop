import { getRedisClient } from '@/utils/redis';
import { createClient } from '@/utils/supabase';
import { EXPIRATION_SECONDS } from '@/utils/tools';

const redis = getRedisClient();

const cleanupSetName = 'cleanup_zset';

/**
 * 生成key
 * @param key
 * @returns
 */
function generateRedisKey(key: string) {
  return `map:${key}`;
}

type UploadPayload = {
  blobPath: string;
  blobUrl: string;
  originalName: string;
};

export default {
  async insertUploadPayload(shortCode: string, payload: UploadPayload) {
    try {
      const key = generateRedisKey(shortCode);
      const value = JSON.stringify({
        ...payload,
      });
      await redis.set(key, value, 'EX', EXPIRATION_SECONDS);
      return {
        key: key,
        expiredAt: new Date().getTime() + EXPIRATION_SECONDS * 1000,
      };
    } catch (error) {
      console.error(error);
      throw new Error('插入redis数据库失败！');
    }
  },
  async findUploadPayload(shortCode: string) {
    try {
      const key = generateRedisKey(shortCode);
      const value = await redis.get(key);
      if (!value) return null;
      const payload = JSON.parse(value) as UploadPayload;
      return {
        blobPath: payload.blobPath,
        blobUrl: payload.blobUrl,
        originalName: payload.originalName,
      };
    } catch (error) {
      console.error('查询redis数据库失败！', error);
      return null;
    }
  },
  async delUploadPayload(shortCode: string) {
    try {
      await redis.del(generateRedisKey(shortCode));
    } catch (redisCleanupError) {
      console.error('Failed to cleanup Redis:', redisCleanupError);
    }
  },
  async insertIntoCleanupSet(blobPath: string, expiredAt: number) {
    try {
      await redis.zadd(cleanupSetName, expiredAt, blobPath);
    } catch (error) {
      console.error(error);
      throw new Error('将路径加入"待清理"集合失败！');
    }
  },
  async findCleanupSet() {
    try {
      const list = await redis.zrangebyscore(
        cleanupSetName,
        0,
        new Date().getTime(),
        'WITHSCORES'
      );

      const results = [];
      let index = 0;
      for (const item of list) {
        if (index === 0) {
          results.push(item);
        } else if (index === 1) {
          index = 0;
        }
      }

      return results;
    } catch (error) {
      console.error(error);
      throw new Error('查询"待清理"集合失败！');
    }
  },
};
