# Social Media Frontend MVP

A modern social media application built with Next.js 14+, TypeScript, and a comprehensive tech stack.

## 🚀 Tech Stack

- **Framework:** Next.js 14+ with App Router
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS (mobile-first responsive design)
- **UI Components:** shadcn/ui with Radix UI primitives
- **State Management:**
  - Redux Toolkit for client UI state
  - TanStack Query v5 for server state
- **Form Validation:** React Hook Form + Zod
- **Date Formatting:** Day.js with relative time
- **HTTP Client:** Axios
- **Optimistic UI:** Built-in with TanStack Query mutations

## 📁 Project Structure

```
socialmediaapp/
├── app/                    # Next.js App Router pages
│   ├── feed/              # Main feed page
│   ├── posts/[id]/        # Post detail with comments
│   ├── profile/[username]/ # Public user profiles
│   ├── me/                # Private profile pages
│   │   ├── followers/
│   │   ├── following/
│   │   ├── likes/
│   │   └── saved/
│   ├── users/search/      # User search
│   ├── login/             # Authentication
│   └── register/
├── components/
│   ├── ui/                # shadcn/ui base components
│   ├── posts/             # PostCard, CreatePost, CommentComposer
│   ├── users/             # UserAvatar, UserChip
│   ├── interactions/      # LikeButton, SaveButton, FollowButton
│   ├── layout/            # Navbar, AppLayout
│   └── auth/              # AuthGuard
├── lib/
│   ├── api.ts             # API service layer
│   ├── utils.ts           # Utility functions
│   └── providers.tsx      # Redux & React Query providers
├── store/                 # Redux slices
├── hooks/                 # Custom hooks (useAuth, useDebounce)
└── types/                 # TypeScript type definitions
```

## 🔧 Setup & Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd socialmediaapp
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env.local` file in the root:

   ```env
   NEXT_PUBLIC_API_URL=https://socialmediaapi-production-fc0e.up.railway.app
   ```

4. **Run development server**

   ```bash
   npm run dev
   ```

5. **Open in browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🌟 Features Implemented

### Authentication & Session

- ✅ User registration with validation
- ✅ User login with JWT token
- ✅ Token persistence in localStorage
- ✅ Protected routes with AuthGuard
- ✅ Automatic token injection in API requests
- ✅ Auto-redirect on 401 errors

### Feed & Posts

- ✅ Infinite scroll feed with Load More
- ✅ Create post with image URL and caption
- ✅ Post detail page with full comments
- ✅ Delete own posts (owner only)
- ✅ Loading skeletons and empty states

### Interactions (Optimistic UI)

- ✅ Like/Unlike posts (idempotent, immediate UI update)
- ✅ Save/Unsave posts (bookmarks)
- ✅ Comment on posts with real-time updates
- ✅ Delete own comments
- ✅ Counter updates after actions

### User Profiles

- ✅ Public user profiles with posts/likes tabs
- ✅ Private profile (/me) with posts/saved/liked tabs
- ✅ User stats (posts, followers, following counts)
- ✅ Follow/Unfollow users with optimistic updates

### Social Features

- ✅ User search with debounced input
- ✅ Followers/Following lists (public & private)
- ✅ My Likes page
- ✅ My Saved posts page

### UI/UX

- ✅ Responsive design (mobile-first, desktop-optimized)
- ✅ Bottom navigation for mobile
- ✅ Top navbar for desktop
- ✅ Toast notifications for all actions
- ✅ Loading states throughout
- ✅ Empty states with helpful messages
- ✅ Error handling with retry options

## 🎯 API Endpoints

All endpoints are implemented with proper error handling:

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### User Management

- `GET /api/me` - Get current user profile
- `PATCH /api/me` - Update profile
- `GET /api/users/search?q=query` - Search users
- `GET /api/users/{username}` - Get public profile
- `GET /api/users/{username}/posts` - User's posts
- `GET /api/users/{username}/likes` - User's liked posts

### Feed & Posts

- `GET /api/feed` - Get feed (paginated)
- `POST /api/posts` - Create post
- `GET /api/posts/{id}` - Get post detail
- `DELETE /api/posts/{id}` - Delete post

### Interactions

- `POST /api/posts/{id}/like` - Like post
- `DELETE /api/posts/{id}/like` - Unlike post
- `POST /api/posts/{id}/save` - Save post
- `DELETE /api/posts/{id}/save` - Unsave post

### Comments

- `GET /api/posts/{id}/comments` - Get comments
- `POST /api/posts/{id}/comments` - Create comment
- `DELETE /api/comments/{id}` - Delete comment

### Follow System

- `POST /api/follow/{username}` - Follow user
- `DELETE /api/follow/{username}` - Unfollow user
- `GET /api/users/{username}/followers` - Get followers
- `GET /api/users/{username}/following` - Get following
- `GET /api/me/followers` - My followers
- `GET /api/me/following` - My following

## 🔄 Optimistic UI Pattern

All social interactions (like, save, follow) use optimistic updates:

```typescript
const likeMutation = useMutation({
  mutationFn: () => (isLiked ? unlikePost() : likePost()),
  onMutate: () => {
    // Immediate UI update
    setIsLiked(!isLiked);
    setCount((prev) => (isLiked ? prev - 1 : prev + 1));
  },
  onSuccess: () => {
    // Sync with server
    queryClient.invalidateQueries(['feed']);
  },
  onError: () => {
    // Revert on error
    setIsLiked(initialIsLiked);
    setCount(initialCount);
  },
});
```

## 🎨 Reusable Components

### Core Components

- **PostCard** - Used in feed, profiles, and search results
- **UserAvatar** - Consistent avatar display everywhere
- **UserChip** - User info with avatar, name, username
- **LikeButton** - Reusable like interaction with count
- **SaveButton** - Bookmark posts
- **FollowButton** - Follow/Unfollow with optimistic update
- **CommentComposer** - Consistent comment input

### Layout Components

- **AppLayout** - Main layout with navbar and auth guard
- **Navbar** - Responsive navigation (desktop top, mobile bottom)
- **AuthGuard** - Protects private routes

## 📱 Responsive Design

- Mobile-first approach with Tailwind breakpoints
- Single codebase for all screen sizes
- Bottom navigation on mobile, top navbar on desktop
- Touch-friendly interactive elements (min 44px)
- Responsive grid layouts for post galleries

## 🛡️ Edge Cases Handled

- Missing/broken images with avatar fallbacks
- Authentication redirects on token expiry
- Rate limit errors with toast notifications
- Owner-only actions properly protected
- Empty states for all list views
- Loading skeletons during data fetching
- Debounced search to reduce API calls
- Idempotent like/follow/save actions

## 🚦 Getting Started Guide

1. **Register an account** at `/register`
2. **Login** at `/login`
3. **Create a post** using the + button in the navbar
4. **Browse feed** at `/feed`
5. **Search users** at `/users/search`
6. **Follow users** and interact with posts
7. **View your profile** at `/me`

## 📦 Running the Application

```bash
# Run development server (recommended)
npm run dev

# The app will be available at http://localhost:3000
```

**Note:** This MVP is optimized for development mode. All pages are client-side rendered with authentication guards, which works perfectly in development. Production builds may require additional configuration for static optimization.

## 👨‍💻 Development

Built following the social media MVP patterns with:

- Strict TypeScript for type safety
- Optimistic UI for instant feedback
- Component reusability throughout
- Comprehensive error handling
- Responsive design best practices
