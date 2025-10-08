'use client';

import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { usePathname } from 'next/navigation';
import { setCredentials } from '@/store/authSlice';
import { usersApi } from '@/lib/api';

export function AuthInitializer() {
  const dispatch = useDispatch();
  const pathname = usePathname();

  // Don't run on auth pages
  const isAuthPage = pathname === '/login' || pathname === '/register';

  // Fetch user data if token exists
  const { data: meData, error: meError } = useQuery({
    queryKey: ['me'],
    queryFn: usersApi.getMe,
    enabled: () => {
      if (isAuthPage) return false;
      if (typeof window === 'undefined') return false;
      const token = localStorage.getItem('token');
      return !!(token && token !== 'undefined' && token !== 'null');
    },
    retry: false,
  });

  useEffect(() => {
    if (isAuthPage) return;
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token && token !== 'undefined' && token !== 'null') {
        // Set token in Redux store immediately
        dispatch(setCredentials({ user: null, token }));
      }
    }
  }, [isAuthPage, dispatch]);

  useEffect(() => {
    if (isAuthPage) return;
    if (meData && typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token && token !== 'undefined' && token !== 'null') {
        // Extract profile from the API response
        const userProfile = meData.profile || meData;
        // Update Redux store with user data when fetched
        dispatch(setCredentials({ user: userProfile, token }));
      }
    }
  }, [isAuthPage, meData, dispatch]);

  // Handle invalid token errors
  useEffect(() => {
    if (isAuthPage) return;
    if (meError && typeof window !== 'undefined') {
      // If we get an error (like 401), the token is invalid
      // Clear it from localStorage and Redux
      localStorage.removeItem('token');
      dispatch(setCredentials({ user: null, token: '' }));
    }
  }, [isAuthPage, meError, dispatch]);

  return null; // This component doesn't render anything
}
