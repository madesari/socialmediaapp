import { useQuery, useQueryClient } from '@tanstack/react-query';
import { savesApi } from '@/lib/api';

// Helper function to get saved posts from localStorage
const getSavedPostsFromStorage = (): number[] => {
  try {
    const saved = localStorage.getItem('saved-posts');
    const parsed = saved ? JSON.parse(saved) : [];
    return parsed;
  } catch (e) {
    return [];
  }
};

export function useSavedPosts() {
  return useQuery({
    queryKey: ['saved-post-ids'],
    queryFn: () => {
      // Try API first, but fall back to localStorage immediately
      return savesApi
        .getSavedPostIds()
        .then((data) => {
          return data;
        })
        .catch((error) => {
          return getSavedPostsFromStorage();
        });
    },
    staleTime: 0, // Force fresh fetch every time
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: false, // Don't retry on failure
    refetchOnMount: true, // Always refetch when component mounts
    refetchOnWindowFocus: true, // Refetch when window gains focus
    initialData: getSavedPostsFromStorage(), // Start with localStorage data
  });
}

export function useIsPostSaved(postId: number) {
  const { data: savedPostIds, isLoading } = useSavedPosts();

  // If still loading, return false to avoid flickering
  if (isLoading) return false;

  // The data should always be available (either from API or localStorage fallback)
  const isSaved = savedPostIds?.includes(postId) || false;

  return isSaved;
}

// Hook to manually update saved post IDs cache
export function useUpdateSavedPosts() {
  const queryClient = useQueryClient();

  const addSavedPost = (postId: number) => {
    queryClient.setQueryData(
      ['saved-post-ids'],
      (oldData: number[] | undefined) => {
        if (!oldData) return [postId];
        if (oldData.includes(postId)) return oldData;
        const newData = [...oldData, postId];
        return newData;
      }
    );

    // Also update localStorage as fallback
    try {
      const localSavedPosts = localStorage.getItem('saved-posts');
      const parsed = localSavedPosts ? JSON.parse(localSavedPosts) : [];
      if (!parsed.includes(postId)) {
        const newLocalData = [...parsed, postId];
        localStorage.setItem('saved-posts', JSON.stringify(newLocalData));
      }
    } catch (e) {
      // Silent fail
    }
  };

  const removeSavedPost = (postId: number) => {
    queryClient.setQueryData(
      ['saved-post-ids'],
      (oldData: number[] | undefined) => {
        if (!oldData) return [];
        return oldData.filter((id) => id !== postId);
      }
    );

    // Also update localStorage as fallback
    try {
      const localSavedPosts = localStorage.getItem('saved-posts');
      const parsed = localSavedPosts ? JSON.parse(localSavedPosts) : [];
      localStorage.setItem(
        'saved-posts',
        JSON.stringify(parsed.filter((id: number) => id !== postId))
      );
    } catch (e) {
      // Silent fail
    }
  };

  return { addSavedPost, removeSavedPost };
}
