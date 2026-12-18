'use client';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { upload } from '@vercel/blob/client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import z from 'zod';
import { generateUniqueFilePath } from './utils/tools';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { FileIcon, UploadIcon, XIcon } from 'lucide-react';
import { toast } from 'sonner';

const formSchema = z.object({
  file: z
    .instanceof(File, {
      error: 'please select a file',
    })
    .refine((file) => file.size > 0, {
      error: 'file should not be empty',
    })
    .refine((file) => file.size <= 50 * 1024 * 1024, {
      error: 'file size should not exceed 50MB',
    }),
});

function UploadCompletedPage(props: { code: string }) {
  const downloadUrl = `${
    typeof window !== 'undefined' ? window.location.origin : ''
  }/download/${props.code}`;

  return (
    <div className='space-y-4'>
      <div className='rounded-lg border bg-muted/50 p-4'>
        <div className='flex items-center gap-2 text-sm'>
          <span className='text-muted-foreground'>下载链接：</span>
          <code className='flex-1 break-all rounded bg-background px-2 py-1 text-xs'>
            {downloadUrl}
          </code>
        </div>
      </div>
      <Button
        variant='outline'
        className='w-full cursor-pointer'
        onClick={() => {
          try {
            navigator.clipboard.writeText(downloadUrl);
            toast.success('复制成功', { position: 'top-center' });
          } catch (error) {
            console.error(error);
            toast.error('复制失败，请手动复制地址', { position: 'top-center' });
          }
        }}
      >
        复制链接
      </Button>
    </div>
  );
}

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState('');
  const [uploadCompleted, setUploadCompleted] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadedFileRef = useRef<{
    file: File;
    blob: Awaited<ReturnType<typeof upload>>;
  } | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      file: undefined,
    },
  });

  const handleUpload = useCallback(async () => {
    if (!selectedFile) return;

    const validation = formSchema.safeParse({ file: selectedFile });
    if (!validation.success) {
      form.setError('file', {
        message: validation.error.message,
      });
      return;
    }

    setLoading(true);

    try {
      let uploadedFile = uploadedFileRef.current;
      if (uploadedFile?.file !== selectedFile) {
        const { uniqueFilePath } = generateUniqueFilePath(selectedFile.name);

        const blob = await upload(uniqueFilePath, selectedFile, {
          access: 'public',
          handleUploadUrl: '/api/upload',
          clientPayload: JSON.stringify({
            originalFilename: selectedFile.name,
          }),
        });
        uploadedFile = { file: selectedFile, blob };
        uploadedFileRef.current = uploadedFile;
      }

      const q = new URLSearchParams({
        downloadUrl: uploadedFile.blob.downloadUrl,
        originalFilename: selectedFile.name,
        uniqueFilePath: uploadedFile.blob.pathname,
      });

      const codeResponse = await fetch(`/api/code?${q.toString()}`);
      const data = await codeResponse.json();
      if (
        !codeResponse.ok ||
        typeof data?.shortCode !== 'string' ||
        !data.shortCode
      ) {
        throw new Error(data?.error ?? `生成下载链接失败 (${codeResponse.status})`);
      }

      setCode(data.shortCode);
      setUploadCompleted(true);
      uploadedFileRef.current = null;
    } catch (error) {
      console.error(error);
      toast.error(
        uploadedFileRef.current?.file === selectedFile
          ? '文件已上传，生成下载链接失败，请重试'
          : '文件上传失败，请重试',
        { position: 'top-center' }
      );
    } finally {
      setLoading(false);
    }
  }, [selectedFile, form]);

  const handleFile = useCallback(
    (file: File) => {
      if (!file) return;

      const validation = formSchema.safeParse({ file });
      if (!validation.success) {
        form.setError('file', {
          message: validation.error.message,
        });
        return;
      }

      setSelectedFile(file);
      form.setValue('file', file);
      form.clearErrors('file');
    },
    [form]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (selectedFile) {
        return;
      }

      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files && files.length > 0) {
        const file = files[0];
        handleFile(file);
      }
    },
    [selectedFile, handleFile]
  );

  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        const file = files[0];
        handleFile(file);
      }
    },
    [handleFile]
  );

  const handleClick = useCallback(() => {
    if (selectedFile) return;
    fileInputRef.current?.click();
  }, [selectedFile]);

  const handleRemoveFile = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setSelectedFile(null);
      uploadedFileRef.current = null;
      form.reset();
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    [form]
  );

  useEffect(() => {
    document.title = '文件上传';
  }, []);

  return (
    <div className='flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black'>
      <Card className='w-full max-w-md'>
        <CardHeader>
          <CardTitle>{uploadCompleted ? '上传成功' : '文件上传'}</CardTitle>
          <CardDescription>
            {uploadCompleted
              ? '文件已成功上传，您可以使用以下链接下载'
              : '拖拽文件到此处或点击选择文件'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {uploadCompleted ? (
            <UploadCompletedPage code={code} />
          ) : (
            <Form {...form}>
              <form onSubmit={(e) => e.preventDefault()}>
                <FormField
                  control={form.control}
                  name='file'
                  render={() => (
                    <FormItem>
                      <FormControl>
                        <div
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          onClick={handleClick}
                          className={cn(
                            'relative flex flex-col gap-2 w-full items-center justify-center',
                            'rounded-lg border-dashed border-2 transition-colors',
                            'min-h-[200px] p-8',
                            isDragging
                              ? 'border-primary bg-primary/5'
                              : 'border-border bg-muted/30 hover:bg-muted/50',
                            loading && 'pointer-events-none opacity-50',
                            !selectedFile && 'cursor-pointer'
                          )}
                        >
                          <input
                            ref={fileInputRef}
                            className='hidden'
                            type='file'
                            onChange={handleFileInputChange}
                            disabled={loading}
                          />
                          {loading ? (
                            <>
                              <div className='flex items-center justify-center size-12 rounded-full bg-primary/10'>
                                <UploadIcon className='text-neutral-400 size-6 animate-pulse' />
                              </div>
                              <div className='text-center space-y-1'>
                                <p className='text-sm font-medium'>上传中...</p>
                                <p className='text-xs text-muted-foreground'>
                                  {selectedFile?.name}
                                </p>
                              </div>
                            </>
                          ) : selectedFile ? (
                            <>
                              <div className='flex items-center justify-center size-12 rounded-full bg-muted'>
                                <FileIcon className='size-6 text-muted-foreground' />
                              </div>
                              <div className='text-center space-y-1 flex-1'>
                                <p className='text-sm font-medium'>
                                  {selectedFile.name}
                                </p>
                                <p className='text-xs text-muted-foreground'>
                                  {(selectedFile.size / 1024 / 1024).toFixed(2)}{' '}
                                  MB
                                </p>
                              </div>
                              <Button
                                type='button'
                                variant={'ghost'}
                                size={'icon'}
                                className='absolute top-2 right-2 cursor-pointer'
                                onClick={handleRemoveFile}
                              >
                                <XIcon className='size-4' />
                              </Button>
                            </>
                          ) : (
                            <>
                              <div className='border rounded-full size-12 flex items-center justify-center bg-muted'>
                                <UploadIcon className='text-neutral-400 size-6' />
                              </div>
                              <div className='text-center space-y-2'>
                                <p className='text-sm font-medium'>
                                  拖拽文件到此处
                                </p>
                                <p className='text-xs text-muted-foreground'>
                                  或
                                </p>
                              </div>
                              <Button
                                type='button'
                                variant={'outline'}
                                size={'sm'}
                              >
                                选择文件
                              </Button>
                            </>
                          )}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {selectedFile && !loading && (
                  <div className='mt-4 flex gap-2'>
                    <Button
                      type='button'
                      className='flex-1 cursor-pointer'
                      onClick={handleUpload}
                      loading={loading}
                    >
                      上传
                    </Button>
                  </div>
                )}
              </form>
            </Form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
