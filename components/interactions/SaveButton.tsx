'use client';

import { useState } from 'react';
import { Bookmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postsApi } from '@/lib/api';
import { toast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';
import { useUpdateSavedPosts } from '@/hooks/useSavedPosts';

interface SaveButtonProps {
  postId: string;
  isSaved: boolean;
  variant?: 'default' | 'ghost';
}

export function SaveButton({
  postId,
  isSaved: initialIsSaved,
  variant = 'ghost',
}: SaveButtonProps) {
  const [isSaved, setIsSaved] = useState(initialIsSaved);
  const queryClient = useQueryClient();
  const { addSavedPost, removeSavedPost } = useUpdateSavedPosts();

  const saveMutation = useMutation({
    mutationFn: async (originalState: boolean) => {
      // Use the original state passed from onMutate, not the optimistically updated state
      const action = originalState ? 'unsave' : 'save';

      const result = originalState
        ? await postsApi.unsavePost(postId)
        : await postsApi.savePost(postId);

      return { result };
    },
    onMutate: async () => {
      // Capture original state before optimistic update
      const originalSavedState = isSaved;
      const newSavedState = !isSaved;

      // Optimistic update
      setIsSaved(newSavedState);

      // Update the saved posts cache immediately using the NEW state
      if (newSavedState) {
        addSavedPost(Number(postId));
      } else {
        removeSavedPost(Number(postId));
      }

      // Return original state for mutationFn and toast logic
      return { originalSavedState };
    },
    onSuccess: (data, variables, context) => {
      // Invalidate queries to sync with server
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['post', postId] });
      queryClient.invalidateQueries({ queryKey: ['saved-posts'] });
      queryClient.invalidateQueries({ queryKey: ['saved-post-ids'] }); // Add this to sync PostCard saved status

      // Force refresh of saved posts to bypass cache
      queryClient.invalidateQueries({ queryKey: ['saved-posts'], exact: true });
      queryClient.refetchQueries({ queryKey: ['saved-posts'] });
      queryClient.refetchQueries({ queryKey: ['saved-post-ids'] }); // Add this too

      // Use the original saved state from onMutate context for toast
      const wasSaved = context?.originalSavedState;
      toast({
        title: wasSaved ? 'Removed from saved' : 'Saved',
        description: wasSaved
          ? 'Post removed from your saved collection'
          : 'Post saved successfully',
      });
    },
    onError: (error: any, variables, context) => {
      // Revert optimistic update on error
      setIsSaved(initialIsSaved);
      // Revert the saved posts cache using the original state
      const wasOriginallySaved = context?.originalSavedState;
      if (wasOriginallySaved) {
        addSavedPost(Number(postId));
      } else {
        removeSavedPost(Number(postId));
      }
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to update save',
        variant: 'destructive',
      });
    },
  });

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    saveMutation.mutate(isSaved); // Pass the current state (before optimistic update)
  };

  return (
    <button
      onClick={handleClick}
      disabled={saveMutation.isPending}
      className='cursor-pointer hover:opacity-80 transition-opacity'
    >
      <Bookmark
        className={cn(
          'w-6 h-6 transition-all',
          isSaved ? 'fill-[#FDFDFD] text-[#FDFDFD]' : 'text-[#FDFDFD] fill-none'
        )}
        strokeWidth={1.5}
      />
    </button>
  );
}
