import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store';

// Helper function to get liked posts from localStorage
const getLikedPostsFromStorage = (): number[] => {
  try {
    const liked = localStorage.getItem('liked-posts');
    const parsed = liked ? JSON.parse(liked) : [];
    return parsed;
  } catch (e) {
    return [];
  }
};

// Helper function to save liked posts to localStorage
const saveLikedPostsToStorage = (likedPosts: number[]) => {
  try {
    localStorage.setItem('liked-posts', JSON.stringify(likedPosts));
  } catch (e) {
    // Silent fail
  }
};

export function usePostLikes(
  postId: number,
  initialLikedByMe: boolean,
  initialLikeCount: number
) {
  // Trust the API data completely
  const [isLiked, setIsLiked] = useState(initialLikedByMe);
  const [likesCount, setLikesCount] = useState(initialLikeCount);
  const currentUser = useSelector((state: RootState) => state.auth.user);

  // Update state when props change (e.g., when feed data updates)
  useEffect(() => {
    console.log('🔍 usePostLikes updating state:', {
      postId,
      initialLikedByMe,
      initialLikeCount,
      currentIsLiked: isLiked,
      currentLikesCount: likesCount,
      willUpdate:
        initialLikedByMe !== isLiked || initialLikeCount !== likesCount,
    });
    setIsLiked(initialLikedByMe);
    setLikesCount(initialLikeCount);
  }, [initialLikedByMe, initialLikeCount]);

  // Update localStorage when like state changes (for optimistic updates)
  const updateLikeState = (newIsLiked: boolean, newLikesCount: number) => {
    console.log('🔍 updateLikeState called:', {
      postId,
      newIsLiked,
      newLikesCount,
      currentIsLiked: isLiked,
      currentLikesCount: likesCount,
    });

    setIsLiked(newIsLiked);
    setLikesCount(newLikesCount);

    // Update localStorage for optimistic updates
    const likedPosts = getLikedPostsFromStorage();
    if (newIsLiked && !likedPosts.includes(postId)) {
      saveLikedPostsToStorage([...likedPosts, postId]);
    } else if (!newIsLiked && likedPosts.includes(postId)) {
      saveLikedPostsToStorage(likedPosts.filter((id) => id !== postId));
    }
  };

  return {
    isLiked,
    likesCount,
    updateLikeState,
    // Helper to check if current user liked this post
    currentUserLiked: currentUser && isLiked,
  };
}
