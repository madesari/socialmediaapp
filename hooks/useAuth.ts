import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { authApi, usersApi } from '@/lib/api';
import { setCredentials, logout as logoutAction } from '@/store/authSlice';
import { RootState } from '@/store';
import { useToast } from '@/components/ui/use-toast';
import type { LoginCredentials, RegisterCredentials } from '@/types';

export function useAuth() {
  const dispatch = useDispatch();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user, token, isAuthenticated } = useSelector(
    (state: RootState) => state.auth
  );

  // Initialize auth state from localStorage
  const { data: meData } = useQuery({
    queryKey: ['me'],
    queryFn: usersApi.getMe,
    enabled:
      !!token ||
      (typeof window !== 'undefined' && !!localStorage.getItem('token')),
    retry: false,
  });

  // Update Redux store when user data is fetched
  React.useEffect(() => {
    if (meData) {
      // Extract profile from the API response
      const userProfile = meData.profile || meData;
      dispatch(
        setCredentials({
          user: userProfile,
          token: localStorage.getItem('token') || '',
        })
      );
    }
  }, [meData, dispatch]);

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      localStorage.setItem('token', data.token);
      dispatch(setCredentials({ user: null, token: data.token }));
      router.push('/feed');
      toast({
        title: 'Welcome back!',
        description: `Logged in successfully`,
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Login failed',
        description: error.response?.data?.message || 'Invalid credentials',
        variant: 'destructive',
      });
    },
  });

  // Register mutation
  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      localStorage.setItem('token', data.token);
      dispatch(setCredentials({ user: null, token: data.token }));
      router.push('/feed');
      toast({
        title: 'Account created!',
        description: `Welcome!`,
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Registration failed',
        description:
          error.response?.data?.message || 'Could not create account',
        variant: 'destructive',
      });
    },
  });

  const login = (credentials: LoginCredentials) => {
    loginMutation.mutate(credentials);
  };

  const register = (credentials: RegisterCredentials) => {
    registerMutation.mutate(credentials);
  };

  const logout = () => {
    // Clear token first
    localStorage.removeItem('token');
    // Clear Redux state
    dispatch(logoutAction());
    // Clear all cached queries
    queryClient.clear();
    // Show success message
    toast({
      title: 'Logged out',
      description: 'You have been logged out successfully',
    });
    // Add a small delay to prevent race conditions with API requests
    setTimeout(() => {
      window.location.href = '/';
    }, 100);
  };

  return {
    user,
    isAuthenticated,
    isLoading: loginMutation.isPending || registerMutation.isPending,
    login,
    register,
    logout,
  };
}
