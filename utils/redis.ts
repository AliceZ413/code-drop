import Redis from 'ioredis';
import { EXPIRATION_SECONDS } from './tools';

let redisClient: Redis | null = null;

const cleanupSetName = 'cleanup_set';

export function getRedisClient(): Redis {
  if (!redisClient) {
    redisClient = process.env.REDIS_URL
      ? new Redis(process.env.REDIS_URL)
      : new Redis();
  }
  return redisClient;
}

function generateRedisKey(key: string) {
  return `map:${key}`;
}

async function appendToCleanupSet(blobPath: string) {
  const redis = getRedisClient();

  try {
    // await redis.zadd(cleanupSetName, { score: , member: blobPath });
  } catch (error) {
    console.error(error);

    throw new Error('将路径加入"待清理"集合失败！');
  }
}

/**
 * 插入
 */
async function appendBlobPathToRedis(shortCode: string, value: string) {
  const redis = getRedisClient();
  try {
    await redis.set(
      generateRedisKey(shortCode),
      value,
      'EX',
      EXPIRATION_SECONDS
    );
    return {
      key: generateRedisKey(shortCode),
      expiredAt: new Date().getTime() + EXPIRATION_SECONDS * 1000,
    };
  } catch (error) {
    console.error(error);
    throw new Error('插入redis数据库失败！');
  }
}

/**
 * 获取value
 */
async function findBlobPathInRedis(shortCode: string) {
  const redis = getRedisClient();
  try {
    return redis.get(generateRedisKey(shortCode));
  } catch (error) {
    console.error(error);
    throw new Error('插入redis数据库失败！');
  }
}
