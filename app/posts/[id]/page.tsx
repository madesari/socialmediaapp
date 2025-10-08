'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { postsApi } from '@/lib/api';
import { PostCard } from '@/components/posts/PostCard';
import { Navbar } from '@/components/layout/Navbar';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { AuthInitializer } from '@/components/auth/AuthInitializer';
import { ArrowLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const postId = params.id as string;

  // Get the original post ID from URL params for return navigation
  const originalPostId = searchParams.get('postId');

  const { data: postData, isLoading: postLoading } = useQuery({
    queryKey: ['post', postId],
    queryFn: () => postsApi.getPost(postId),
  });

  const post = (postData as any)?.data || postData;

  if (postLoading) {
    return (
      <AuthGuard>
        <AuthInitializer />
        <div className='min-h-screen w-full bg-black'>
          <Navbar />
          <div className='max-w-4xl mx-auto px-4 pt-20'>
            <div className='border border-[#181D27] rounded-lg animate-pulse bg-black'>
              <div className='h-96 bg-[#181D27]' />
            </div>
          </div>
        </div>
      </AuthGuard>
    );
  }

  if (!post) {
    return (
      <AuthGuard>
        <AuthInitializer />
        <div className='min-h-screen w-full bg-black'>
          <Navbar />
          <div className='max-w-4xl mx-auto text-center py-12 pt-20'>
            <p className='text-[#A4A7AE]'>Post not found</p>
          </div>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <AuthInitializer />
      <div className='min-h-screen w-full bg-black'>
        <Navbar />
        <div className='max-w-4xl mx-auto px-4 pt-24 pb-8'>
          {/* Back to Feed Button */}
          <div className='mb-8'>
            <button
              onClick={() => {
                if (originalPostId) {
                  router.push(`/feed?scrollTo=${originalPostId}`);
                } else {
                  router.push('/feed');
                }
              }}
              className='flex flex-row items-center p-0 w-[165px] h-9 flex-none order-0 flex-grow-0'
            >
              {/* Arrow */}
              <div className='flex-none order-0 flex-grow-0 flex items-center justify-center'>
                <ArrowLeft
                  size={28}
                  className='text-[#FDFDFD]'
                  strokeWidth={2.5}
                />
              </div>

              {/* Feed Text */}
              <div className='w-[121px] h-9 flex-none order-1 flex-grow-0 text-[#FDFDFD] font-bold text-2xl leading-9 -ml-1'>
                Feed
              </div>
            </button>
          </div>

          {/* Post Card */}
          <PostCard post={post} priority={true} />
        </div>
      </div>
    </AuthGuard>
  );
}
