'use client';

import Link from 'next/link';
import { UserAvatar } from './UserAvatar';
import type { UserType } from '@/types';

interface UserChipProps {
  user: UserType;
  showBio?: boolean;
  className?: string;
}

export function UserChip({ user, showBio = false, className }: UserChipProps) {
  return (
    <Link
      href={`/profile/${user.username}`}
      className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${
        className || 'hover:bg-[#181D27]'
      }`}
    >
      <UserAvatar user={user} size='md' />
      <div className='flex-1 min-w-0'>
        <p className='font-semibold text-sm text-[#FDFDFD] truncate'>
          {user.name}
        </p>
        <p className='text-xs text-[#A4A7AE] truncate'>@{user.username}</p>
        {showBio && user.bio && (
          <p className='text-xs text-[#A4A7AE] mt-1 line-clamp-2'>{user.bio}</p>
        )}
      </div>
    </Link>
  );
}
