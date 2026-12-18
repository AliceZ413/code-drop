import uploadService from '@/service/upload.service';
import { generateShortCode } from '@/utils/tools';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const nextUrl = request.nextUrl;

  const originalFilename = nextUrl.searchParams.get('originalFilename');
  const downloadUrl = nextUrl.searchParams.get('downloadUrl');
  const uniqueFilePath = nextUrl.searchParams.get('uniqueFilePath');

  if (!originalFilename || !downloadUrl || !uniqueFilePath) {
    return NextResponse.json(
      {
        error: '缺少必要参数',
      },
      {
        status: 400,
      }
    );
  }

  const shortCode = generateShortCode();

  try {
    await uploadService.insertUploadPayload(shortCode, {
      downloadUrl,
      originalName: originalFilename,
      uniqueFilePath,
    });
  } catch (error) {
    console.error(
      'Turso 短码写入失败',
      error instanceof Error ? error.cause ?? error : error
    );
    return NextResponse.json({ error: '生成下载链接失败' }, { status: 500 });
  }

  return NextResponse.json(
    {
      shortCode,
    },
    { status: 200 }
  );
}
