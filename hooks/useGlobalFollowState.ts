import { useState, useEffect } from 'react';

// Global state for follow status (similar to like state)
export const followStateMap = new Map<number, boolean>();

// Load follow state from localStorage
const loadFollowState = (): Set<number> => {
  if (typeof window === 'undefined') return new Set();
  try {
    const stored = localStorage.getItem('followingUsers');
    return stored ? new Set(JSON.parse(stored)) : new Set();
  } catch {
    return new Set();
  }
};

// Save follow state to localStorage
const saveFollowState = (followingUsers: Set<number>) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('followingUsers', JSON.stringify([...followingUsers]));
  } catch {
    // Ignore localStorage errors
  }
};

// Initialize global state from localStorage
const initializeFollowState = () => {
  const followingUsers = loadFollowState();
  followingUsers.forEach((userId) => {
    followStateMap.set(userId, true);
  });
};

// Initialize on module load
initializeFollowState();

// Custom hook to manage follow state globally
export function useGlobalFollowState(
  userId: number,
  initialFollowing: boolean = false
) {
  const [isFollowing, setIsFollowing] = useState(() => {
    const existing = followStateMap.get(userId);
    return existing !== undefined ? existing : initialFollowing;
  });

  // Update global state when local state changes
  const updateFollowState = (newIsFollowing: boolean) => {
    setIsFollowing(newIsFollowing);
    followStateMap.set(userId, newIsFollowing);

    // Update localStorage
    const followingUsers = new Set<number>();
    followStateMap.forEach((isFollowing, userId) => {
      if (isFollowing) {
        followingUsers.add(userId);
      }
    });
    saveFollowState(followingUsers);
  };

  // Sync with global state on mount
  useEffect(() => {
    const globalState = followStateMap.get(userId);
    if (globalState !== undefined) {
      setIsFollowing(globalState);
    }
  }, [userId]);

  return {
    isFollowing,
    updateFollowState,
  };
}
