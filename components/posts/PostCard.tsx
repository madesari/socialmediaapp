'use client';

import Image from 'next/image';
import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { UserAvatar } from '@/components/users/UserAvatar';
import { LikeButton } from '@/components/interactions/LikeButton';
import { SaveButton } from '@/components/interactions/SaveButton';
import { LikesModal } from '@/components/modals/LikesModal';
import { CommentModal } from '@/components/modals/CommentModal';
import { ShareModal } from '@/components/modals/ShareModal';
import { getPostImageUrl } from '@/lib/images';
import type { PostType, UserType } from '@/types';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { Heart, Bookmark, Loader2 } from 'lucide-react';
import { useIsPostSaved } from '@/hooks/useSavedPosts';
import { useGlobalLikeState } from '@/hooks/useGlobalLikeState';
import { likeStateMap } from '@/hooks/useGlobalLikeState';
import { useQuery } from '@tanstack/react-query';
import { postsApi, usersApi } from '@/lib/api';

dayjs.extend(relativeTime);

interface PostCardProps {
  post: PostType;
  showActions?: boolean;
  priority?: boolean;
  // Pass like state from parent component
  isLiked?: boolean;
  likesCount?: number;
  updateLikeState?: (newIsLiked: boolean, newLikesCount: number) => void;
}

// Skeleton loading component for PostCard
export function PostCardSkeleton() {
  return (
    <div className='w-full max-w-[600px] mx-auto'>
      <div className='flex flex-col items-start gap-3'>
        <div className='flex flex-col items-start gap-3 w-full'>
          {/* Header Skeleton */}
          <div className='flex flex-row items-center gap-3 w-full h-16'>
            {/* Avatar Skeleton */}
            <div className='w-16 h-16 flex-shrink-0 bg-gray-700 rounded-full animate-pulse' />

            {/* User Info Skeleton */}
            <div className='flex flex-col items-start flex-1 gap-2'>
              {/* Username Skeleton */}
              <div className='h-5 bg-gray-700 rounded animate-pulse w-24' />
              {/* Timestamp Skeleton */}
              <div className='h-4 bg-gray-700 rounded animate-pulse w-16' />
            </div>
          </div>

          {/* Image Skeleton */}
          <div className='w-full aspect-square bg-gray-700 rounded-lg animate-pulse' />

          {/* Actions Skeleton */}
          <div className='flex flex-row justify-between items-center w-full h-[30px]'>
            {/* Left Actions Skeleton */}
            <div className='flex flex-row items-center gap-4'>
              <div className='flex flex-row items-center gap-1.5'>
                <div className='w-6 h-6 bg-gray-700 rounded animate-pulse' />
                <div className='h-5 bg-gray-700 rounded animate-pulse w-8' />
              </div>
              <div className='flex flex-row items-center gap-1.5'>
                <div className='w-6 h-6 bg-gray-700 rounded animate-pulse' />
                <div className='h-5 bg-gray-700 rounded animate-pulse w-8' />
              </div>
              <div className='flex flex-row items-center gap-1.5'>
                <div className='w-6 h-6 bg-gray-700 rounded animate-pulse' />
                <div className='h-5 bg-gray-700 rounded animate-pulse w-8' />
              </div>
            </div>

            {/* Right Action Skeleton */}
            <div className='w-6 h-6 bg-gray-700 rounded animate-pulse' />
          </div>

          {/* Content Skeleton */}
          <div className='flex flex-col items-start gap-1 w-full'>
            <div className='h-5 bg-gray-700 rounded animate-pulse w-full' />
            <div className='h-5 bg-gray-700 rounded animate-pulse w-3/4' />
          </div>
        </div>
      </div>
    </div>
  );
}

