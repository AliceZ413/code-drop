import uploadService from '@/service/upload.service';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  ctx: RouteContext<'/api/download/[code]'>
) {
  const { code } = await ctx.params;
  const redisJson = await uploadService.findUploadPayload(code);
  if (!redisJson) {
    return NextResponse.json(
      {
        error: '文件已过期或短码失效',
      },
      { status: 404 }
    );
  }

  return NextResponse.json({
    ...redisJson,
  });
}
