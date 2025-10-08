'use client';

export const dynamic = 'force-dynamic';

import { useInfiniteQuery } from '@tanstack/react-query';
import { postsApi } from '@/lib/api';
import { PostCard } from '@/components/posts/PostCard';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, Suspense } from 'react';

function FeedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const scrollToPostId = searchParams.get('scrollTo');

  // Redirect to login if not authenticated (but wait for auth initialization)
  useEffect(() => {
    // Check if we have a token in localStorage first
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      const hasToken = !!(token && token !== 'undefined' && token !== 'null');

      // Only redirect if we're sure there's no token AND Redux says not authenticated
      if (!hasToken && !isAuthenticated) {
        router.push('/login');
      }
    }
  }, [isAuthenticated, router]);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
  } = useInfiniteQuery({
    queryKey: ['feed'],
    queryFn: ({ pageParam = 1 }) => postsApi.getFeed(pageParam),
    getNextPageParam: (lastPage) => {
      if (
        lastPage.pagination &&
        lastPage.pagination.page < lastPage.pagination.totalPages
      ) {
        return lastPage.pagination.page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
    enabled: isAuthenticated, // Only run query when authenticated
  });

  const posts = data?.pages.flatMap((page) => page.items || []) || [];

  // Scroll to specific post when returning from post detail page
  useEffect(() => {
    if (scrollToPostId && posts.length > 0) {
      const scrollToPost = () => {
        const postElement = document.getElementById(`post-${scrollToPostId}`);

        if (postElement) {
          // Calculate target position
          const targetScrollPosition = postElement.offsetTop - 100;

          // Store the target position in localStorage as backup
          localStorage.setItem(
            'feedScrollPosition',
            targetScrollPosition.toString()
          );
          localStorage.setItem('feedScrollTimestamp', Date.now().toString());

          // Force scroll immediately without smooth behavior first
          window.scrollTo(0, targetScrollPosition);

          // Then do smooth scroll
          setTimeout(() => {
            window.scrollTo({
              top: targetScrollPosition,
              behavior: 'smooth',
            });
          }, 50);

          // Clean up URL immediately
          const url = new URL(window.location.href);
          url.searchParams.delete('scrollTo');
          window.history.replaceState({}, '', url.toString());

          return true;
        } else {
          return false;
        }
      };

      // Try scrolling with a delay
      const timer = setTimeout(() => {
        scrollToPost();
      }, 500);

      return () => {
        clearTimeout(timer);
      };
    }
  }, [scrollToPostId, posts.length]);

  // Additional effect to handle any scroll position restoration from localStorage
  useEffect(() => {
    const savedPosition = localStorage.getItem('feedScrollPosition');
    const savedTimestamp = localStorage.getItem('feedScrollTimestamp');

    if (savedPosition && savedTimestamp) {
      const timeDiff = Date.now() - parseInt(savedTimestamp);
      // Only restore if it's within the last 10 seconds
      if (timeDiff < 10000) {
        const position = parseInt(savedPosition);

        // Restore position after a short delay
        setTimeout(() => {
          window.scrollTo(0, position);
          // Clear the saved position
          localStorage.removeItem('feedScrollPosition');
          localStorage.removeItem('feedScrollTimestamp');
        }, 100);
      }
    }
  }, [posts.length]);

  if (isLoading) {
    return (
      <AppLayout>
        <div className='w-full bg-black min-h-screen'>
          <div className='w-full md:w-[600px] mx-auto pt-20 md:pt-[120px] px-4 md:px-0 flex flex-col gap-4 md:gap-6'>
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className='w-full h-[700px] md:h-[858px] bg-[#0A0D12] rounded-lg animate-pulse'
              />
            ))}
          </div>
        </div>
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout>
        <div className='w-full bg-black min-h-screen'>
          <div className='w-full md:w-[600px] mx-auto pt-20 md:pt-[120px] px-4 md:px-0'>
            <div className='text-center py-12'>
              <p className='text-red-500 mb-4 text-base font-semibold'>
                Failed to load feed
              </p>
              <Button
                onClick={() => window.location.reload()}
                className='bg-[#6936F2] text-white rounded-full hover:opacity-90 h-10 md:h-12 px-6 md:px-8'
              >
                Retry
              </Button>
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className='w-full bg-black min-h-screen'>
        {/* Feed Container - Responsive: Full width on mobile, 600px on desktop */}
        <div className='w-full md:w-[600px] mx-auto pt-20 md:pt-[120px] px-4 md:px-0 flex flex-col gap-6'>
          {posts.length === 0 ? (
            <div className='text-center py-12'>
              <p className='text-[#A4A7AE] mb-4 text-sm md:text-base'>
                No posts yet
              </p>
              <p className='text-xs md:text-sm text-[#717680]'>
                Follow users to see their posts in your feed
              </p>
            </div>
          ) : (
            <>
              {posts.map((post, index) => {
                if (!post) return null;
                return (
                  <div key={post.id} id={`post-${post.id}`}>
                    <PostCard post={post} priority={index === 0} />
                    {/* Divider Line - except after last post */}
                    {index < posts.length - 1 && (
                      <div className='w-full h-px bg-[#181D27] mt-6' />
                    )}
                  </div>
                );
              })}

              {hasNextPage && (
                <div className='flex justify-center py-4 md:py-6'>
                  <Button
                    onClick={() => fetchNextPage()}
                    disabled={isFetchingNextPage}
                    className='bg-[#6936F2] text-white text-sm md:text-base font-bold rounded-full hover:opacity-90 h-10 md:h-12 px-6 md:px-8'
                  >
                    {isFetchingNextPage ? (
                      <>
                        <Loader2 className='mr-2 h-4 md:h-5 w-4 md:w-5 animate-spin' />
                        Loading...
                      </>
                    ) : (
                      'Load More'
                    )}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

export default function FeedPage() {
  return (
    <Suspense
      fallback={
        <AppLayout>
          <div className='w-full bg-black min-h-screen'>
            <div className='w-full md:w-[600px] mx-auto pt-20 md:pt-[120px] px-4 md:px-0 flex flex-col gap-4 md:gap-6'>
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className='w-full h-[700px] md:h-[858px] bg-[#0A0D12] rounded-lg animate-pulse'
                />
              ))}
            </div>
          </div>
        </AppLayout>
      }
    >
      <FeedContent />
    </Suspense>
  );
}
