import { filesTable } from '@/db/schema';
import { db } from '@/utils/db';
import { getRedisClient } from '@/utils/redis';
import { EXPIRATION_SECONDS } from '@/utils/tools';
import { and, eq, gt } from 'drizzle-orm';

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
  downloadUrl: string;
  originalName: string;
  uniqueFilePath: string;
};

type DownloadPayload = {
  blobPath: string;
  blobUrl: string;
  originalName: string;
};

const uploadService = {
  async insertUploadPayload(shortCode: string, payload: UploadPayload) {
    const expiredAt = Date.now() + EXPIRATION_SECONDS * 1000;

    await db.insert(filesTable).values({
      code: shortCode,
      path: payload.uniqueFilePath,
      filename: payload.originalName,
      download_url: payload.downloadUrl,
      expires_at: new Date(expiredAt).toUTCString(),
      expires_at_ms: expiredAt,
    });
  },
  async findUploadPayload(shortCode: string): Promise<DownloadPayload | null> {
    // 迁移前的六位短码仍保存在 Redis，沿用原有 TTL。
    if (/^[0-9A-Za-z]{6}$/.test(shortCode)) {
      const value = await getRedisClient().get(generateRedisKey(shortCode));
      return value ? (JSON.parse(value) as DownloadPayload) : null;
    }

    const [file] = await db
      .select({
        blobPath: filesTable.path,
        blobUrl: filesTable.download_url,
        originalName: filesTable.filename,
      })
      .from(filesTable)
      .where(
        and(
          eq(filesTable.code, shortCode),
          gt(filesTable.expires_at_ms, Date.now())
        )
      )
      .limit(1);

    return file ?? null;
  },
  async delUploadPayload(shortCode: string) {
    try {
      await getRedisClient().del(generateRedisKey(shortCode));
    } catch (redisCleanupError) {
      console.error('Failed to cleanup Redis:', redisCleanupError);
    }
  },
  async insertIntoCleanupSet(blobPath: string, expiredAt: number) {
    try {
      await getRedisClient().zadd(cleanupSetName, expiredAt, blobPath);
    } catch (error) {
      console.error(error);
      throw new Error('将路径加入"待清理"集合失败！');
    }
  },
  async findCleanupSet() {
    try {
      const list = await getRedisClient().zrangebyscore(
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

export default uploadService;
