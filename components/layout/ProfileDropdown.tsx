'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { UserAvatar } from '@/components/users/UserAvatar';
import { Button } from '@/components/ui/button';
import { LogOut, User, Settings } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import type { UserType } from '@/types';

interface ProfileDropdownProps {
  user: UserType;
}

export function ProfileDropdown({ user }: ProfileDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { logout } = useAuth();

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setIsOpen(false);
  };

  return (
    <div className='relative' ref={dropdownRef}>
      {/* Profile Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className='flex items-center gap-3 hover:opacity-80 transition-opacity focus:outline-none'
      >
        <UserAvatar user={user} size='md' />
        <span className='text-white text-sm font-medium hidden sm:block'>
          {user.name || user.username}
        </span>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className='absolute right-0 top-full mt-2 w-56 bg-[#0A0D12] border border-[#181D27] rounded-xl shadow-lg py-2 z-50 animate-in slide-in-from-top-2 duration-200'>
          {/* Profile Link */}
          <Link
            href='/me'
            className='flex items-center gap-3 px-4 py-3 text-sm text-[#FDFDFD] hover:bg-[#181D27] transition-colors'
            onClick={() => setIsOpen(false)}
          >
            <User className='h-4 w-4 text-[#A4A7AE]' />
            <span className='font-medium'>View Profile</span>
          </Link>

          {/* Settings Link */}
          <Link
            href='/settings'
            className='flex items-center gap-3 px-4 py-3 text-sm text-[#FDFDFD] hover:bg-[#181D27] transition-colors'
            onClick={() => setIsOpen(false)}
          >
            <Settings className='h-4 w-4 text-[#A4A7AE]' />
            <span className='font-medium'>Settings</span>
          </Link>

          {/* Divider */}
          <div className='border-t border-[#181D27] my-2' />

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className='flex items-center gap-3 px-4 py-3 text-sm text-[#FF6B6B] hover:bg-[#181D27] transition-colors w-full text-left'
          >
            <LogOut className='h-4 w-4' />
            <span className='font-medium'>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
}
