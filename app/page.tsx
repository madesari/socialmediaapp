'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { HomeLayout } from '@/components/layout/HomeLayout';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PostCardSkeleton } from '@/components/posts/PostCard';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

export default function HomePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Development helper: expose clearAuth function to window for easy debugging
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      process.env.NODE_ENV === 'development'
    ) {
      (window as any).clearAuth = () => {
        localStorage.removeItem('token');
        window.location.reload();
      };
    }
  }, []);

  // Get auth state from Redux
  const { isAuthenticated: reduxIsAuthenticated } = useSelector(
    (state: RootState) => state.auth
  );

  // Show loading state for welcome page posts (no actual fetching since backend requires auth)
  const postsLoading = !isAuthenticated;

  useEffect(() => {
    // Check authentication status
    const token = localStorage.getItem('token');
    const hasToken = !!(token && token !== 'undefined' && token !== 'null');

    if (hasToken) {
      // If we have a token, let the AuthInitializer handle validation
      // and only redirect if Redux state confirms we're authenticated
      if (reduxIsAuthenticated) {
        router.push('/feed');
        return;
      }
      // If we have a token but Redux says we're not authenticated,
      // the token is likely invalid, so we'll stay on welcome page
    }

    setIsAuthenticated(hasToken && reduxIsAuthenticated);
    setIsLoading(false);
  }, [router, reduxIsAuthenticated]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <HomeLayout>
        <div className='flex items-center justify-center min-h-screen'>
          <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-white'></div>
        </div>
      </HomeLayout>
    );
  }

  return (
    <HomeLayout>
      {/* Main Content */}
      <div className='min-h-screen bg-black'>
        {/* Welcome Section */}
        <div className='max-w-[90vw] md:max-w-[600px] lg:max-w-[800px] xl:max-w-[900px] mx-auto px-4 pt-20 md:pt-24 pb-8 md:pb-12'>
          {/* Welcome Card */}
          <div className='bg-[#0A0D12] border border-[#181D27] rounded-2xl p-6 md:p-8 mb-8'>
            <div className='text-center'>
              <h1 className='text-2xl md:text-3xl font-bold text-white mb-4'>
                Welcome to Sociality
              </h1>
              <p className='text-gray-300 mb-6 text-sm md:text-base'>
                Connect with friends, share moments, and discover amazing
                content from people around the world.
              </p>
              <div className='flex flex-col sm:flex-row gap-3 justify-center'>
                <Button
                  asChild
                  variant='outline'
                  className='border-[#181D27] bg-transparent text-[#FDFDFD] font-bold text-sm leading-7 tracking-[-0.01em] hover:opacity-80 transition-opacity hover:bg-transparent hover:border-[#181D27] rounded-full'
                >
                  <Link href='/login'>Log In</Link>
                </Button>
                <Button
                  asChild
                  className='bg-[#6936F2] text-[#FDFDFD] font-bold text-sm leading-7 tracking-[-0.01em] hover:opacity-80 transition-opacity hover:bg-[#6936F2] rounded-full'
                >
                  <Link href='/register'>Register</Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Posts Section */}
          <div className='space-y-4'>
            <h2 className='text-xl font-bold text-white mb-4'>
              What's happening
            </h2>

            {/* Show loading skeletons when not authenticated */}
            {postsLoading && (
              <div className='space-y-4'>
                {Array.from({ length: 3 }).map((_, index) => (
                  <PostCardSkeleton key={index} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </HomeLayout>
  );
}
