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

export default function Page() {
  const { code } = useParams();
  const [is404, setIs404] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const [fileInfo, setFileInfo] = useState<{
    blobUrl: string;
    originalName: string;
  } | null>(null);

  useEffect(() => {
    document.title = '文件下载';
  }, []);

  useEffect(() => {
    if (code) {
      setLoading(true);
      fetch(`/api/download/${code}`)
        .then(async (res) => {
          const data = await res.json();
          setFileInfo({
            blobUrl: data.blobUrl,
            originalName: data.originalName,
          });
        })
        .catch((err) => {
          console.error(err);
          setIs404(true);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setIs404(true);
    }
  }, [code]);

  const handleDownload = () => {
    if (fileInfo?.blobUrl) {
      window.location.href = fileInfo.blobUrl;
    }
  };

  const handleBack = () => {
    router.push('/');
  };

  if (loading) {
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

  if (is404 || !fileInfo) {
    return (
      <div className='flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black p-4'>
        <Card className='w-full max-w-md'>
          <CardHeader>
            <CardTitle>文件不存在</CardTitle>
            <CardDescription>文件已过期或短码失效</CardDescription>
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
              onClick={handleDownload}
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
