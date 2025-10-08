'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useDispatch, useSelector } from 'react-redux';
import { setCreatePostOpen } from '@/store/uiSlice';
import { RootState } from '@/store';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postsApi } from '@/lib/api';
import { toast } from '@/components/ui/use-toast';

const postSchema = z.object({
  caption: z.string().min(1, 'Caption is required'),
  imageUrl: z.string().url('Valid image URL is required'),
});

type PostFormData = z.infer<typeof postSchema>;

export function CreatePostDialog() {
  const open = useSelector((state: RootState) => state.ui.createPostOpen);
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<PostFormData>({
    resolver: zodResolver(postSchema),
  });

  const createPostMutation = useMutation({
    mutationFn: postsApi.createPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['user-posts'] });
      toast({
        title: 'Post created',
        description: 'Your post has been shared',
      });
      reset();
      dispatch(setCreatePostOpen(false));
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to create post',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: PostFormData) => {
    const formData = new FormData();
    formData.append('caption', data.caption);
    if (data.imageUrl) {
      formData.append('imageUrl', data.imageUrl);
    }
    createPostMutation.mutate(formData);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => dispatch(setCreatePostOpen(open))}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Post</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='imageUrl'>Image URL</Label>
            <Input
              id='imageUrl'
              placeholder='https://example.com/image.jpg'
              {...register('imageUrl')}
            />
            {errors.imageUrl && (
              <p className='text-sm text-destructive'>
                {errors.imageUrl.message}
              </p>
            )}
          </div>

          <div className='space-y-2'>
            <Label htmlFor='caption'>Caption</Label>
            <Textarea
              id='caption'
              placeholder='Write a caption...'
              className='min-h-[100px]'
              {...register('caption')}
            />
            {errors.caption && (
              <p className='text-sm text-destructive'>
                {errors.caption.message}
              </p>
            )}
          </div>

          <div className='flex justify-end gap-2'>
            <Button
              type='button'
              variant='outline'
              onClick={() => dispatch(setCreatePostOpen(false))}
            >
              Cancel
            </Button>
            <Button type='submit' disabled={createPostMutation.isPending}>
              {createPostMutation.isPending ? 'Posting...' : 'Post'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
