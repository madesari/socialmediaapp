'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postsApi } from '@/lib/api';
import { handleImageUpload } from '@/lib/fileUpload';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from '@/components/ui/use-toast';
import { ArrowLeft, UploadCloud, ArrowUpToLine, Trash2 } from 'lucide-react';

const createPostSchema = z.object({
  caption: z
    .string()
    .min(1, 'Caption is required')
    .max(500, 'Caption must be less than 500 characters'),
  imageUrl: z.string().optional(),
});

type CreatePostForm = z.infer<typeof createPostSchema>;

export default function CreatePostPage() {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<CreatePostForm>({
    resolver: zodResolver(createPostSchema),
  });

  const caption = watch('caption');

  const processFileUpload = (file: File) => {
    const result = handleImageUpload(file);

    if (result.success && result.imageUrl) {
      setUploadedFile(file);
      setImagePreview(result.imageUrl);

      toast({
        title: 'Image selected!',
        description: 'Your image is ready to post.',
      });
    } else {
      toast({
        title: result.error?.includes('type')
          ? 'Invalid file type'
          : 'File too large',
        description: result.error,
        variant: 'destructive',
      });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      processFileUpload(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      processFileUpload(files[0]);
    }
  };

  const createPostMutation = useMutation({
    mutationFn: postsApi.createPost,
    onSuccess: () => {
      toast({
        title: 'Post created!',
        description: 'Your post has been shared successfully.',
      });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['my-posts'] });
      reset();
      setUploadedFile(null);
      setImagePreview(null);
      router.push('/feed');
    },
    onError: (error: any) => {
      console.error('Create post error:', error.response?.data);
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        JSON.stringify(error.response?.data) ||
        'Failed to create post';

      toast({
        title: 'Failed to create post',
        description: errorMessage,
        variant: 'destructive',
      });
    },
  });

  const onSubmit = async (data: CreatePostForm) => {
    if (!uploadedFile) {
      toast({
        title: 'Please select an image',
        description: 'You need to upload an image to create a post.',
        variant: 'destructive',
      });
      return;
    }

    const formData = new FormData();
    formData.append('image', uploadedFile);
    formData.append('caption', data.caption);

    await createPostMutation.mutateAsync(formData);
  };

  return (
    <AppLayout>
      <div className='w-full bg-black min-h-screen'>
        {/* Create Post Container - Centered 452px width */}
        <div className='w-full md:w-[452px] mx-auto pt-20 md:pt-[120px] px-4 md:px-0 flex flex-col gap-6'>
          {/* Header */}
          <div className='flex flex-row items-center gap-3'>
            {/* Back Arrow */}
            <button
              onClick={() => router.back()}
              className='w-8 h-8 flex items-center justify-center hover:opacity-80 transition-opacity'
            >
              <ArrowLeft className='w-8 h-8 text-[#FDFDFD]' strokeWidth={2.5} />
            </button>

            {/* Add Post Title */}
            <h1 className='text-[#FDFDFD] text-2xl font-bold leading-9'>
              Add Post
            </h1>
          </div>

          {/* Form Container */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className='flex flex-col items-end gap-4 w-full'
          >
            {/* Photo Upload Section */}
            <div className='w-full flex flex-col items-start gap-[2px]'>
              {/* Label */}
              <Label
                htmlFor='imageUrl'
                className='w-full text-[#FDFDFD] text-sm font-bold leading-7 tracking-[-0.02em]'
              >
                Photo
              </Label>

              {/* File Upload Area */}
              <div
                className={`w-full bg-[#0A0D12] border border-dashed rounded-xl flex flex-col items-center gap-3 p-6 transition-all ${
                  uploadedFile ? 'h-auto justify-start' : 'h-36 justify-center'
                } ${
                  isDragging
                    ? 'border-purple-500 bg-[#6936F2]/10'
                    : 'border-[#181D27]'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                {uploadedFile ? (
                  <>
                    {/* Image Preview */}
                    <div className='w-full max-w-[395px] h-[395px] relative overflow-hidden'>
                      <img
                        src={imagePreview || ''}
                        alt='Preview'
                        className='w-full h-full object-contain'
                      />
                    </div>

                    {/* Action Buttons */}
                    <div className='flex flex-row items-start gap-3'>
                      {/* Change Image Button */}
                      <label
                        htmlFor='fileInput'
                        className='flex flex-row items-center px-3 gap-[6px] h-10 bg-[#181D27] border border-[#181D27] rounded-[10px] cursor-pointer hover:opacity-80 transition-opacity'
                      >
                        <ArrowUpToLine
                          className='w-5 h-5 text-[#FDFDFD]'
                          strokeWidth={1.5}
                        />
                        <span className='text-[#FDFDFD] text-sm font-[510] leading-7 tracking-[-0.03em]'>
                          Change Image
                        </span>
                      </label>

                      {/* Delete Image Button */}
                      <button
                        type='button'
                        onClick={() => {
                          setUploadedFile(null);
                          setImagePreview(null);
                          if (imagePreview) {
                            URL.revokeObjectURL(imagePreview);
                          }
                        }}
                        className='flex flex-row items-center px-3 gap-[6px] h-10 bg-[#181D27] border border-[#181D27] rounded-[10px] hover:bg-[#B41759] hover:border-[#B41759] transition-colors'
                      >
                        <Trash2
                          className='w-5 h-5 text-[#B41759] group-hover:text-[#FDFDFD]'
                          strokeWidth={1.5}
                        />
                        <span className='text-[#B41759] hover:text-[#FDFDFD] text-sm font-[510] leading-7 tracking-[-0.03em] transition-colors'>
                          Delete Image
                        </span>
                      </button>
                    </div>

                    {/* File Info */}
                    <div className='text-[#7F51F9] text-sm font-[510] leading-7 tracking-[-0.03em] text-center'>
                      ✓ {uploadedFile.name} - Ready to post
                    </div>
                  </>
                ) : (
                  <>
                    {/* Icon */}
                    <div className='w-10 h-10 min-w-[40px] min-h-[40px] max-w-[40px] max-h-[40px] border border-[#181D27] rounded-[8px] flex items-center justify-center flex-shrink-0'>
                      <UploadCloud
                        className='w-5 h-5 text-[#FDFDFD]'
                        strokeWidth={1.67}
                      />
                    </div>

                    {/* Text */}
                    <div className='flex flex-col items-center gap-1 w-full'>
                      {/* Click to upload */}
                      <div className='flex flex-row items-center gap-1'>
                        <label
                          htmlFor='fileInput'
                          className='text-[#7F51F9] text-sm font-bold leading-7 tracking-[-0.02em] cursor-pointer hover:opacity-80'
                        >
                          Click to upload
                        </label>
                        <span className='text-[#535862] text-sm font-[590] leading-7 tracking-[-0.02em]'>
                          or drag and drop
                        </span>
                      </div>

                      {/* Supporting text */}
                      <div className='text-[#535862] text-sm font-[590] leading-7 tracking-[-0.02em] text-center'>
                        PNG or JPG (max. 5mb)
                      </div>
                    </div>
                  </>
                )}

                {/* File Input */}
                <input
                  id='fileInput'
                  type='file'
                  accept='image/png,image/jpeg,image/jpg'
                  className='sr-only'
                  onChange={handleFileInputChange}
                />

                {/* Hidden URL Input for form validation */}
                <input type='hidden' {...register('imageUrl')} />
              </div>

              {errors.imageUrl && (
                <p className='text-red-500 text-sm'>
                  {errors.imageUrl.message}
                </p>
              )}
            </div>

            {/* Caption Section */}
            <div className='w-full flex flex-col items-start gap-[2px]'>
              {/* Label */}
              <Label
                htmlFor='caption'
                className='w-full text-[#FDFDFD] text-sm font-bold leading-7 tracking-[-0.02em]'
              >
                Caption
              </Label>

              {/* Textarea */}
              <Textarea
                id='caption'
                placeholder="What's on your mind?"
                className={`w-full px-4 py-2 bg-[#0A0D12] text-[#FDFDFD] placeholder-[#535862] text-sm md:text-base leading-7 md:leading-[30px] tracking-[-0.02em] rounded-xl resize-none focus:border-purple-500 focus:ring-purple-500 ${
                  uploadedFile ? 'h-[184px]' : 'h-[101px]'
                } ${
                  errors.caption
                    ? 'border border-red-500'
                    : 'border border-[#181D27]'
                }`}
                {...register('caption')}
              />

              {errors.caption && (
                <p className='text-red-500 text-sm'>{errors.caption.message}</p>
              )}
            </div>

            {/* Submit Button */}
            <Button
              type='submit'
              className='w-full h-12 bg-[#6936F2] text-[#FDFDFD] text-base font-bold leading-[30px] tracking-[-0.02em] rounded-full hover:opacity-90 transition-opacity'
              disabled={createPostMutation.isPending}
            >
              {createPostMutation.isPending ? 'Creating...' : 'Share'}
            </Button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
