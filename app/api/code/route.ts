import uploadService from '@/service/upload.service';
import { generateShortCode } from '@/utils/tools';
import { del } from '@vercel/blob';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const nextUrl = request.nextUrl;

  const blobPath = nextUrl.searchParams.get('blobPath');
  const blobUrl = nextUrl.searchParams.get('blobUrl');
  if (!blobPath || !blobUrl) {
    return NextResponse.json({ error: '缺少必要参数' }, { status: 400 });
  }

  const originalFilename =
    nextUrl.searchParams.get('originalFilename') || blobPath;

  const shortCode = generateShortCode();

  try {
    const result = await uploadService.insertUploadPayload(shortCode, {
      blobPath: blobPath,
      blobUrl: blobUrl,
      originalName: originalFilename,
    });

    try {
      // 将文件路径加入cleanup_set集合
      await uploadService.insertIntoCleanupSet(blobPath, result.expiredAt);
    } catch (cleanupError) {
      console.error(
        'Cleanup set insertion failed, cleaning up Redis',
        cleanupError
      );
      await uploadService.delUploadPayload(shortCode);
      await del(blobUrl);
      throw cleanupError;
    }
  } catch (redisError) {
    console.error('Redis insertion failed, deleting uploaded file', redisError);
    await del(blobUrl);
    throw redisError;
  }

  return NextResponse.json(
    {
      shortCode,
    },
    { status: 200 }
  );
}
