'use client';

import React, { useState, useEffect } from 'react';
import { X, Send, MoreHorizontal, Heart, Smile, Loader2 } from 'lucide-react';
import { UserAvatar } from '@/components/users/UserAvatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { commentsApi, postsApi } from '@/lib/api';
import { useAllComments } from '@/hooks/useInfiniteComments';
import { toast } from '@/components/ui/use-toast';
import type { CommentType, PostType, UserType } from '@/types';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import Image from 'next/image';
import { getPostImageUrl } from '@/lib/images';
import { LikeButton } from '@/components/interactions/LikeButton';
import { SaveButton } from '@/components/interactions/SaveButton';
import { ShareModal } from '@/components/modals/ShareModal';
import { useIsPostSaved } from '@/hooks/useSavedPosts';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

dayjs.extend(relativeTime);

interface CommentModalProps {
  isOpen: boolean;
  onClose: () => void;
  post: PostType;
}

export function CommentModal({ isOpen, onClose, post }: CommentModalProps) {
  const [commentText, setCommentText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showDeleteMenu, setShowDeleteMenu] = useState<number | null>(null);
  const [showPostMenu, setShowPostMenu] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [isEditingPost, setIsEditingPost] = useState(false);
  const [editPostText, setEditPostText] = useState(post.caption);
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [commentsContainerRef, setCommentsContainerRef] =
    useState<HTMLDivElement | null>(null);
  const [loadMoreTriggerRef, setLoadMoreTriggerRef] =
    useState<HTMLDivElement | null>(null);
  const queryClient = useQueryClient();

  // Get current user from Redux store
  const currentUser = useSelector((state: RootState) => state.auth.user);

  // Fetch complete post data if author is missing
  const { data: completePostData } = useQuery({
    queryKey: ['post', post.id],
    queryFn: () => postsApi.getPost(post.id.toString()),
    enabled: isOpen && (!post.author || !post.author.id),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Use complete post data if available, otherwise use the passed post
  const displayPost =
    (completePostData as any)?.data || completePostData || post;

  // Use the backend's isSaved field if available, otherwise fall back to our hook
  const hookIsPostSaved = useIsPostSaved(post.id);
  const isPostSaved =
    displayPost.isSaved !== undefined ? displayPost.isSaved : hookIsPostSaved;

  // Fetch comments with infinite scroll
  const { comments, isLoading, hasMore, loadMore, isLoadingMore, error } =
    useAllComments(post.id, isOpen);

  // Create comment mutation
  const createCommentMutation = useMutation({
    mutationFn: (text: string) => commentsApi.createComment(post.id, text),
    onSuccess: () => {
      setCommentText('');
      queryClient.invalidateQueries({ queryKey: ['comments', post.id] });
      queryClient.invalidateQueries({ queryKey: ['post', post.id] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      toast({
        title: 'Comment posted',
        description: 'Your comment has been added',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to post comment',
        variant: 'destructive',
      });
    },
  });

  // Delete comment mutation
  const deleteCommentMutation = useMutation({
    mutationFn: (commentId: string) => commentsApi.deleteComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', post.id] });
      queryClient.invalidateQueries({ queryKey: ['post', post.id] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      toast({
        title: 'Comment deleted',
        description: 'Your comment has been removed',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description:
          error.response?.data?.message || 'Failed to delete comment',
        variant: 'destructive',
      });
    },
  });

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    createCommentMutation.mutate(commentText);
  };

  const handleDeleteComment = (commentId: string) => {
    deleteCommentMutation.mutate(commentId);
    setShowDeleteMenu(null);
  };

  // Edit post mutation
  const editPostMutation = useMutation({
    mutationFn: (newCaption: string) =>
      postsApi.updatePost(post.id.toString(), { caption: newCaption }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post', post.id] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      setIsEditingPost(false);
      toast({
        title: 'Post updated',
        description: 'Your post has been updated',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to update post',
        variant: 'destructive',
      });
    },
  });

  // Delete post mutation
  const deletePostMutation = useMutation({
    mutationFn: () => postsApi.deletePost(post.id.toString()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      toast({
        title: 'Post deleted',
        description: 'Your post has been deleted',
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to delete post',
        variant: 'destructive',
      });
    },
  });

  const handleEditPost = () => {
    setIsEditingPost(true);
    setShowPostMenu(false);
  };

  const handleSaveEdit = () => {
    if (editPostText.trim() && editPostText !== displayPost.caption) {
      editPostMutation.mutate(editPostText);
    } else {
      setIsEditingPost(false);
    }
  };

  const handleCancelEdit = () => {
    setEditPostText(displayPost.caption);
    setIsEditingPost(false);
  };

  const handleDeletePost = () => {
    deletePostMutation.mutate();
    setShowPostMenu(false);
  };

  const handleEmojiClick = (emoji: string) => {
    setCommentText((prev) => prev + emoji);
    setShowEmojiPicker(false);
  };

  const commonEmojis = [
    '😀',
    '😂',
    '😍',
    '🥰',
    '😊',
    '😎',
    '🤔',
    '😮',
    '😢',
    '😡',
    '👍',
    '👎',
    '❤️',
    '🔥',
    '💯',
    '🎉',
    '😘',
    '🤗',
  ];

  // Reset image loading states when modal opens
  useEffect(() => {
    if (isOpen) {
      setImageLoading(true);
      setImageError(false);
    }
  }, [isOpen, post.id]);

  // Close modal on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  // Scroll detection for infinite loading
  useEffect(() => {
    const handleScroll = () => {
      if (!commentsContainerRef || !hasMore || isLoadingMore) return;

      const { scrollTop, scrollHeight, clientHeight } = commentsContainerRef;
      const threshold = 100; // Load more when 100px from bottom

      // Calculate if we're near the bottom
      const isNearBottom = scrollTop + clientHeight >= scrollHeight - threshold;

      if (isNearBottom) {
        loadMore();
      }
    };

    if (commentsContainerRef) {
      // Add scroll listener with passive option for better performance
      commentsContainerRef.addEventListener('scroll', handleScroll, {
        passive: true,
      });

      // Also check on initial load in case content is already scrolled
      handleScroll();
    }

    return () => {
      if (commentsContainerRef) {
        commentsContainerRef.removeEventListener('scroll', handleScroll);
      }
    };
  }, [commentsContainerRef, hasMore, isLoadingMore, loadMore]);

  // IntersectionObserver for more reliable scroll detection
  useEffect(() => {
    if (!loadMoreTriggerRef || !hasMore || isLoadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          loadMore();
        }
      },
      {
        root: commentsContainerRef,
        rootMargin: '100px',
        threshold: 0.1,
      }
    );

    observer.observe(loadMoreTriggerRef);

    return () => {
      observer.disconnect();
    };
  }, [
    loadMoreTriggerRef,
    hasMore,
    isLoadingMore,
    loadMore,
    commentsContainerRef,
  ]);

  // Close emoji picker, delete menu, and post menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Element;

      if (showEmojiPicker && !target.closest('.emoji-picker-container')) {
        setShowEmojiPicker(false);
      }

      if (
        showDeleteMenu !== null &&
        !target.closest('.delete-menu-container')
      ) {
        setShowDeleteMenu(null);
      }

      if (showPostMenu && !target.closest('.post-menu-container')) {
        setShowPostMenu(false);
      }
    };

    if (showEmojiPicker || showDeleteMenu !== null || showPostMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showEmojiPicker, showDeleteMenu, showPostMenu]);

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-[60] flex items-center justify-center'>
      {/* Backdrop */}
      <div className='absolute inset-0 bg-black/80' onClick={onClose} />

      {/* Desktop Close Button - Outside Modal */}
      <button
        onClick={onClose}
        className='hidden md:flex absolute top-[calc(50vh-40vh-40px)] right-[calc(50vw-45vw+20px)] z-10 w-6 h-6 items-center justify-center hover:bg-[#181D27] rounded-full transition-colors'
      >
        <X className='w-5 h-5 text-[#FDFDFD]' strokeWidth={2} />
      </button>

      {/* Desktop Modal Container */}
      <div className='hidden md:flex relative flex-col w-[90vw] max-w-[1200px] h-[80vh] max-h-[720px] bg-[#0A0D12] border border-[#181D27] rounded-2xl overflow-hidden'>
        {/* Content Container */}
        <div className='flex flex-row items-center w-full h-full'>
          {/* Image Section */}
          <div
            className='w-[60%] h-full flex-shrink-0 relative bg-black'
            style={{ minHeight: '400px' }}
          >
            {/* Loading Spinner */}
            {imageLoading && (
              <div className='absolute inset-0 flex items-center justify-center bg-gray-800 z-10'>
                <Loader2 className='w-12 h-12 text-gray-400 animate-spin' />
              </div>
            )}

            {/* Error State */}
            {imageError && (
              <div className='absolute inset-0 flex items-center justify-center bg-gray-800 z-10'>
                <div className='text-center text-gray-400'>
                  <div className='w-16 h-16 mx-auto mb-4 bg-gray-700 rounded-lg flex items-center justify-center'>
                    <span className='text-3xl'>📷</span>
                  </div>
                  <p className='text-base'>Failed to load image</p>
                </div>
              </div>
            )}

            {/* Image */}
            <Image
              src={getPostImageUrl(displayPost.imageUrl)}
              alt={displayPost.caption}
              fill
              sizes='720px'
              className={`object-contain object-center transition-opacity duration-300 ${
                imageLoading ? 'opacity-0' : 'opacity-100'
              }`}
              onLoad={(e) => {
                setImageLoading(false);
                // Debug for James's posts specifically
                if (
                  displayPost.author?.username === 'james7' ||
                  displayPost.author?.name === 'james7'
                ) {
                  const img = e.target as HTMLImageElement;
                  console.log('James post image in CommentModal loaded:', {
                    naturalWidth: img.naturalWidth,
                    naturalHeight: img.naturalHeight,
                    aspectRatio: img.naturalWidth / img.naturalHeight,
                    imageUrl: displayPost.imageUrl,
                  });
                }
              }}
              onError={() => {
                setImageLoading(false);
                setImageError(true);
              }}
            />
          </div>

          {/* Post Container */}
          <div className='flex flex-col items-start p-5 gap-[46px] w-[40%] h-full flex-1 overflow-hidden'>
            {/* Post Content */}
            <div className='flex flex-col items-start gap-4 w-full flex-1 overflow-hidden'>
              {/* Post Header */}
              <div className='flex flex-col items-start gap-2 w-full'>
                {/* User Info Row */}
                <div className='flex flex-row justify-between items-center w-full h-[46px]'>
                  {/* User Info */}
                  <div className='flex flex-row items-center gap-[13px] flex-1 min-w-0 h-[46px]'>
                    {/* Avatar */}
                    <div className='w-10 h-10 flex-shrink-0'>
                      <UserAvatar user={displayPost.author || {}} size='md' />
                    </div>

                    {/* User Details */}
                    <div className='flex flex-col justify-center items-start gap-0.5 flex-1 min-w-0 h-[46px]'>
                      {/* Name */}
                      <div className='w-full h-7 min-w-0'>
                        <p
                          className='text-[#FDFDFD] text-sm font-bold leading-7 tracking-[-0.01em] truncate'
                          title={
                            displayPost.author?.name ||
                            displayPost.author?.username ||
                            'Unknown User'
                          }
                        >
                          {displayPost.author?.name ||
                            displayPost.author?.username ||
                            'Unknown User'}
                        </p>
                      </div>
                      {/* Timestamp */}
                      <div className='w-full h-4 min-w-0'>
                        <p className='text-[#A4A7AE] text-xs font-normal leading-4 truncate'>
                          {dayjs(displayPost.createdAt).fromNow()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* More Button - Only show for post owner */}
                  {displayPost.author?.id === currentUser?.id && (
                    <div className='relative post-menu-container'>
                      <button
                        onClick={() => setShowPostMenu(!showPostMenu)}
                        className='w-6 h-6 flex items-center justify-center hover:bg-[#181D27] rounded-full transition-colors'
                      >
                        <MoreHorizontal
                          className='w-5 h-5 text-[#FDFDFD]'
                          strokeWidth={2}
                        />
                      </button>

                      {/* Post Menu */}
                      {showPostMenu && (
                        <div className='absolute right-0 top-8 w-32 bg-[#0A0D12] border border-[#181D27] rounded-lg shadow-lg z-30'>
                          <button
                            onClick={handleEditPost}
                            className='w-full px-3 py-2 text-left text-sm text-[#FDFDFD] hover:bg-[#181D27] rounded-lg transition-colors'
                          >
                            Edit
                          </button>
                          <button
                            onClick={handleDeletePost}
                            className='w-full px-3 py-2 text-left text-sm text-red-400 hover:bg-[#181D27] rounded-lg transition-colors'
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Post Text */}
                <div className='w-full'>
                  {isEditingPost ? (
                    <div className='flex flex-col gap-2'>
                      <textarea
                        value={editPostText}
                        onChange={(e) => setEditPostText(e.target.value)}
                        className='w-full p-2 bg-[#0A0D12] border border-[#181D27] rounded-lg text-[#FDFDFD] text-sm resize-none focus:outline-none focus:border-[#6936F2]'
                        rows={3}
                        placeholder='Edit your post...'
                      />
                      <div className='flex gap-2'>
                        <button
                          onClick={handleSaveEdit}
                          disabled={editPostMutation.isPending}
                          className='px-3 py-1 bg-[#6936F2] text-[#FDFDFD] text-sm rounded-lg hover:bg-[#5A2ED1] transition-colors disabled:opacity-50'
                        >
                          {editPostMutation.isPending ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className='px-3 py-1 bg-[#181D27] text-[#FDFDFD] text-sm rounded-lg hover:bg-[#2A2F3A] transition-colors'
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className='text-[#FDFDFD] text-sm font-normal leading-7 tracking-[-0.02em]'>
                      {displayPost.caption}
                    </p>
                  )}
                </div>
              </div>

              {/* Divider */}
              <div className='w-full h-px bg-[#181D27]' />

              {/* Comments Section */}
              <div className='flex flex-col items-start gap-4 w-full flex-1 overflow-hidden'>
                {/* Author Name */}
                <div className='w-[85px] h-[30px]'>
                  <p className='text-[#FDFDFD] text-base font-bold leading-[30px] tracking-[-0.02em]'>
                    Comments
                  </p>
                </div>

                {/* Comment List */}
                <div
                  ref={setCommentsContainerRef}
                  className='flex flex-col items-start gap-[10px] w-full flex-1 overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-[#181D27] hover:scrollbar-thumb-[#2A2F3A] scrollbar-thumb-rounded-full'
                >
                  {isLoading ? (
                    <div className='flex items-center justify-center w-full h-20'>
                      <div className='text-[#A4A7AE] text-sm'>
                        Loading comments...
                      </div>
                    </div>
                  ) : comments.length === 0 ? (
                    <div className='flex items-center justify-center w-full h-20'>
                      <div className='text-[#A4A7AE] text-sm'>
                        No comments yet
                      </div>
                    </div>
                  ) : (
                    <>
                      {comments.map((comment: CommentType) => (
                        <div
                          key={comment.id}
                          className='flex flex-col items-start gap-[10px] w-full'
                        >
                          {/* Comment Item */}
                          <div className='flex flex-row items-center gap-2 w-full h-[42px] group'>
                            {/* Avatar */}
                            <div className='w-10 h-10 flex-shrink-0'>
                              <UserAvatar user={comment.author} size='md' />
                            </div>

                            {/* Comment Details */}
                            <div className='flex flex-col justify-center items-start flex-1 min-w-0 h-[42px]'>
                              {/* Author Info */}
                              <div className='flex flex-col justify-center items-start w-full h-7'>
                                {/* Author Name */}
                                <p className='text-[#FDFDFD] text-sm font-bold leading-7 tracking-[-0.01em] truncate'>
                                  {comment.author.name ||
                                    comment.author.username}
                                </p>
                              </div>
                              {/* Timestamp */}
                              <div className='w-full h-4'>
                                <p className='text-[#A4A7AE] text-xs font-normal leading-4 truncate'>
                                  {dayjs(comment.createdAt).fromNow()}
                                </p>
                              </div>
                            </div>

                            {/* More Button - Show only for post owner or comment owner */}
                            {(displayPost.author?.id === currentUser?.id ||
                              comment.author.id === currentUser?.id) && (
                              <div className='relative delete-menu-container'>
                                <button
                                  onClick={() =>
                                    setShowDeleteMenu(
                                      showDeleteMenu === comment.id
                                        ? null
                                        : comment.id
                                    )
                                  }
                                  className='w-6 h-6 flex items-center justify-center hover:bg-[#181D27] rounded-full transition-colors opacity-0 group-hover:opacity-100'
                                >
                                  <MoreHorizontal
                                    className='w-4 h-4 text-[#FDFDFD]'
                                    strokeWidth={2}
                                  />
                                </button>

                                {/* Comment Menu */}
                                {showDeleteMenu === comment.id && (
                                  <div className='absolute right-0 top-8 w-32 bg-[#0A0D12] border border-[#181D27] rounded-lg shadow-lg z-30'>
                                    <button
                                      onClick={() =>
                                        handleDeleteComment(
                                          comment.id.toString()
                                        )
                                      }
                                      className='w-full px-3 py-2 text-left text-sm text-red-400 hover:bg-[#181D27] rounded-lg transition-colors'
                                    >
                                      Delete
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Comment Text */}
                          <div className='w-full'>
                            <p className='text-[#FDFDFD] text-sm font-normal leading-7 tracking-[-0.02em]'>
                              {comment.text}
                            </p>
                          </div>

                          {/* Divider */}
                          <div className='w-full h-px bg-[#181D27]' />
                        </div>
                      ))}

                      {/* Load More Trigger - Invisible element for scroll detection */}
                      {hasMore && (
                        <div
                          ref={setLoadMoreTriggerRef}
                          className='w-full h-4 flex items-center justify-center'
                        >
                          {isLoadingMore && (
                            <div className='flex items-center gap-2 text-[#A4A7AE] text-xs'>
                              <Loader2 className='w-3 h-3 animate-spin' />
                              Loading...
                            </div>
                          )}
                        </div>
                      )}

                      {/* Loading More Indicator */}
                      {isLoadingMore && (
                        <div className='flex items-center justify-center w-full py-4'>
                          <div className='flex items-center gap-2 text-[#A4A7AE] text-sm'>
                            <Loader2 className='w-4 h-4 animate-spin' />
                            Loading more comments...
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Actions Container */}
            <div className='flex flex-col items-start gap-4 w-full'>
              {/* Actions Row */}
              <div className='flex flex-row justify-between items-center w-full h-[30px]'>
                {/* Actions */}
                <div className='flex flex-row items-center gap-4 h-[30px]'>
                  {/* Like Button */}
                  <LikeButton
                    postId={post.id.toString()}
                    isLiked={displayPost.likedByMe || false}
                    likesCount={displayPost.likeCount || 0}
                    showCount={true}
                  />

                  {/* Comment Button */}
                  <div className='flex flex-row items-center gap-1.5 h-[30px]'>
                    <div className='w-6 h-6 flex items-center justify-center'>
                      <Image
                        src='/icons/comment-icon.svg'
                        alt='Comment'
                        width={24}
                        height={24}
                        className='w-6 h-6'
                      />
                    </div>
                    <span className='text-[#FDFDFD] text-base font-semibold leading-[30px] tracking-[-0.02em]'>
                      {displayPost.commentCount}
                    </span>
                  </div>

                  {/* Share Button */}
                  <button
                    onClick={() => setShowShareModal(true)}
                    className='flex flex-row items-center gap-1.5 h-[30px] cursor-pointer hover:opacity-80 transition-opacity'
                  >
                    <div className='w-6 h-6 flex items-center justify-center'>
                      <Image
                        src='/icons/share-icon.svg'
                        alt='Share'
                        width={24}
                        height={24}
                        className='w-6 h-6'
                      />
                    </div>
                    <span className='text-[#FDFDFD] text-base font-semibold leading-[30px] tracking-[-0.02em]'>
                      0
                    </span>
                  </button>
                </div>

                {/* Save Button */}
                <SaveButton postId={post.id.toString()} isSaved={isPostSaved} />
              </div>

              {/* Comment Input */}
              <form
                onSubmit={handleSubmitComment}
                className='flex flex-row items-start gap-2 w-full h-12'
              >
                {/* Emoji Button */}
                <div className='relative emoji-picker-container'>
                  <button
                    type='button'
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    className='flex flex-row justify-center items-center p-1 w-12 h-12 border border-[#181D27] rounded-xl hover:bg-[#181D27] transition-colors'
                  >
                    <Smile
                      className='w-6 h-6 text-[#FDFDFD]'
                      strokeWidth={1.5}
                    />
                  </button>

                  {/* Emoji Picker */}
                  {showEmojiPicker && (
                    <div className='absolute bottom-14 left-0 w-[210px] h-[152px] bg-[#0A0D12] border border-[#181D27] rounded-xl p-4 grid grid-cols-6 grid-rows-3 gap-[10px] place-items-center z-20'>
                      {commonEmojis.map((emoji, index) => (
                        <button
                          key={index}
                          type='button'
                          onClick={() => handleEmojiClick(emoji)}
                          className='w-8 h-8 flex items-center justify-center text-lg hover:bg-[#181D27] rounded transition-colors'
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Input Field */}
                <div className='flex flex-col items-start gap-0.5 flex-1 h-12'>
                  {/* Input Container */}
                  <div
                    className={`relative flex flex-row items-center p-2 gap-2 w-full h-12 bg-[#0A0D12] border rounded-xl ${
                      commentText.trim()
                        ? 'border-[#FDFDFD]'
                        : 'border-[#181D27]'
                    }`}
                  >
                    {/* Comment Input */}
                    <Input
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder='Add a comment...'
                      className={`flex-1 h-[30px] bg-transparent border-none text-base font-medium leading-[30px] placeholder:text-[#535862] focus:ring-0 focus:border-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none pr-16 ${
                        commentText.trim() ? 'text-[#FDFDFD]' : 'text-[#535862]'
                      }`}
                      disabled={createCommentMutation.isPending}
                    />

                    {/* Post Button */}
                    <Button
                      type='submit'
                      disabled={
                        !commentText.trim() || createCommentMutation.isPending
                      }
                      className={`absolute right-2 w-12 h-8 text-base font-bold leading-[30px] tracking-[-0.02em] text-right p-0 ${
                        commentText.trim()
                          ? 'bg-transparent hover:bg-transparent text-[#6936F2]'
                          : 'bg-transparent hover:bg-transparent text-[#535862]'
                      }`}
                    >
                      {createCommentMutation.isPending ? 'Posting...' : 'Post'}
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Modal Container - Slide from bottom */}
      <div className='md:hidden fixed bottom-0 left-0 right-0 z-[60] animate-in slide-in-from-bottom duration-300'>
        {/* Mobile Container */}
        <div className='flex flex-col items-end p-0 gap-2 w-full h-[570px]'>
          {/* Mobile Close Button */}
          <div className='flex flex-row items-center justify-end p-0 gap-2 w-full h-6 pr-4'>
            <button
              onClick={onClose}
              className='w-6 h-6 flex items-center justify-center'
            >
              <X className='w-6 h-6 text-[#FDFDFD]' strokeWidth={2} />
            </button>
          </div>

          {/* Mobile Comments Section */}
          <div className='flex flex-col items-start p-4 pb-8 gap-3 w-full h-[538px] bg-[#0A0D12] rounded-t-2xl'>
            {/* Author Name */}
            <div className='w-full h-[30px]'>
              <p className='text-[#FDFDFD] text-base font-bold leading-[30px] tracking-[-0.02em]'>
                Comments
              </p>
            </div>

            {/* Comment List */}
            <div
              ref={setCommentsContainerRef}
              className='flex flex-col items-start gap-2 w-full flex-1 overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-[#181D27] hover:scrollbar-thumb-[#2A2F3A] scrollbar-thumb-rounded-full'
            >
              {isLoading ? (
                <div className='flex items-center justify-center w-full h-20'>
                  <div className='text-[#A4A7AE] text-sm'>
                    Loading comments...
                  </div>
                </div>
              ) : comments.length === 0 ? (
                <div className='flex items-center justify-center w-full h-20'>
                  <div className='text-[#A4A7AE] text-sm'>No comments yet</div>
                </div>
              ) : (
                <>
                  {comments.map((comment: CommentType) => (
                    <div
                      key={comment.id}
                      className='flex flex-col items-start gap-2 w-full'
                    >
                      {/* Comment Item */}
                      <div className='flex flex-row items-center gap-2 w-full h-11 group'>
                        {/* Avatar */}
                        <div className='w-10 h-10 flex-shrink-0'>
                          <UserAvatar user={comment.author} size='sm' />
                        </div>

                        {/* Comment Details */}
                        <div className='flex flex-col justify-center items-start flex-1 min-w-0 h-11'>
                          {/* Author Info */}
                          <div className='flex flex-col justify-center items-start w-full h-6'>
                            {/* Author Name */}
                            <p className='text-[#FDFDFD] text-xs font-semibold leading-6'>
                              {comment.author.name || comment.author.username}
                            </p>
                          </div>
                          {/* Timestamp */}
                          <div className='w-full h-6'>
                            <p className='text-[#A4A7AE] text-xs font-normal leading-6 tracking-[-0.03em]'>
                              {dayjs(comment.createdAt).fromNow()}
                            </p>
                          </div>
                        </div>

                        {/* More Button - Show only for post owner or comment owner */}
                        {(displayPost.author?.id === currentUser?.id ||
                          comment.author.id === currentUser?.id) && (
                          <div className='relative delete-menu-container'>
                            <button
                              onClick={() =>
                                setShowDeleteMenu(
                                  showDeleteMenu === comment.id
                                    ? null
                                    : comment.id
                                )
                              }
                              className='w-6 h-6 flex items-center justify-center hover:bg-[#181D27] rounded-full transition-colors opacity-0 group-hover:opacity-100'
                            >
                              <MoreHorizontal
                                className='w-4 h-4 text-[#FDFDFD]'
                                strokeWidth={2}
                              />
                            </button>

                            {/* Comment Menu */}
                            {showDeleteMenu === comment.id && (
                              <div className='absolute right-0 top-8 w-32 bg-[#0A0D12] border border-[#181D27] rounded-lg shadow-lg z-30'>
                                <button
                                  onClick={() =>
                                    handleDeleteComment(comment.id.toString())
                                  }
                                  className='w-full px-3 py-2 text-left text-sm text-red-400 hover:bg-[#181D27] rounded-lg transition-colors'
                                >
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Comment Text */}
                      <div className='w-full'>
                        <p className='text-[#FDFDFD] text-xs font-normal leading-6 tracking-[-0.03em]'>
                          {comment.text}
                        </p>
                      </div>

                      {/* Divider */}
                      <div className='w-full h-px bg-[#181D27]' />
                    </div>
                  ))}

                  {/* Load More Trigger - Invisible element for scroll detection */}
                  {hasMore && (
                    <div
                      ref={setLoadMoreTriggerRef}
                      className='w-full h-4 flex items-center justify-center'
                    >
                      {isLoadingMore && (
                        <div className='flex items-center gap-2 text-[#A4A7AE] text-xs'>
                          <Loader2 className='w-3 h-3 animate-spin' />
                          Loading...
                        </div>
                      )}
                    </div>
                  )}

                  {/* Loading More Indicator */}
                  {isLoadingMore && (
                    <div className='flex items-center justify-center w-full py-4'>
                      <div className='flex items-center gap-2 text-[#A4A7AE] text-sm'>
                        <Loader2 className='w-4 h-4 animate-spin' />
                        Loading more comments...
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Mobile Comment Input */}
            <form
              onSubmit={handleSubmitComment}
              className='flex flex-row items-start gap-2 w-full h-12'
            >
              {/* Emoji Button */}
              <div className='relative emoji-picker-container'>
                <button
                  type='button'
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className='flex flex-row justify-center items-center p-3 w-12 h-12 border border-[#181D27] rounded-xl hover:bg-[#181D27] transition-colors'
                >
                  <Smile className='w-7 h-7 text-[#FDFDFD]' strokeWidth={1.5} />
                </button>

                {/* Emoji Picker */}
                {showEmojiPicker && (
                  <div className='absolute bottom-14 left-0 w-[210px] h-[152px] bg-[#0A0D12] border border-[#181D27] rounded-xl p-4 grid grid-cols-6 grid-rows-3 gap-[10px] place-items-center z-20'>
                    {commonEmojis.map((emoji, index) => (
                      <button
                        key={index}
                        type='button'
                        onClick={() => handleEmojiClick(emoji)}
                        className='w-8 h-8 flex items-center justify-center text-lg hover:bg-[#181D27] rounded transition-colors'
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Input Field */}
              <div className='flex flex-col items-start gap-0.5 flex-1 h-12'>
                {/* Input Container */}
                <div
                  className={`relative flex flex-row items-center p-2 gap-2 w-full h-12 bg-[#0A0D12] border rounded-xl ${
                    commentText.trim() ? 'border-[#FDFDFD]' : 'border-[#181D27]'
                  }`}
                >
                  {/* Comment Input */}
                  <Input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder='Add a comment...'
                    className={`flex-1 h-7 bg-transparent border-none text-sm font-medium leading-7 placeholder:text-[#535862] focus:ring-0 focus:border-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none pr-16 ${
                      commentText.trim() ? 'text-[#FDFDFD]' : 'text-[#535862]'
                    }`}
                    disabled={createCommentMutation.isPending}
                  />

                  {/* Post Button */}
                  <Button
                    type='submit'
                    disabled={
                      !commentText.trim() || createCommentMutation.isPending
                    }
                    className={`absolute right-2 w-12 h-7 text-sm font-bold leading-7 tracking-[-0.01em] text-right p-0 ${
                      commentText.trim()
                        ? 'bg-transparent hover:bg-transparent text-[#6936F2]'
                        : 'bg-transparent hover:bg-transparent text-[#535862]'
                    }`}
                  >
                    {createCommentMutation.isPending ? 'Posting...' : 'Post'}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Share Modal */}
      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        url={`${window.location.origin}/post/${post.id}`}
        title={`${
          displayPost.author?.name || displayPost.author?.username || 'User'
        }'s Post`}
        description={displayPost.caption}
        imageUrl={getPostImageUrl(displayPost.imageUrl)}
      />
    </div>
  );
}
