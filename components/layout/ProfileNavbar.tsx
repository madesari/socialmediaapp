'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { UserAvatar } from '@/components/users/UserAvatar';
import type { UserProfileType } from '@/types';

interface ProfileNavbarProps {
  user: UserProfileType;
}

export function ProfileNavbar({ user }: ProfileNavbarProps) {
  const router = useRouter();

  return (
    <>
      {/* Mobile Profile Navbar - Only visible on mobile */}
      <header className='md:hidden fixed top-0 left-0 w-full h-16 bg-black border-b border-[#181D27] flex flex-row justify-between items-center px-4 z-50'>
        {/* Left Section - Back Arrow + Name */}
        <div className='flex flex-row items-center gap-2 flex-1'>
          {/* Back Arrow */}
          <button
            onClick={() => router.back()}
            className='w-6 h-6 flex items-center justify-center hover:opacity-80 transition-opacity'
          >
            <ArrowLeft className='w-6 h-6 text-[#FDFDFD]' strokeWidth={1.875} />
          </button>

          {/* Name */}
          <div className='text-[#FDFDFD] text-base font-bold leading-[30px] tracking-[-0.02em] flex-1'>
            {user.name || user.username}
          </div>
        </div>

        {/* Right Section - Avatar */}
        <div className='flex flex-row justify-end items-center'>
          <div className='w-10 h-10'>
            <UserAvatar user={user} size='md' className='w-10 h-10' />
          </div>
        </div>
      </header>
    </>
  );
}
