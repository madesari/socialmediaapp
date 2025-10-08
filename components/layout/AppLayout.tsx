'use client';

import { AuthGuard } from '@/components/auth/AuthGuard';
import { AuthInitializer } from '@/components/auth/AuthInitializer';
import { Navbar } from './Navbar';
import { BottomNavigation } from '@/components/navigation/BottomNavigation';

interface AppLayoutProps {
  children: React.ReactNode;
  showBottomNavigation?: boolean;
}

export function AppLayout({
  children,
  showBottomNavigation = true,
}: AppLayoutProps) {
  return (
    <AuthGuard>
      <AuthInitializer />
      <div className='min-h-screen bg-black'>
        <Navbar />
        <main
          className={`w-full px-0 pt-0 ${
            showBottomNavigation ? 'pb-28' : 'pb-0'
          }`}
        >
          {children}
        </main>
        {showBottomNavigation && <BottomNavigation />}
      </div>
    </AuthGuard>
  );
}
