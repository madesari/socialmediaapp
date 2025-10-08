'use client';

import { UserAvatar } from '@/components/users/UserAvatar';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import Link from 'next/link';
import type { CommentType } from '@/types';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { commentsApi } from '@/lib/api';
import { toast } from '@/components/ui/use-toast';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

dayjs.extend(relativeTime);

interface CommentItemProps {
  comment: CommentType;
}

export function CommentItem({ comment }: CommentItemProps) {
  const currentUser = useSelector((state: RootState) => state.auth.user);
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: () => commentsApi.deleteComment(comment.id.toString()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', comment.postId] });
      queryClient.invalidateQueries({ queryKey: ['post', comment.postId] });
      toast({
        title: 'Comment deleted',
        description: 'Your comment has been removed',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description:
          error.response?.data?.message || 'Failed to delete comment',
        variant: 'destructive',
      });
    },
  });

  const isOwner = currentUser?.id === comment.author.id;

  return (
    <div className='flex gap-3 group'>
      <Link href={`/profile/${comment.author.username}`}>
        <UserAvatar user={comment.author} size='sm' />
      </Link>
      <div className='flex-1 min-w-0'>
        <div className='flex items-start justify-between gap-2'>
          <div>
            <Link
              href={`/profile/${comment.author.username}`}
              className='font-semibold text-sm hover:underline'
            >
              {comment.author.username}
            </Link>
            <p className='text-sm mt-1'>{comment.text}</p>
            <p className='text-xs text-muted-foreground mt-1'>
              {dayjs(comment.createdAt).fromNow()}
            </p>
          </div>
          {isOwner && (
            <Button
              variant='ghost'
              size='icon'
              className='opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8'
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
            >
              <Trash2 className='h-4 w-4 text-destructive' />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
