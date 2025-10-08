'use client';

import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { usersApi } from '@/lib/api';
import { UserAvatar } from '@/components/users/UserAvatar';
import Link from 'next/link';
import { Search } from 'lucide-react';
import type { UserType } from '@/types';

interface DesktopSearchDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  searchQuery: string;
}

export function DesktopSearchDropdown({
  isOpen,
  onClose,
  searchQuery,
}: DesktopSearchDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch search results
  const { data: users, isLoading } = useQuery({
    queryKey: ['search-users', searchQuery],
    queryFn: () => usersApi.searchUsers(searchQuery),
    enabled: searchQuery.length > 0 && isOpen,
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen || searchQuery.length === 0) return null;

  return (
    <div
      ref={dropdownRef}
      className='absolute left-1/2 transform -translate-x-1/2 top-[60px] w-[491px] h-auto max-h-[384px] bg-[#0A0D12] border border-[#181D27] rounded-[20px] p-5 flex flex-col gap-4 overflow-y-auto z-50'
      style={{
        boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.4)',
      }}
    >
      {isLoading ? (
        <div className='flex items-center justify-center py-8'>
          <div className='text-[#A4A7AE] text-sm'>Searching...</div>
        </div>
      ) : users && users.length > 0 ? (
        users.slice(0, 5).map((user: UserType) => (
          <Link
            key={user.id}
            href={`/profile/${user.username}`}
            onClick={onClose}
            className='flex flex-row items-center gap-2 hover:opacity-80 transition-opacity'
          >
            {/* User Avatar */}
            <div className='w-12 h-12 flex-shrink-0'>
              <UserAvatar user={user} size='md' />
            </div>

            {/* User Details */}
            <div className='flex flex-col justify-center flex-1 min-w-0'>
              {/* Name */}
              <div className='text-[#FDFDFD] text-sm font-bold leading-7 tracking-[-0.01em] truncate'>
                {user.name || user.username}
              </div>
              {/* Username */}
              <div className='text-[#A4A7AE] text-sm font-normal leading-7 tracking-[-0.02em] truncate'>
                @{user.username}
              </div>
            </div>
          </Link>
        ))
      ) : (
        <div className='flex flex-col items-center justify-center py-8'>
          <div className='text-[#FDFDFD] text-sm font-bold leading-7 tracking-[-0.02em] mb-1'>
            No results found
          </div>
          <div className='text-[#A4A7AE] text-sm font-normal leading-7 tracking-[-0.02em]'>
            Change your keyword
          </div>
        </div>
      )}
    </div>
  );
}