export function PostCard({
  post,
  showActions = true,
  priority = false,
  isLiked: propIsLiked,
  likesCount: propLikesCount,
  updateLikeState: propUpdateLikeState,
}: PostCardProps) {
  const [showFullCaption, setShowFullCaption] = useState(false);
  const [showLikesModal, setShowLikesModal] = useState(false);
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [modalKey, setModalKey] = useState(0);
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  // Use the backend's isSaved field if available, otherwise fall back to our hook
  const hookIsPostSaved = useIsPostSaved(post.id || 0);
  const isPostSaved =
    post.isSaved !== undefined ? post.isSaved : hookIsPostSaved;

  // Use global like state directly (workaround for backend inconsistency)
  const globalState = likeStateMap.get(post.id || 0);
  const isLiked = globalState ? globalState.isLiked : post.likedByMe || false;
  const likesCount = globalState ? globalState.likesCount : post.likeCount || 0;

  // Update function for global state
  const updateLikeState = (newIsLiked: boolean, newLikesCount: number) => {
    likeStateMap.set(post.id || 0, {
      isLiked: newIsLiked,
      likesCount: newLikesCount,
    });
    // Force re-render by updating a dummy state
    setModalKey((prev) => prev + 1);
  };

  // Fetch current user and post likes when modal is opened
  const { data: currentUser } = useQuery({
    queryKey: ['me'],
    queryFn: usersApi.getMe,
    enabled: showLikesModal,
  });

  // Fetch likes data when modal opens
  const {
    data: likesData,
    isLoading: likesLoading,
    error: likesError,
  } = useQuery({
    queryKey: ['post-likes', post.id || 0],
    queryFn: () => postsApi.getPostLikes(post.id?.toString() || ''),
    enabled: showLikesModal,
  });

  // Extract likes array from the new API response structure
  const apiLikes = likesData?.users || [];

  // Use the current like state to determine if current user should be in the modal
  const likes = React.useMemo(() => {
    // Filter out invalid users (with id 0 or missing data)
    const validLikes = apiLikes.filter((user: UserType) => {
      const isValid =
        user &&
        user.id &&
        user.id !== 0 &&
        user.username &&
        user.username !== 'unknown';
      return isValid;
    });

    // Get other users who liked the post (excluding current user)
    const otherUsers = validLikes.filter(
      (user: UserType) => user.id !== currentUser?.id
    );

    // If current user liked the post, add them to the beginning
    if (currentUser && isLiked) {
      return [currentUser, ...otherUsers];
    }

    // Otherwise, just return other users
    return otherUsers;
  }, [apiLikes, currentUser, isLiked, showLikesModal]);

  // Force modal to update when like state changes
  React.useEffect(() => {
    if (showLikesModal) {
      setModalKey((prev) => prev + 1);
    }
  }, [isLiked, showLikesModal]);

  // Add defensive checks
  if (!post) {
    return null;
  }

  // Temporary fix: Create a default author if missing
  const author = post.author || {
    id: 0,
    username: 'unknown',
    name: 'Unknown User',
    avatarUrl: null,
  };

  const isCaptionLong = post.caption && post.caption.length > 100;
  const displayCaption =
    showFullCaption || !isCaptionLong
      ? post.caption || ''
      : `${post.caption?.substring(0, 100)}...`;

  return (
    <div className='w-full max-w-[600px] mx-auto'>
      {/* Card Post Container */}
      <div className='flex flex-col items-start gap-3'>
        {/* Post Container */}
        <div className='flex flex-col items-start gap-3 w-full'>
          {/* Header */}
          <div className='flex flex-row items-center gap-3 w-full h-16'>
            {/* Avatar */}
            <div className='w-16 h-16 flex-shrink-0'>
              <UserAvatar user={author} size='lg' />
            </div>

            {/* User Info */}
            <div className='flex flex-col items-start flex-1'>
              {/* Username */}
              <Link
                href={`/profile/${author.username}`}
                className='text-[#FDFDFD] text-base font-bold leading-[30px] tracking-[-0.02em] hover:opacity-80 transition-opacity'
              >
                {author.name}
              </Link>

              {/* Timestamp */}
              <p className='text-[#A4A7AE] text-sm font-normal leading-7 tracking-[-0.02em]'>
                {dayjs(post.createdAt).fromNow()}
              </p>
            </div>
          </div>

          {/* Image - Clickable to navigate to post */}
          <Link
            href={`/posts/${post.id}?from=feed&postId=${post.id}`}
            className='w-full block'
          >
            <div
              className='w-full aspect-square relative overflow-hidden rounded-lg bg-black cursor-pointer hover:opacity-95 transition-opacity'
              style={{ minHeight: '300px' }}
            >
              {/* Loading Spinner */}
              {imageLoading && (
                <div className='absolute inset-0 flex items-center justify-center bg-gray-800 z-10'>
                  <Loader2 className='w-8 h-8 text-gray-400 animate-spin' />
                </div>
              )}

              {/* Error State */}
              {imageError && (
                <div className='absolute inset-0 flex items-center justify-center bg-gray-800 z-10'>
                  <div className='text-center text-gray-400'>
                    <div className='w-12 h-12 mx-auto mb-2 bg-gray-700 rounded-lg flex items-center justify-center'>
                      <span className='text-2xl'>📷</span>
                    </div>
                    <p className='text-sm'>Failed to load image</p>
                  </div>
                </div>
              )}

              {/* Image */}
              <Image
                src={getPostImageUrl(post.imageUrl)}
                alt={post.caption || 'Post image'}
                fill
                className={`object-contain object-center transition-opacity duration-300 ${
                  imageLoading ? 'opacity-0' : 'opacity-100'
                }`}
                sizes='(max-width: 768px) 100vw, 600px'
                priority={priority}
                onLoad={() => {
                  setImageLoading(false);
                }}
                onError={() => {
                  setImageLoading(false);
                  setImageError(true);
                }}
              />
            </div>
          </Link>

          {/* Actions */}
          {showActions && (
            <div className='flex flex-row justify-between items-center w-full h-[30px]'>
              {/* Left Actions */}
              <div className='flex flex-row items-center gap-4'>
                {/* Like Button */}
                <div className='flex flex-row items-center gap-1.5'>
                  <LikeButton
                    postId={post.id?.toString() || ''}
                    isLiked={isLiked}
                    likesCount={likesCount}
                    onLikesClick={() => setShowLikesModal(true)}
                  />
                </div>

                {/* Comment Button */}
                <button
                  onClick={() => setShowCommentModal(true)}
                  className='flex flex-row items-center gap-1.5 cursor-pointer hover:opacity-80 transition-opacity'
                >
                  <Image
                    src='/icons/comment-icon.svg'
                    alt='Comment'
                    width={24}
                    height={24}
                    className='w-6 h-6'
                  />
                  <span className='text-[#FDFDFD] text-base font-semibold leading-[30px] tracking-[-0.02em]'>
                    {post.commentCount}
                  </span>
                </button>

                {/* Share Button */}
                <button
                  onClick={() => setShowShareModal(true)}
                  className='flex flex-row items-center gap-1.5 cursor-pointer hover:opacity-80 transition-opacity'
                >
                  <Image
                    src='/icons/share-icon.svg'
                    alt='Share'
                    width={24}
                    height={24}
                    className='w-6 h-6'
                  />
                  <span className='text-[#FDFDFD] text-base font-semibold leading-[30px] tracking-[-0.02em]'>
                    0
                  </span>
                </button>
              </div>

              {/* Right Action - Save */}
              <SaveButton
                postId={post.id?.toString() || ''}
                isSaved={isPostSaved}
              />
            </div>
          )}

          {/* Post Content */}
          <div className='flex flex-col items-start gap-1 w-full'>
            {/* Username + Caption */}
            <p className='text-[#FDFDFD] text-base font-normal leading-[30px] tracking-[-0.02em]'>
              <Link
                href={`/profile/${author.username}`}
                className='text-[#FDFDFD] text-base font-bold leading-[30px] tracking-[-0.02em] hover:opacity-80 transition-opacity'
              >
                {author.name}
              </Link>{' '}
              {displayCaption}
            </p>

            {/* Show More Button */}
            {isCaptionLong && (
              <button
                onClick={() => setShowFullCaption(!showFullCaption)}
                className='text-[#7F51F9] text-base font-semibold leading-[30px] tracking-[-0.02em] hover:opacity-80 transition-opacity'
              >
                {showFullCaption ? 'Show less' : 'Show more'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Likes Modal */}
      <LikesModal
        key={modalKey}
        isOpen={showLikesModal}
        onClose={() => setShowLikesModal(false)}
        postId={post.id || 0}
        likes={likes}
      />

      {/* Comment Modal */}
      <CommentModal
        isOpen={showCommentModal}
        onClose={() => setShowCommentModal(false)}
        post={post}
      />

      {/* Share Modal */}
      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        url={`${window.location.origin}/post/${post.id || 0}`}
        title={`${author.name || author.username}'s Post`}
        description={post.caption}
        imageUrl={getPostImageUrl(post.imageUrl)}
      />
    </div>
  );
}
