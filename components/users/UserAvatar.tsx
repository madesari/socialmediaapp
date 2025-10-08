'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getAvatarUrl } from '@/lib/images';
import type { UserType } from '@/types';

interface UserAvatarProps {
  user: Pick<UserType, 'avatarUrl' | 'name' | 'username'>;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-24 w-24 text-2xl',
};

export function UserAvatar({ user, size = 'md', className }: UserAvatarProps) {
  // Add defensive checks for undefined user data
  if (!user) {
    return (
      <Avatar className={`${sizeClasses[size]} ${className || ''}`}>
        <AvatarFallback>??</AvatarFallback>
      </Avatar>
    );
  }

  const initials =
    user.name
      ?.split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) ||
    (user.username ? user.username.slice(0, 2).toUpperCase() : '??');

  return (
    <Avatar className={`${sizeClasses[size]} ${className || ''}`}>
      <AvatarImage
        src={getAvatarUrl(user.avatarUrl)}
        alt={user.name || user.username}
      />
      <AvatarFallback>{initials}</AvatarFallback>
    </Avatar>
  );
}
