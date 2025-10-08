'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { getPostImageUrl } from '@/lib/images';
import { CommentModal } from '@/components/modals/CommentModal';
import type { PostType } from '@/types';

interface SavedPostsGridProps {
  posts: PostType[];
  isLoading?: boolean;
}

export function SavedPostsGrid({
  posts,
  isLoading = false,
}: SavedPostsGridProps) {
  const [selectedPost, setSelectedPost] = useState<PostType | null>(null);
  const [showPostModal, setShowPostModal] = useState(false);

  const handleImageClick = (post: PostType) => {
    setSelectedPost(post);
    setShowPostModal(true);
  };

  const handleCloseModal = () => {
    setShowPostModal(false);
    setSelectedPost(null);
  };

  // Show loading state while data is being fetched
  if (isLoading) {
    return (
      <div className='flex justify-center items-center py-12 md:py-20'>
        <div className='text-[#A4A7AE] text-sm md:text-base'>
          Loading posts...
        </div>
      </div>
    );
  }

  // Show empty state only when not loading and no posts
  if (posts.length === 0) {
    return (
      <div className='flex flex-col items-center gap-4 md:gap-6 py-12 md:py-20'>
        {/* Empty State */}
        <div className='flex flex-col items-center gap-1 w-full max-w-[361px] md:max-w-[453px]'>
          <h2 className='text-[#FDFDFD] text-base md:text-lg font-bold leading-[30px] md:leading-8 text-center tracking-[-0.02em] md:tracking-[-0.03em]'>
            Your story starts here
          </h2>
          <p className='text-[#A4A7AE] text-sm md:text-base font-normal leading-7 md:leading-[30px] text-center tracking-[-0.02em]'>
            Share your first post and let the world see your moments, passions,
            and memories. Make this space truly yours.
          </p>
        </div>

        {/* Create Post Button */}
        <Link href='/create-post'>
          <button className='w-[259px] h-10 md:h-12 bg-[#6936F2] text-[#FDFDFD] text-sm md:text-base font-bold leading-7 md:leading-[30px] tracking-[-0.01em] md:tracking-[-0.02em] rounded-full hover:opacity-90 transition-opacity'>
            Upload Your First Post
          </button>
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className='grid grid-cols-3 gap-1'>
        {posts.map((post) => {
          const imageUrl = getPostImageUrl(post.imageUrl);

          return (
            <button
              key={post.id}
              onClick={() => handleImageClick(post)}
              className='group relative aspect-square rounded-md overflow-hidden hover:opacity-90 transition-opacity cursor-pointer bg-black'
              style={{ position: 'relative' }}
            >
              {/* Use regular img tag for better compatibility with external URLs */}
              <img
                src={imageUrl}
                alt={`Post ${post.id}`}
                className='absolute inset-0 w-full h-full object-contain'
              />

              {/* Hover overlay */}
              <div className='absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors z-10' />

              {/* Image overlay for better visibility */}
              <div className='absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity z-20' />
            </button>
          );
        })}
      </div>

      {/* Post Modal */}
      {selectedPost && (
        <CommentModal
          isOpen={showPostModal}
          onClose={handleCloseModal}
          post={selectedPost}
        />
      )}
    </>
  );
}
