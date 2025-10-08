import { useState, useEffect } from 'react';

// Global state for like status (workaround for backend inconsistency)
export const likeStateMap = new Map<
  number,
  { isLiked: boolean; likesCount: number }
>();

// Custom hook to manage like state globally
export function useGlobalLikeState(
  postId: number,
  initialLikedByMe: boolean,
  initialLikeCount: number
) {
  const [isLiked, setIsLiked] = useState(() => {
    const existing = likeStateMap.get(postId);
    return existing ? existing.isLiked : initialLikedByMe;
  });

  const [likesCount, setLikesCount] = useState(() => {
    const existing = likeStateMap.get(postId);
    return existing ? existing.likesCount : initialLikeCount;
  });

  // Update global state when local state changes
  const updateLikeState = (newIsLiked: boolean, newLikesCount: number) => {
    console.log('🔍 Global state updating:', {
      postId,
      newIsLiked,
      newLikesCount,
      currentIsLiked: isLiked,
      currentLikesCount: likesCount,
    });

    setIsLiked(newIsLiked);
    setLikesCount(newLikesCount);
    likeStateMap.set(postId, {
      isLiked: newIsLiked,
      likesCount: newLikesCount,
    });

    console.log('🔍 Global state map after update:', {
      postId,
      mapValue: likeStateMap.get(postId),
      mapSize: likeStateMap.size,
    });
  };

  // Sync with global state on mount and when global state changes
  useEffect(() => {
    const globalState = likeStateMap.get(postId);
    if (globalState) {
      console.log('🔍 Syncing with global state:', {
        postId,
        globalState,
        currentIsLiked: isLiked,
        currentLikesCount: likesCount,
        willUpdate:
          globalState.isLiked !== isLiked ||
          globalState.likesCount !== likesCount,
      });

      // Always sync with global state if it exists
      if (
        globalState.isLiked !== isLiked ||
        globalState.likesCount !== likesCount
      ) {
        console.log('🔍 Force updating local state:', {
          postId,
          from: { isLiked, likesCount },
          to: {
            isLiked: globalState.isLiked,
            likesCount: globalState.likesCount,
          },
        });
        setIsLiked(globalState.isLiked);
        setLikesCount(globalState.likesCount);
      }
    }
  }, [postId, isLiked, likesCount]);

  return {
    isLiked,
    likesCount,
    updateLikeState,
  };
}
