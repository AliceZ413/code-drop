'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ArrowLeftIcon,
  DownloadIcon,
  FileIcon,
  Loader2Icon,
} from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

type DownloadResult =
  | { code: string; file: { blobUrl: string; originalName: string } }
  | { code: string; error: 'notFound' | 'requestFailed' };

export default function Page() {
  const { code } = useParams<{ code: string }>();
  const [download, setDownload] = useState<DownloadResult | null>(null);
  const router = useRouter();
  const result = download?.code === code ? download : null;

  useEffect(() => {
    document.title = '文件下载';
  }, []);

  useEffect(() => {
    if (!code) return;

    const controller = new AbortController();
    fetch(`/api/download/${encodeURIComponent(code)}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (response.status === 404) {
          setDownload({ code, error: 'notFound' });
          return;
        }
        if (!response.ok) {
          throw new Error(`获取下载信息失败 (${response.status})`);
        }

        const { blobUrl, originalName } = await response.json();
        setDownload({ code, file: { blobUrl, originalName } });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setDownload({ code, error: 'requestFailed' });
      });

    return () => controller.abort();
  }, [code]);

  const handleBack = () => {
    router.push('/');
  };

  if (code && !result) {
    return (
      <div className='flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black p-4'>
        <Card className='w-full max-w-md'>
          <CardContent className='flex flex-col items-center justify-center py-12'>
            <Loader2Icon className='size-8 text-muted-foreground animate-spin' />
            <p className='mt-4 text-sm text-muted-foreground'>加载中...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!result || 'error' in result) {
    const requestFailed = result?.error === 'requestFailed';
    return (
      <div className='flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black p-4'>
        <Card className='w-full max-w-md'>
          <CardHeader>
            <CardTitle>
              {requestFailed ? '加载失败' : '文件不存在'}
            </CardTitle>
            <CardDescription>
              {requestFailed
                ? '获取下载信息失败，请稍后重试'
                : '文件已过期或短码失效'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={handleBack}
              className='w-full'
              variant='outline'
            >
              <ArrowLeftIcon className='size-4 mr-2' />
              返回上传页面
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const fileInfo = result.file;
  return (
    <div className='flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black p-4'>
      <Card className='w-full max-w-md'>
        <CardHeader>
          <CardTitle>文件下载</CardTitle>
          <CardDescription>点击下载按钮开始下载文件</CardDescription>
        </CardHeader>
        <CardContent className='space-y-6'>
          {/* 文件信息展示 */}
          <div className='flex items-center gap-4 rounded-lg border bg-muted/30 p-4'>
            <div className='flex items-center justify-center size-12 rounded-full bg-muted shrink-0'>
              <FileIcon className='size-6 text-muted-foreground' />
            </div>
            <div className='flex-1 min-w-0'>
              <p
                className='text-sm font-medium truncate'
                title={fileInfo.originalName}
              >
                {fileInfo.originalName}
              </p>
              <p className='text-xs text-muted-foreground mt-1'>
                下载码: {code}
              </p>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className='flex flex-col gap-2'>
            <Button
              onClick={() => {
                window.location.href = fileInfo.blobUrl;
              }}
              className='w-full cursor-pointer'
              size='lg'
            >
              <DownloadIcon className='size-4 mr-2' />
              下载文件
            </Button>
            <Button
              onClick={handleBack}
              variant='outline'
              className='w-full cursor-pointer'
            >
              <ArrowLeftIcon className='size-4 mr-2' />
              返回上传页面
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
