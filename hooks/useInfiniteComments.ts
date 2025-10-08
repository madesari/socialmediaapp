import { useInfiniteQuery } from '@tanstack/react-query';
import { commentsApi } from '@/lib/api';
import type { CommentType } from '@/types';

export function useInfiniteComments(postId: number, enabled = true) {
  return useInfiniteQuery({
    queryKey: ['comments', postId],
    queryFn: ({ pageParam = 1 }) =>
      commentsApi.getComments(postId, pageParam, 10),
    enabled,
    getNextPageParam: (lastPage) => {
      // Check if there are more pages to load
      if (lastPage.pagination) {
        const { page, totalPages, total, limit } = lastPage.pagination;

        // If we have less items than the limit, we've reached the end
        if (lastPage.items.length < limit) {
          return undefined;
        }

        // If page is less than totalPages, there are more pages
        if (page < totalPages) {
          return page + 1;
        }

        return undefined;
      }

      // If no pagination info, this means the API returned all comments at once
      // We should not try to load more pages
      return undefined;
    },
    initialPageParam: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Helper hook to get all comments as a flat array
export function useAllComments(postId: number, enabled = true) {
  const query = useInfiniteComments(postId, enabled);

  const allComments = query.data?.pages.flatMap((page) => page.items) ?? [];

  return {
    ...query,
    comments: allComments,
    hasMore: query.hasNextPage,
    loadMore: query.fetchNextPage,
    isLoadingMore: query.isFetchingNextPage,
  };
}
