'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { followApi } from '@/lib/api';
import { toast } from '@/components/ui/use-toast';
import { CheckCircle } from 'lucide-react';
import { followStateMap } from '@/hooks/useGlobalFollowState';

interface FollowButtonProps {
  username: string;
  userId: number;
  isFollowing: boolean;
  variant?: 'default' | 'outline' | 'secondary';
  size?: 'default' | 'sm' | 'lg';
}

export function FollowButton({
  username,
  userId,
  isFollowing: initialIsFollowing,
  variant = 'default',
  size = 'default',
}: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const queryClient = useQueryClient();

  // Get current follow status (prioritize local state for immediate updates)
  const getCurrentFollowStatus = () => {
    const localState = followStateMap.get(userId);
    return localState !== undefined ? localState : initialIsFollowing;
  };

  // Update state when prop changes or when global state changes
  React.useEffect(() => {
    const currentStatus = getCurrentFollowStatus();
    setIsFollowing(currentStatus);
  }, [initialIsFollowing, userId]);

  // Listen for global state changes (when other components update follow status)
  React.useEffect(() => {
    const checkGlobalState = () => {
      const currentStatus = getCurrentFollowStatus();
      setIsFollowing(currentStatus);
    };

    // Check for global state changes periodically
    const interval = setInterval(checkGlobalState, 100);

    return () => clearInterval(interval);
  }, [userId, initialIsFollowing]);

  const followMutation = useMutation({
    mutationFn: (originalState: boolean) => {
      const shouldFollow = !originalState;
      return shouldFollow
        ? followApi.followUser(username)
        : followApi.unfollowUser(username);
    },
    onMutate: async () => {
      const originalState = getCurrentFollowStatus();
      // Update global state for immediate UI feedback across all components
      followStateMap.set(userId, !originalState);
      // Optimistic update for this component
      setIsFollowing(!originalState);
      // Return the original state to mutationFn
      return originalState;
    },
    onSuccess: (data, originalState) => {
      // Invalidate queries to sync with server
      queryClient.invalidateQueries({ queryKey: ['user-profile', username] });
      queryClient.invalidateQueries({ queryKey: ['user-posts', username] });
      queryClient.invalidateQueries({ queryKey: ['my-following'] });
      queryClient.invalidateQueries({ queryKey: ['user-followers', username] });
      queryClient.invalidateQueries({ queryKey: ['user-following', username] });
      queryClient.invalidateQueries({ queryKey: ['me'] });

      // Clear local state after a short delay to let API data take precedence
      setTimeout(() => {
        followStateMap.delete(userId);
      }, 2000);

      toast({
        title: !originalState ? 'Following' : 'Unfollowed',
        description: !originalState
          ? `You are now following @${username}`
          : `You unfollowed @${username}`,
      });
    },
    onError: (error: any, originalState) => {
      // Revert optimistic update on error
      followStateMap.set(userId, originalState);
      setIsFollowing(originalState);
      toast({
        title: 'Error',
        description:
          error.response?.data?.message || 'Failed to update follow status',
        variant: 'destructive',
      });
    },
  });

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    followMutation.mutate(getCurrentFollowStatus());
  };

  return (
    <Button
      variant={isFollowing ? 'outline' : variant}
      size={size}
      onClick={handleClick}
      disabled={followMutation.isPending}
      className={`h-12 text-[#FDFDFD] text-base font-bold leading-[30px] tracking-[-0.02em] rounded-full ${
        isFollowing
          ? 'w-[135px] bg-transparent border border-[#181D27] hover:bg-[#181D27] hover:text-[#FDFDFD] px-4 gap-2'
          : 'w-[99px] bg-[#6936F2] hover:bg-[#5a2dd1] px-6'
      }`}
      style={{
        backgroundColor: isFollowing ? 'transparent' : '#6936F2',
        borderColor: isFollowing ? '#181D27' : 'transparent',
        color: '#FDFDFD',
      }}
    >
      {isFollowing ? (
        <>
          <CheckCircle className='w-5 h-5' strokeWidth={1.5} />
          <span>Following</span>
        </>
      ) : (
        'Follow'
      )}
    </Button>
  );
}
