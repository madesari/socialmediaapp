'use client';

import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';

interface BottomNavItemProps {
  href: string;
  icon: 'home' | 'post' | 'profile';
  label: string;
  isActive?: boolean;
}

export function BottomNavItem({
  href,
  icon,
  label,
  isActive = false,
}: BottomNavItemProps) {
  const getIconSrc = () => {
    switch (icon) {
      case 'home':
        return '/icons/home-icon.svg';
      case 'post':
        return '/icons/post-icon.svg';
      case 'profile':
        return '/icons/profile-icon.svg';
      default:
        return '/icons/home-icon.svg';
    }
  };

  const getIconFilter = () => {
    if (icon === 'home') {
      // Home icon: Purple when active, white when inactive
      return isActive ? 'none' : 'brightness(0) saturate(100%) invert(100%)';
    } else if (icon === 'profile') {
      // Profile icon: Purple when active, white when inactive
      return isActive
        ? 'brightness(0) saturate(100%) invert(51%) sepia(73%) saturate(4587%) hue-rotate(245deg) brightness(98%) contrast(93%)'
        : 'brightness(0) saturate(100%) invert(100%)';
    }
    return 'none';
  };

  const getTextColor = () => {
    if (icon === 'home') {
      // Home text: Bold purple when active, normal white when inactive
      return isActive
        ? 'text-[#7F51F9] font-bold'
        : 'text-[#FDFDFD] font-normal';
    } else if (icon === 'profile') {
      // Profile text: Normal purple when active, normal white when inactive
      return isActive
        ? 'text-[#7F51F9] font-normal'
        : 'text-[#FDFDFD] font-normal';
    }
    return 'text-[#FDFDFD] font-normal';
  };

  return (
    <Link
      href={href}
      className='flex flex-col items-center justify-center gap-[2px] md:gap-1 w-[94px] h-[46px] md:h-[58px]'
    >
      {/* Icon Container */}
      <div className='flex items-center justify-center'>
        {icon === 'post' ? (
          <Image
            src='/icons/post-icon.svg'
            alt='Post'
            width={44}
            height={44}
            className='w-11 h-11 md:w-12 md:h-12'
            style={{ filter: 'none' }}
          />
        ) : (
          <Image
            src={getIconSrc()}
            alt={label}
            width={20}
            height={20}
            className='w-5 h-5 md:w-6 md:h-6'
            style={{ filter: getIconFilter() }}
          />
        )}
      </div>

      {/* Label - Hide for post icon */}
      {icon !== 'post' && (
        <span
          className={cn(
            'text-xs md:text-base leading-4 md:leading-[30px] text-center tracking-[-0.02em] w-[94px]',
            getTextColor()
          )}
        >
          {label}
        </span>
      )}
    </Link>
  );
}
