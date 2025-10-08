'use client';

export const dynamic = 'force-dynamic';

import { useInfiniteQuery } from '@tanstack/react-query';
import { savesApi } from '@/lib/api';
import { AppLayout } from '@/components/layout/AppLayout';
import { PostCard } from '@/components/posts/PostCard';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function MySavedPostsPage() {
  const router = useRouter();

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useInfiniteQuery({
      queryKey: ['saved-posts'],
      queryFn: ({ pageParam = 1 }) => savesApi.getMySavedPosts(pageParam),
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
    });

  const posts = data?.pages.flatMap((page) => page.items) || [];

  return (
    <AppLayout>
      <div className='max-w-2xl mx-auto px-4'>
        <div className='bg-white rounded-lg border p-6 mb-6'>
          <div className='flex items-center gap-4'>
            <Button variant='ghost' size='icon' onClick={() => router.back()}>
              <ArrowLeft className='h-5 w-5' />
            </Button>
            <h1 className='text-2xl font-bold'>Saved Posts</h1>
          </div>
        </div>

        {isLoading ? (
          <div className='flex justify-center py-12'>
            <Loader2 className='h-6 w-6 animate-spin' />
          </div>
        ) : posts.length > 0 ? (
          <div className='space-y-6'>
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
            {hasNextPage && (
              <div className='flex justify-center py-6'>
                <Button
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                  variant='outline'
                >
                  {isFetchingNextPage ? (
                    <>
                      <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                      Loading...
                    </>
                  ) : (
                    'Load More'
                  )}
                </Button>
              </div>
            )}
          </div>
        ) : (
          <p className='text-center text-muted-foreground py-12'>
            No saved posts yet
          </p>
        )}
      </div>
    </AppLayout>
  );
}
