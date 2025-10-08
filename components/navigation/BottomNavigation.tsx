'use client';

import { usePathname } from 'next/navigation';
import { BottomNavItem } from './BottomNavItem';

export function BottomNavigation() {
  const pathname = usePathname();

  const navItems = [
    {
      href: '/feed',
      icon: 'home' as const,
      label: 'Home',
    },
    {
      href: '/create-post',
      icon: 'post' as const,
      label: 'Post',
    },
    {
      href: '/me',
      icon: 'profile' as const,
      label: 'Profile',
    },
  ];

  return (
    <nav
      className='fixed bottom-4 left-1/2 transform -translate-x-1/2 w-[345px] md:w-[360px] h-16 md:h-20 bg-[#0A0D12] border border-[#181D27] rounded-full flex flex-row justify-center items-center p-0 gap-[45px] md:gap-[25px] z-50'
      style={{ backdropFilter: 'blur(50px)' }}
    >
      {navItems.map((item) => (
        <BottomNavItem
          key={item.href}
          href={item.href}
          icon={item.icon}
          label={item.label}
          isActive={
            pathname === item.href ||
            (item.href === '/feed' && pathname === '/')
          }
        />
      ))}
    </nav>
  );
}
