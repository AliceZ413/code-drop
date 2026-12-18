import uploadService from '@/service/upload.service';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  _request: NextRequest,
  ctx: RouteContext<'/api/download/[code]'>
) {
  const { code } = await ctx.params;
  try {
    const file = await uploadService.findUploadPayload(code);
    if (!file) {
      return NextResponse.json(
        { error: '文件已过期或短码失效' },
        { status: 404 }
      );
    }

    return NextResponse.json(file);
  } catch (error) {
    console.error(
      '下载短码查询失败',
      error instanceof Error ? error.cause ?? error : error
    );
    return NextResponse.json(
      { error: '获取下载信息失败，请稍后重试' },
      { status: 500 }
    );
  }
}
