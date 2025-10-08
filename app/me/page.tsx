'use client';

export const dynamic = 'force-dynamic';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { usersApi, likesApi, savesApi } from '@/lib/api';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProfileNavbar } from '@/components/layout/ProfileNavbar';
import { UserAvatar } from '@/components/users/UserAvatar';
import { Button } from '@/components/ui/button';
import { PostCard, PostCardSkeleton } from '@/components/posts/PostCard';
import { SavedPostsGrid } from '@/components/posts/SavedPostsGrid';
import { ShareModal } from '@/components/modals/ShareModal';
import { FollowersFollowingModal } from '@/components/modals/FollowersFollowingModal';
import { Loader2, Bookmark } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { PostType } from '@/types';

export default function MyProfilePage() {
  const [activeTab, setActiveTab] = useState<'posts' | 'saved'>('posts');
  const [showShareModal, setShowShareModal] = useState(false);
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);

  const {
    data: userData,
    isLoading,
    error: userError,
  } = useQuery({
    queryKey: ['me'],
    queryFn: usersApi.getMe,
  });

  // Extract user profile and stats from API response
  const user = userData?.profile || userData;
  const stats = userData?.stats;

  const handleShare = () => {
    if (!user) return;
    setShowShareModal(true);
  };

  const handleTabChange = (tab: 'posts' | 'saved') => {
    setActiveTab(tab);
  };

  const { data: postsData, isLoading: postsLoading } = useQuery({
    queryKey: ['my-posts'],
    queryFn: () => usersApi.getUserPosts(user?.username || ''),
    enabled: !!user?.username,
  });

  // Use stats from API instead of calculating
  const posts = postsData?.items || [];
  const totalLikesReceived = stats?.likes || 0;

  const {
    data: savedData,
    isLoading: savedLoading,
    error: savedError,
  } = useQuery({
    queryKey: ['saved-posts'],
    queryFn: () => savesApi.getMySavedPosts(1, undefined, 50),
    enabled: !!user,
  });

  if (isLoading) {
    return (
      <AppLayout>
        <div className='w-full bg-black min-h-screen'>
          <div className='flex justify-center pt-[120px]'>
            <Loader2 className='h-8 w-8 animate-spin text-white' />
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!user) {
    return (
      <AppLayout>
        <div className='w-full bg-black min-h-screen'>
          <div className='text-center pt-[120px]'>
            <p className='text-[#A4A7AE]'>User not found</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  const savedPosts = savedData?.items || [];

  return (
    <AppLayout>
      {/* Mobile Profile Navbar */}
      {user && <ProfileNavbar user={user} />}

      <div className='w-full bg-black min-h-screen'>
        {/* Profile Container - Responsive: 361px mobile, 812px desktop */}
        <div className='w-full max-w-[361px] md:max-w-[600px] lg:max-w-[800px] xl:max-w-[900px] mx-auto pt-20 md:pt-[120px] px-1 md:px-4 flex flex-col gap-4'>
          {/* Profile Section */}
          <div className='flex flex-col gap-4'>
            {/* Header */}
            <div className='flex flex-col gap-3 md:gap-0 relative'>
              {/* User Info Container - Mobile: Centered, Desktop: Left aligned */}
              <div className='flex flex-row items-center md:items-end gap-3 md:gap-5'>
                {/* Avatar */}
                <UserAvatar user={user} size='xl' className='w-16 h-16' />

                {/* User Info */}
                <div className='flex flex-col'>
                  {/* Name */}
                  <div className='text-[#FDFDFD] text-sm md:text-base font-bold leading-7 md:leading-[30px] tracking-[-0.01em] md:tracking-[-0.02em]'>
                    {user.name || user.username}
                  </div>
                  {/* Username */}
                  <div className='text-[#FDFDFD] text-sm md:text-base font-normal leading-7 md:leading-[30px] tracking-[-0.02em]'>
                    @{user.username}
                  </div>
                </div>
              </div>

              {/* Actions Container */}
              <div className='flex flex-row items-center gap-3 w-full md:w-auto md:absolute md:right-0 md:top-0'>
                {/* Edit Profile Button */}
                <Link href='/settings' className='flex-1 md:flex-none'>
                  <Button className='w-full md:w-[130px] h-10 md:h-12 border border-[#181D27] bg-transparent text-[#FDFDFD] text-sm md:text-base font-bold leading-7 md:leading-[30px] tracking-[-0.01em] md:tracking-[-0.02em] rounded-full hover:bg-[#181D27] hover:border-[#181D27]'>
                    Edit Profile
                  </Button>
                </Link>

                {/* Share Button */}
                <button
                  onClick={handleShare}
                  className='w-10 h-10 md:w-12 md:h-12 border border-[#181D27] rounded-full flex items-center justify-center hover:bg-[#181D27] transition-colors'
                >
                  <Image
                    src='/icons/share-icon.svg'
                    alt='Share'
                    width={20}
                    height={20}
                    className='w-5 h-5 md:w-6 md:h-6'
                  />
                </button>
              </div>
            </div>

            {/* Bio Text */}
            {user.bio && (
              <div className='text-[#FDFDFD] text-sm md:text-base font-normal leading-7 md:leading-[30px] tracking-[-0.02em] w-full'>
                {user.bio}
              </div>
            )}

            {/* Stats Container */}
            <div className='flex flex-row items-center gap-6 md:gap-0 justify-between'>
              {/* Posts Stat */}
              <div className='flex flex-col items-center gap-[2px] flex-1'>
                <div className='text-[#FDFDFD] text-lg md:text-xl font-bold leading-8 md:leading-[34px] text-center tracking-[-0.03em] md:tracking-[-0.02em]'>
                  {stats?.posts || user?.postsCount || 0}
                </div>
                <div className='text-[#A4A7AE] text-xs md:text-base font-normal leading-4 md:leading-[30px] text-center'>
                  Posts
                </div>
              </div>

              {/* Divider */}
              <div className='w-px h-[50px] md:h-[66px] bg-[#181D27]'></div>

              {/* Followers Stat */}
              <button
                onClick={() => setShowFollowersModal(true)}
                className='flex flex-col items-center gap-[2px] flex-1 hover:opacity-80 transition-opacity'
              >
                <div className='text-[#FDFDFD] text-lg md:text-xl font-bold leading-8 md:leading-[34px] text-center tracking-[-0.03em] md:tracking-[-0.02em]'>
                  {stats?.followers || user?.followersCount || 0}
                </div>
                <div className='text-[#A4A7AE] text-xs md:text-base font-normal leading-4 md:leading-[30px] text-center'>
                  Followers
                </div>
              </button>

              {/* Divider */}
              <div className='w-px h-[50px] md:h-[66px] bg-[#181D27]'></div>

              {/* Following Stat */}
              <button
                onClick={() => setShowFollowingModal(true)}
                className='flex flex-col items-center gap-[2px] flex-1 hover:opacity-80 transition-opacity'
              >
                <div className='text-[#FDFDFD] text-lg md:text-xl font-bold leading-8 md:leading-[34px] text-center tracking-[-0.03em] md:tracking-[-0.02em]'>
                  {stats?.following || user?.followingCount || 0}
                </div>
                <div className='text-[#A4A7AE] text-xs md:text-base font-normal leading-4 md:leading-[30px] text-center'>
                  Following
                </div>
              </button>

              {/* Divider */}
              <div className='w-px h-[50px] md:h-[66px] bg-[#181D27]'></div>

              {/* Likes Stat */}
              <div className='flex flex-col items-center gap-[2px] flex-1'>
                <div className='text-[#FDFDFD] text-lg md:text-xl font-bold leading-8 md:leading-[34px] text-center tracking-[-0.03em] md:tracking-[-0.02em]'>
                  {totalLikesReceived}
                </div>
                <div className='text-[#A4A7AE] text-xs md:text-base font-normal leading-4 md:leading-[30px] text-center'>
                  Likes
                </div>
              </div>
            </div>
          </div>

          {/* Gallery Tabs */}
          <div className='flex flex-col gap-6'>
            {/* Tab Headers */}
            <div className='flex flex-row items-center w-full'>
              {/* Gallery Tab */}
              <button
                onClick={() => handleTabChange('posts')}
                className={`flex-1 flex flex-row justify-center items-center gap-2 md:gap-3 h-12 border-b-2 ${
                  activeTab === 'posts'
                    ? 'border-[#FDFDFD]'
                    : 'border-[#181D27]'
                }`}
              >
                <Image
                  src='/icons/gallery-icon.svg'
                  alt='Gallery'
                  width={20}
                  height={20}
                  className='w-5 h-5 md:w-6 md:h-6'
                  style={{
                    filter:
                      activeTab === 'posts'
                        ? 'none'
                        : 'brightness(0) saturate(100%) invert(65%) sepia(11%) saturate(297%) hue-rotate(183deg) brightness(95%) contrast(88%)',
                  }}
                />
                <span
                  className={`text-sm md:text-base text-center tracking-[-0.01em] md:tracking-[-0.02em] ${
                    activeTab === 'posts'
                      ? 'text-[#FDFDFD] font-bold'
                      : 'text-[#A4A7AE] font-medium'
                  }`}
                >
                  Gallery
                </span>
              </button>

              {/* Saved Tab */}
              <button
                onClick={() => handleTabChange('saved')}
                className={`flex-1 flex flex-row justify-center items-center gap-2 md:gap-3 h-12 border-b-2 ${
                  activeTab === 'saved'
                    ? 'border-[#FDFDFD]'
                    : 'border-[#181D27]'
                }`}
              >
                <Bookmark
                  className={`w-5 h-5 md:w-6 md:h-6 ${
                    activeTab === 'saved' ? 'text-[#FDFDFD]' : 'text-[#A4A7AE]'
                  }`}
                  strokeWidth={1.5}
                />
                <span
                  className={`text-sm md:text-base text-center ${
                    activeTab === 'saved'
                      ? 'text-[#FDFDFD] font-bold'
                      : 'text-[#A4A7AE] font-medium'
                  }`}
                >
                  Saved
                </span>
              </button>
            </div>

            {/* Tab Content */}
            {activeTab === 'saved' ? (
              <SavedPostsGrid posts={savedPosts} isLoading={savedLoading} />
            ) : (
              <SavedPostsGrid posts={posts} isLoading={postsLoading} />
            )}
          </div>
        </div>
      </div>

      {/* Share Modal */}
      {user && (
        <ShareModal
          isOpen={showShareModal}
          onClose={() => setShowShareModal(false)}
          url={window.location.href}
          title={`${user.name || user.username}'s Profile`}
          description={`Check out ${
            user.name || user.username
          }'s profile on Sociality!`}
        />
      )}

      {/* Followers Modal */}
      <FollowersFollowingModal
        isOpen={showFollowersModal}
        onClose={() => setShowFollowersModal(false)}
        type='followers'
      />

      {/* Following Modal */}
      <FollowersFollowingModal
        isOpen={showFollowingModal}
        onClose={() => setShowFollowingModal(false)}
        type='following'
      />
    </AppLayout>
  );
}
