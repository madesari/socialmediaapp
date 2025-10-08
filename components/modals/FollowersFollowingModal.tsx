'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, Loader2 } from 'lucide-react';
import { followApi } from '@/lib/api';
import { UserChip } from '@/components/users/UserChip';
import type { UserType } from '@/types';

interface FollowersFollowingModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'followers' | 'following';
  username?: string; // If provided, shows for that user. If not, shows for current user
  title?: string; // Custom title override
}

export function FollowersFollowingModal({
  isOpen,
  onClose,
  type,
  username,
  title,
}: FollowersFollowingModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Determine the query key and function based on type and username
  const queryKey = username ? [type, username] : [`my-${type}`];

  const queryFn = username
    ? type === 'followers'
      ? followApi.getFollowers
      : followApi.getFollowing
    : type === 'followers'
    ? followApi.getMyFollowers
    : followApi.getMyFollowing;

  const { data, isLoading, error } = useQuery({
    queryKey,
    queryFn: () => queryFn(username || ''),
    enabled: isOpen,
  });

  // Extract users from API response
  const users = Array.isArray(data)
    ? data
    : (data as any)?.data?.users || (data as any)?.users || [];

  // Generate title
  const modalTitle =
    title ||
    (username
      ? `${username}'s ${type === 'followers' ? 'Followers' : 'Following'}`
      : type === 'followers'
      ? 'Followers'
      : 'Following');

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!mounted || !isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-end justify-center md:items-center md:justify-center'>
      {/* Backdrop */}
      <div
        className='absolute inset-0 bg-black/50 backdrop-blur-sm'
        onClick={onClose}
      />

      {/* Modal - Desktop: centered, Mobile: 3/4 screen from bottom */}
      <div className='relative flex flex-col w-full h-3/4 md:w-full md:max-w-md md:mx-4 md:h-auto md:max-h-[80vh] bg-[#0A0D12] border border-[#181D27] rounded-t-2xl md:rounded-2xl shadow-2xl animate-in slide-in-from-bottom-full md:slide-in-from-bottom-0 duration-300 ease-out'>
        {/* Close Button - Positioned relative to modal */}
        <button
          onClick={onClose}
          className='absolute -top-12 right-4 md:-right-2 z-10 w-8 h-8 flex items-center justify-center hover:bg-[#181D27] rounded-full transition-colors'
        >
          <X className='w-7 h-7 text-[#FDFDFD]' strokeWidth={2} />
        </button>
        {/* Header */}
        <div className='flex items-center justify-center p-6 border-b border-[#181D27]'>
          <h2 className='text-xl font-semibold text-[#FDFDFD]'>{modalTitle}</h2>
        </div>

        {/* Content */}
        <div className='flex-1 overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-[#181D27] hover:scrollbar-thumb-[#2A2F3A] scrollbar-thumb-rounded-full'>
          {isLoading ? (
            <div className='flex justify-center items-center py-12'>
              <Loader2 className='w-6 h-6 animate-spin text-[#A4A7AE]' />
            </div>
          ) : error ? (
            <div className='flex flex-col items-center justify-center py-12 px-6'>
              <p className='text-[#A4A7AE] text-center'>
                Failed to load {type}
              </p>
            </div>
          ) : users.length === 0 ? (
            <div className='flex flex-col items-center justify-center py-12 px-6'>
              <p className='text-[#A4A7AE] text-center'>
                {type === 'followers'
                  ? 'No followers yet'
                  : 'Not following anyone yet'}
              </p>
            </div>
          ) : (
            <div className='p-2'>
              {users.map((user: UserType) => (
                <div key={user.id} className='mb-2 last:mb-0'>
                  <UserChip
                    user={user}
                    showBio={true}
                    className='hover:bg-[#181D27] p-3 rounded-lg transition-colors'
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
