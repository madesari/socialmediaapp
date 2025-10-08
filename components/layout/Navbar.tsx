'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { UserAvatar } from '@/components/users/UserAvatar';
import { ProfileDropdown } from './ProfileDropdown';
import { MobileSearchModal } from '@/components/search/MobileSearchModal';
import { DesktopSearchDropdown } from '@/components/search/DesktopSearchDropdown';
import { MobileMenuDropdown } from './MobileMenuDropdown';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { Search, Menu } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { usersApi } from '@/lib/api';

export function Navbar() {
  const { user, isAuthenticated } = useSelector(
    (state: RootState) => state.auth
  );
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isMenuDropdownOpen, setIsMenuDropdownOpen] = useState(false);
  const [desktopSearchQuery, setDesktopSearchQuery] = useState('');
  const [isDesktopDropdownOpen, setIsDesktopDropdownOpen] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Check if we're still loading authentication state
  const { isLoading: isAuthLoading } = useQuery({
    queryKey: ['me'],
    queryFn: usersApi.getMe,
    enabled: () => {
      if (typeof window === 'undefined') return false;
      const token = localStorage.getItem('token');
      return !!(token && token !== 'undefined' && token !== 'null');
    },
    retry: false,
  });

  // Handle client-side mounting and initialization check
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      const token = localStorage.getItem('token');
      const hasToken = !!(token && token !== 'undefined' && token !== 'null');
      setIsInitializing(hasToken && !user);
    }
  }, [mounted, user]);

  return (
    <header className='fixed top-0 left-0 w-full h-16 md:h-20 bg-black border-b border-[#181D27] flex flex-row justify-between items-center px-4 md:px-[120px] gap-4 md:gap-[124px] z-50'>
      {/* Logo Section */}
      <Link
        href='/feed'
        className='flex items-center gap-3 hover:opacity-80 transition-opacity'
      >
        <Image
          src='/logos/main-logo.svg'
          alt='Sociality'
          width={30}
          height={30}
          className='w-[30px] h-[30px]'
        />
        <span className='text-white text-xl md:text-lg font-bold md:font-semibold'>
          Sociality
        </span>
      </Link>

      {/* Desktop Search Bar - Hidden on mobile */}
      <div className='hidden md:flex mx-auto relative'>
        <div className='relative w-[491px] h-12'>
          <Search
            className='absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#717680]'
            strokeWidth={1.25}
          />
          <Input
            type='text'
            placeholder='Search'
            value={desktopSearchQuery}
            onChange={(e) => {
              setDesktopSearchQuery(e.target.value);
              setIsDesktopDropdownOpen(e.target.value.length > 0);
            }}
            onFocus={() => {
              if (desktopSearchQuery.length > 0) {
                setIsDesktopDropdownOpen(true);
              }
            }}
            className='w-full h-full pl-10 pr-4 bg-[#0A0D12] border-[#181D27] text-white placeholder-[#FDFDFD] focus:border-purple-500 focus:ring-purple-500 rounded-full'
          />
        </div>

        {/* Desktop Search Dropdown */}
        <DesktopSearchDropdown
          isOpen={isDesktopDropdownOpen}
          onClose={() => {
            setIsDesktopDropdownOpen(false);
            setDesktopSearchQuery('');
          }}
          searchQuery={desktopSearchQuery}
        />
      </div>

      {/* Right Section */}
      <div className='flex items-center gap-4 md:gap-3'>
        {/* Mobile Search Icon - Only visible on mobile */}
        <button
          className='md:hidden p-2 hover:opacity-80 transition-opacity'
          onClick={() => setIsSearchModalOpen(true)}
        >
          <Search className='h-5 w-5 text-white' strokeWidth={1.25} />
        </button>

        {/* Profile Section */}
        {!mounted ? (
          // Show loading state during SSR/hydration
          <div className='flex items-center gap-2'>
            <div className='w-8 h-8 bg-gray-700 rounded-full animate-pulse'></div>
          </div>
        ) : isInitializing ? (
          // Show loading state while initializing auth
          <div className='flex items-center gap-2'>
            <div className='w-8 h-8 bg-gray-700 rounded-full animate-pulse'></div>
          </div>
        ) : user && isAuthenticated ? (
          <ProfileDropdown user={user} />
        ) : (
          <>
            {/* Mobile Menu Icon - Only visible on mobile when logged out */}
            <button
              className='md:hidden p-2 hover:opacity-80 transition-opacity'
              onClick={() => setIsMenuDropdownOpen(!isMenuDropdownOpen)}
            >
              <Menu className='h-6 w-6 text-white' strokeWidth={1.5} />
            </button>

            {/* Desktop Auth Buttons - Hidden on mobile */}
            <div className='hidden md:flex items-center gap-3'>
              <Link
                href='/login'
                className='flex items-center justify-center w-[130px] h-11 border border-[#181D27] rounded-full text-[#FDFDFD] font-bold text-base leading-[30px] tracking-[-0.02em] hover:opacity-80 transition-opacity'
              >
                Login
              </Link>
              <Link
                href='/register'
                className='flex items-center justify-center w-[130px] h-11 bg-[#6936F2] rounded-full text-[#FDFDFD] font-bold text-base leading-[30px] tracking-[-0.02em] hover:opacity-80 transition-opacity'
              >
                Register
              </Link>
            </div>
          </>
        )}
      </div>

      {/* Mobile Search Modal */}
      <MobileSearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
      />

      {/* Mobile Menu Dropdown */}
      <MobileMenuDropdown
        isOpen={isMenuDropdownOpen}
        onClose={() => setIsMenuDropdownOpen(false)}
      />
    </header>
  );
}
