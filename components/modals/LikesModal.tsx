'use client';

import React, { useState } from 'react';
import { X, CheckCircle } from 'lucide-react';
import { UserAvatar } from '@/components/users/UserAvatar';
import { Button } from '@/components/ui/button';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { followApi } from '@/lib/api';
import { toast } from '@/components/ui/use-toast';
import type { UserType } from '@/types';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import Link from 'next/link';
import {
  followStateMap,
  useGlobalFollowState,
} from '@/hooks/useGlobalFollowState';

dayjs.extend(relativeTime);

interface LikesModalProps {
  isOpen: boolean;
  onClose: () => void;
  postId: number;
  likes: UserType[];
}

export function LikesModal({
  isOpen,
  onClose,
  postId,
  likes,
}: LikesModalProps) {
  const queryClient = useQueryClient();

  // Ensure likes is always an array and filter out invalid users
  const likesArray = Array.isArray(likes)
    ? likes.filter(
        (user: UserType) =>
          user &&
          user.id &&
          user.id !== 0 &&
          user.username &&
          user.username !== 'unknown'
      )
    : [];

  // Helper function to get follow status from API response
  const getFollowStatus = (user: UserType) => {
    // Check if we have local state updates first (for immediate UI feedback)
    const localFollowState = followStateMap.get(user.id);

    // Use the new API fields if available, but prioritize local state for immediate updates
    if (user.isMe !== undefined) {
      return {
        isMe: user.isMe,
        isFollowing:
          localFollowState !== undefined
            ? localFollowState
            : user.isFollowedByMe || false,
        followsMe: user.followsMe || false,
      };
    }

    // Fallback to old logic for backward compatibility
    return {
      isMe: false, // This should be determined by comparing with current user
      isFollowing: localFollowState || false,
      followsMe: false, // This would need separate API call
    };
  };

  const followMutation = useMutation({
    mutationFn: async (userId: number) => {
      const user = likesArray.find((u) => u.id === userId);
      if (!user) throw new Error('User not found');
      return await followApi.followUser(user.username);
    },
    onSuccess: (data, userId) => {
      // Update global follow state for immediate UI feedback
      followStateMap.set(userId, true);

      // Invalidate and refetch the likes data to get updated follow status from API
      queryClient.invalidateQueries({ queryKey: ['post-likes', postId] });

      // Invalidate profile-related queries to update follow status on profile pages
      const user = likesArray.find((u) => u.id === userId);
      if (user) {
        queryClient.invalidateQueries({
          queryKey: ['user-profile', user.username],
        });
        queryClient.invalidateQueries({
          queryKey: ['user-posts', user.username],
        });
        queryClient.invalidateQueries({ queryKey: ['my-following'] });
        queryClient.invalidateQueries({
          queryKey: ['user-followers', user.username],
        });
        queryClient.invalidateQueries({
          queryKey: ['user-following', user.username],
        });
      }

      // Clear local state after a short delay to let API data take precedence
      setTimeout(() => {
        followStateMap.delete(userId);
      }, 2000);

      toast({
        title: 'Following',
        description: `You are now following @${user?.username}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to follow user',
        variant: 'destructive',
      });
    },
  });

  const unfollowMutation = useMutation({
    mutationFn: async (userId: number) => {
      const user = likesArray.find((u) => u.id === userId);
      if (!user) throw new Error('User not found');
      return await followApi.unfollowUser(user.username);
    },
    onSuccess: (data, userId) => {
      // Update global follow state for immediate UI feedback
      followStateMap.set(userId, false);

      // Invalidate and refetch the likes data to get updated follow status from API
      queryClient.invalidateQueries({ queryKey: ['post-likes', postId] });

      // Invalidate profile-related queries to update follow status on profile pages
      const user = likesArray.find((u) => u.id === userId);
      if (user) {
        queryClient.invalidateQueries({
          queryKey: ['user-profile', user.username],
        });
        queryClient.invalidateQueries({
          queryKey: ['user-posts', user.username],
        });
        queryClient.invalidateQueries({ queryKey: ['my-following'] });
        queryClient.invalidateQueries({
          queryKey: ['user-followers', user.username],
        });
        queryClient.invalidateQueries({
          queryKey: ['user-following', user.username],
        });
      }

      // Clear local state after a short delay to let API data take precedence
      setTimeout(() => {
        followStateMap.delete(userId);
      }, 2000);

      toast({
        title: 'Unfollowed',
        description: `You unfollowed @${user?.username}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to unfollow user',
        variant: 'destructive',
      });
    },
  });

  const handleFollow = (userId: number) => {
    followMutation.mutate(userId);
  };

  const handleUnfollow = (userId: number) => {
    unfollowMutation.mutate(userId);
  };

  const isFollowing = (userId: number) => {
    const user = likesArray.find((u) => u.id === userId);
    if (!user) return false;

    // Check if we have local state updates first (for immediate UI feedback)
    const localFollowState = followStateMap.get(userId);

    // Use the new API fields if available, but prioritize local state for immediate updates
    if (user.isMe !== undefined) {
      return localFollowState !== undefined
        ? localFollowState
        : user.isFollowedByMe || false;
    }

    // Fallback to old logic for backward compatibility
    return localFollowState !== undefined ? localFollowState : false;
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-end justify-center md:items-center md:justify-center'>
      {/* Backdrop */}
      <div className='absolute inset-0 bg-black/50' onClick={onClose} />

      {/* Mobile Close Button - Outside Modal */}
      <button
        onClick={onClose}
        className='absolute bottom-[75vh] right-4 z-10 w-8 h-8 flex items-center justify-center hover:bg-[#181D27] rounded-full transition-colors md:hidden'
      >
        <X className='w-7 h-7 text-[#FDFDFD]' />
      </button>

      {/* Desktop Close Button - Outside Modal */}
      <button
        onClick={onClose}
        className='hidden md:flex absolute top-[calc(50vh-285px-40px)] right-[calc(50vw-274px)] z-10 w-8 h-8 items-center justify-center hover:bg-[#181D27] rounded-full transition-colors'
      >
        <X className='w-7 h-7 text-[#FDFDFD]' />
      </button>

      {/* Modal - Desktop: centered, Mobile: 3/4 screen from bottom */}
      <div className='relative flex flex-col w-full h-3/4 md:w-[548px] md:h-[570px] md:max-h-[90vh] bg-[#0A0D12] border border-[#181D27] rounded-t-2xl md:rounded-2xl animate-in slide-in-from-bottom-full md:slide-in-from-bottom-0 duration-300 ease-out'>
        {/* Header */}
        <div className='flex items-center justify-center px-5 py-4 border-b border-[#181D27]'>
          <h2 className='text-[#FDFDFD] text-xl font-bold leading-[34px] tracking-[-0.02em]'>
            Likes
          </h2>
        </div>

        {/* Likes List */}
        <div className='flex-1 overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-[#181D27] hover:scrollbar-thumb-[#2A2F3A] scrollbar-thumb-rounded-full'>
          {likesArray.length === 0 ? (
            <div className='flex items-center justify-center h-full'>
              <p className='text-[#A4A7AE] text-sm font-normal'>No likes yet</p>
            </div>
          ) : (
            <div className='p-5 space-y-5'>
              {likesArray.map((user) => (
                <div
                  key={user.id}
                  className='flex flex-row justify-between items-center p-0 gap-4 w-full h-14 flex-none self-stretch'
                >
                  {/* User Info - Clickable to navigate to profile */}
                  <Link
                    href={`/profile/${user.username}`}
                    className='flex flex-row items-center p-0 gap-3 flex-1 min-w-0 hover:opacity-80 transition-opacity'
                    onClick={() => onClose()} // Close modal when navigating
                  >
                    {/* Avatar */}
                    <div className='w-10 h-10 flex-none flex items-center justify-center'>
                      <UserAvatar user={user} size='lg' />
                    </div>

                    {/* User Details */}
                    <div className='flex flex-col justify-center items-start p-0 flex-1 min-w-0 pl-6'>
                      {/* Name */}
                      <div className='w-full h-7 flex-none self-stretch'>
                        <p className='text-[#FDFDFD] text-sm font-bold leading-7 tracking-[-0.01em] truncate'>
                          {user.name || user.username}
                        </p>
                      </div>
                      {/* Username */}
                      <div className='w-full h-7 flex-none self-stretch'>
                        <p className='text-[#A4A7AE] text-sm font-normal leading-7 tracking-[-0.02em] truncate'>
                          @{user.username}
                        </p>
                      </div>
                    </div>
                  </Link>

                  {/* Follow Button - Hide for current user */}
                  {!user.isMe && (
                    <div
                      className='flex-none'
                      onClick={(e) => e.stopPropagation()} // Prevent navigation when clicking follow button
                    >
                      {isFollowing(user.id) ? (
                        <Button
                          onClick={() => handleUnfollow(user.id)}
                          disabled={unfollowMutation.isPending}
                          className='flex flex-row justify-center items-center px-3 py-2 gap-1 w-[100px] h-8 border border-[#181D27] rounded-full bg-transparent hover:bg-[#181D27] transition-colors'
                        >
                          <CheckCircle className='w-4 h-4 text-[#FDFDFD]' />
                          <span className='text-[#FDFDFD] text-xs font-bold leading-7 tracking-[-0.01em]'>
                            Following
                          </span>
                        </Button>
                      ) : (
                        <Button
                          onClick={() => handleFollow(user.id)}
                          disabled={followMutation.isPending}
                          className='flex flex-row justify-center items-center px-4 py-2 gap-1 w-[80px] h-8 bg-[#6936F2] rounded-full hover:opacity-90 transition-opacity'
                        >
                          <span className='text-[#FDFDFD] text-xs font-bold leading-7 tracking-[-0.01em]'>
                            Follow
                          </span>
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
