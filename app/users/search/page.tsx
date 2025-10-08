'use client';

export const dynamic = 'force-dynamic';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { usersApi } from '@/lib/api';
import { AppLayout } from '@/components/layout/AppLayout';
import { Input } from '@/components/ui/input';
import { UserChip } from '@/components/users/UserChip';
import { Search, Loader2 } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';
import type { UserType } from '@/types';

export default function SearchUsersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, 500);

  const { data: users, isLoading } = useQuery({
    queryKey: ['search-users', debouncedQuery],
    queryFn: () => usersApi.searchUsers(debouncedQuery),
    enabled: debouncedQuery.length > 0,
  });

  return (
    <AppLayout>
      <div className='max-w-2xl mx-auto px-4'>
        <div className='bg-white rounded-lg border p-6'>
          <h1 className='text-2xl font-bold mb-6'>Search Users</h1>

          <div className='relative mb-6'>
            <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground' />
            <Input
              type='text'
              placeholder='Search by username or name...'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className='pl-10'
            />
          </div>

          {isLoading ? (
            <div className='flex justify-center py-12'>
              <Loader2 className='h-6 w-6 animate-spin' />
            </div>
          ) : searchQuery && users ? (
            <div className='space-y-2'>
              {users.length === 0 ? (
                <p className='text-center text-muted-foreground py-12'>
                  No users found
                </p>
              ) : (
                users.map((user: UserType) => (
                  <UserChip key={user.id} user={user} showBio />
                ))
              )}
            </div>
          ) : (
            <p className='text-center text-muted-foreground py-12'>
              Start typing to search for users
            </p>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
