'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { commentsApi } from '@/lib/api';
import { toast } from '@/components/ui/use-toast';
import { Send } from 'lucide-react';

interface CommentComposerProps {
  postId: number;
  placeholder?: string;
}

export function CommentComposer({
  postId,
  placeholder = 'Add a comment...',
}: CommentComposerProps) {
  const [content, setContent] = useState('');
  const queryClient = useQueryClient();

  const commentMutation = useMutation({
    mutationFn: (content: string) => commentsApi.createComment(postId, content),
    onSuccess: () => {
      setContent('');
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
      queryClient.invalidateQueries({ queryKey: ['post', postId] });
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    commentMutation.mutate(content);
  };

  return (
    <form onSubmit={handleSubmit} className='flex gap-2'>
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={placeholder}
        className='min-h-[60px] resize-none'
        disabled={commentMutation.isPending}
      />
      <Button
        type='submit'
        size='icon'
        disabled={!content.trim() || commentMutation.isPending}
      >
        <Send className='h-4 w-4' />
      </Button>
    </form>
  );
}
