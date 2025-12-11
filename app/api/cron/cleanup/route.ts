import uploadService from '@/service/upload.service';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  // const authHeader = request.headers.get('Authorization');
  // if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
  //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  // }

  const res = await uploadService.findCleanupSet();
  console.log(res);

  if (res && res.length > 0) {
    
  }

  return NextResponse.json({});
}
