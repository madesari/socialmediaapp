'use client';

import { useState } from 'react';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postsApi } from '@/lib/api';
import { toast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';
import { likeStateMap } from '@/hooks/useGlobalLikeState';

interface LikeButtonProps {
  postId: string;
  isLiked: boolean;
  likesCount: number;
  variant?: 'default' | 'ghost';
  showCount?: boolean;
  onLikesClick?: () => void;
}

export function LikeButton({
  postId,
  isLiked: initialIsLiked,
  likesCount: initialLikesCount,
  variant = 'ghost',
  showCount = true,
  onLikesClick,
}: LikeButtonProps) {
  // Use global like state directly
  const globalState = likeStateMap.get(Number(postId));
  const isLiked = globalState ? globalState.isLiked : initialIsLiked;
  const likesCount = globalState ? globalState.likesCount : initialLikesCount;

  // Update function for global state
  const updateLikeState = (newIsLiked: boolean, newLikesCount: number) => {
    likeStateMap.set(Number(postId), {
      isLiked: newIsLiked,
      likesCount: newLikesCount,
    });
  };
  const queryClient = useQueryClient();

  const likeMutation = useMutation({
    mutationFn: () =>
      isLiked ? postsApi.unlikePost(postId) : postsApi.likePost(postId),
    onMutate: async () => {
      // Capture current state at the time of click
      const currentIsLiked = isLiked;
      const currentLikesCount = likesCount;

      // Calculate new state
      const newIsLiked = !currentIsLiked;
      const newLikesCount = currentIsLiked
        ? currentLikesCount - 1
        : currentLikesCount + 1;

      updateLikeState(newIsLiked, newLikesCount);
    },
    onSuccess: () => {
      // Invalidate queries to sync with server
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['post', postId] });
      queryClient.invalidateQueries({ queryKey: ['user-posts'] });
      queryClient.invalidateQueries({ queryKey: ['user-likes'] });
      queryClient.invalidateQueries({ queryKey: ['post-likes', postId] });

      // Force refetch of feed to update PostCard props
      queryClient.refetchQueries({ queryKey: ['feed'] });
    },
    onError: (error: any) => {
      // Revert optimistic update on error
      updateLikeState(initialIsLiked, initialLikesCount);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to update like',
        variant: 'destructive',
      });
    },
  });

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    likeMutation.mutate();
  };

  return (
    <button
      onClick={handleClick}
      disabled={likeMutation.isPending}
      className='flex flex-row items-center gap-1.5 cursor-pointer hover:opacity-80 transition-opacity'
    >
      <Heart
        className={cn(
          'w-6 h-6 transition-all',
          isLiked ? 'fill-[#B41759] text-[#B41759]' : 'text-[#FDFDFD]'
        )}
        strokeWidth={1.5}
      />
      {showCount && (
        <span
          className='text-[#FDFDFD] text-base font-semibold leading-[30px] tracking-[-0.02em] cursor-pointer hover:opacity-80 transition-opacity'
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onLikesClick?.();
          }}
        >
          {likesCount}
        </span>
      )}
    </button>
  );
}
