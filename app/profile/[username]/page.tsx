'use client';

export const dynamic = 'force-dynamic';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { usersApi, followApi } from '@/lib/api';
import { AppLayout } from '@/components/layout/AppLayout';
import { UserAvatar } from '@/components/users/UserAvatar';
import { FollowButton } from '@/components/interactions/FollowButton';
import { Button } from '@/components/ui/button';
import { PostCard, PostCardSkeleton } from '@/components/posts/PostCard';
import { CommentModal } from '@/components/modals/CommentModal';
import { ShareModal } from '@/components/modals/ShareModal';
import { FollowersFollowingModal } from '@/components/modals/FollowersFollowingModal';
import { Loader2, Heart } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import type { PostType } from '@/types';

export default function UserProfilePage() {
  const params = useParams();
  const username = params.username as string;
  const currentUser = useSelector((state: RootState) => state.auth.user);
  const [activeTab, setActiveTab] = useState<'posts' | 'liked'>('posts');
  const [selectedPost, setSelectedPost] = useState<PostType | null>(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);

  const {
    data: userData,
    isLoading,
    error: userError,
  } = useQuery({
    queryKey: ['user', username],
    queryFn: () => usersApi.getUserByUsername(username),
  });

  const { data: postsData } = useQuery({
    queryKey: ['user-posts', username],
    queryFn: () => usersApi.getUserPosts(username),
    enabled: !!userData,
  });

  const { data: likesData } = useQuery({
    queryKey: ['user-likes', username],
    queryFn: () => usersApi.getUserLikes(username),
    enabled: !!userData,
  });

  // Get current user's following list to check if we follow this user
  const { data: myFollowingData } = useQuery({
    queryKey: ['my-following'],
    queryFn: () => followApi.getMyFollowing(),
    enabled: !!currentUser && !!username && currentUser.username !== username,
  });

  // Extract user data from API response
  const user = (userData as any)?.data || userData;

  // Extract posts and likes from API responses
  const posts = postsData?.items || [];
  const likedPosts = likesData?.items || [];

  // Use counts from user data instead of calculating
  const totalLikesReceived = user?.counts?.likes || 0;

  // Check if current user follows this user by looking in my following list
  const followingList = Array.isArray((myFollowingData as any)?.data?.users)
    ? (myFollowingData as any).data.users
    : [];
  const isFollowingUser =
    currentUser && currentUser.username !== username
      ? followingList.some(
          (followedUser: any) => followedUser.username === username
        ) ||
        user?.isFollowing ||
        false
      : false; // Can't follow yourself

  const handleShare = () => {
    if (!user) return;
    setShowShareModal(true);
  };

  const handleTabChange = (tab: 'posts' | 'liked') => {
    setActiveTab(tab);
  };

  const handleImageClick = (post: PostType) => {
    setSelectedPost(post);
    setShowPostModal(true);
  };

  const handleCloseModal = () => {
    setShowPostModal(false);
    setSelectedPost(null);
  };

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

  const isOwnProfile = currentUser?.username === user.username;

  return (
    <AppLayout>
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
                {/* Follow/Edit Profile Button */}
                {isOwnProfile ? (
                  <Link href='/settings' className='flex-1 md:flex-none'>
                    <Button className='w-full md:w-[130px] h-10 md:h-12 border border-[#181D27] bg-transparent text-[#FDFDFD] text-sm md:text-base font-bold leading-7 md:leading-[30px] tracking-[-0.01em] md:tracking-[-0.02em] rounded-full hover:bg-[#181D27] hover:border-[#181D27]'>
                      Edit Profile
                    </Button>
                  </Link>
                ) : (
                  <div className='flex-1 md:flex-none'>
                    <FollowButton
                      username={user.username}
                      userId={user.id}
                      isFollowing={isFollowingUser}
                    />
                  </div>
                )}

                {/* Share Button */}
                <button
                  onClick={handleShare}
                  className='w-10 h-10 md:w-12 md:h-12 border border-[#181D27] rounded-full flex items-center justify-center hover:bg-[#181D27] transition-colors'
                >
                  <Image
                    src='/icons/share-icon.svg'
                    alt='Share'
                    width={24}
                    height={24}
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
                  {user?.counts?.post || 0}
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
                  {user?.counts?.followers || 0}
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
                  {user?.counts?.following || 0}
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
                className={`flex flex-row justify-center items-center px-6 gap-3 flex-1 h-12 border-b-2 transition-colors ${
                  activeTab === 'posts'
                    ? 'border-[#FDFDFD]'
                    : 'border-[#181D27]'
                }`}
              >
                <Image
                  src='/icons/gallery-icon.svg'
                  alt='Gallery'
                  width={24}
                  height={24}
                  className='w-6 h-6'
                />
                <span className='text-[#FDFDFD] text-base font-bold leading-[30px] tracking-[-0.02em]'>
                  Gallery
                </span>
              </button>

              {/* Liked Tab */}
              <button
                onClick={() => handleTabChange('liked')}
                className={`flex flex-row justify-center items-center px-6 gap-3 flex-1 h-12 border-b transition-colors ${
                  activeTab === 'liked'
                    ? 'border-[#FDFDFD]'
                    : 'border-[#181D27]'
                }`}
              >
                <Heart className='w-6 h-6 text-[#A4A7AE]' strokeWidth={1.5} />
                <span className='text-[#A4A7AE] text-base font-medium leading-[30px]'>
                  Liked
                </span>
              </button>
            </div>

            {/* Gallery Images */}
            <div className='grid grid-cols-3 gap-1'>
              {activeTab === 'posts' ? (
                posts.length > 0 ? (
                  posts.map((post: PostType) => (
                    <button
                      key={post.id}
                      onClick={() => handleImageClick(post)}
                      className='group relative aspect-square rounded-md overflow-hidden hover:opacity-90 transition-opacity cursor-pointer bg-black'
                    >
                      {/* Image */}
                      <img
                        src={post.imageUrl}
                        alt={`Post ${post.id}`}
                        className='absolute inset-0 w-full h-full object-contain'
                      />

                      {/* Hover overlay */}
                      <div className='absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors z-10' />

                      {/* Image overlay for better visibility */}
                      <div className='absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity z-20' />
                    </button>
                  ))
                ) : (
                  <div className='col-span-3 text-center py-12'>
                    <p className='text-[#A4A7AE]'>No posts yet</p>
                  </div>
                )
              ) : likedPosts.length > 0 ? (
                likedPosts.map((post: PostType) => (
                  <button
                    key={post.id}
                    onClick={() => handleImageClick(post)}
                    className='group relative aspect-square rounded-md overflow-hidden hover:opacity-90 transition-opacity cursor-pointer bg-black'
                  >
                    {/* Image */}
                    <img
                      src={post.imageUrl}
                      alt={`Post ${post.id}`}
                      className='absolute inset-0 w-full h-full object-contain'
                    />

                    {/* Hover overlay */}
                    <div className='absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors z-10' />

                    {/* Image overlay for better visibility */}
                    <div className='absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity z-20' />
                  </button>
                ))
              ) : (
                <div className='col-span-3 text-center py-12'>
                  <p className='text-[#A4A7AE]'>No liked posts</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Post Modal */}
      {selectedPost && (
        <CommentModal
          isOpen={showPostModal}
          onClose={handleCloseModal}
          post={selectedPost}
        />
      )}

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
        username={username}
      />

      {/* Following Modal */}
      <FollowersFollowingModal
        isOpen={showFollowingModal}
        onClose={() => setShowFollowingModal(false)}
        type='following'
        username={username}
      />
    </AppLayout>
  );
}
