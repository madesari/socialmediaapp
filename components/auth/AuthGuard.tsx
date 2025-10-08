'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Don't redirect if we're on public pages (home, login, register)
    if (pathname === '/' || pathname === '/login' || pathname === '/register') {
      setIsInitialized(true);
      return;
    }

    // Wait for auth initialization
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token && token !== 'undefined' && token !== 'null') {
        // Token exists, wait for Redux state to be updated
        setIsInitialized(true);
      } else {
        // No token, redirect to login for protected pages
        router.push('/login');
        setIsInitialized(true);
      }
    }
  }, [router, pathname]);

  // Don't render children until auth is initialized
  if (!isInitialized) {
    return null;
  }

  return <>{children}</>;
}
