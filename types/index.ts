// User Types
export interface UserType {
  id: number;
  username: string;
  email: string;
  name: string;
  bio?: string;
  avatarUrl?: string;
  phone?: string;
  followersCount?: number;
  followingCount?: number;
  postsCount?: number;
  isFollowing?: boolean;
  // New follow status fields from updated API
  isFollowedByMe?: boolean;
  isMe?: boolean;
  followsMe?: boolean;
  createdAt: string;
}

export interface UserProfileType extends UserType {
  followersCount: number;
  followingCount: number;
  postsCount: number;
}

// Post Types
export interface PostType {
  id: number;
  caption: string;
  imageUrl: string;
  author: UserType;
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
  isSaved: boolean;
  createdAt: string;
  updatedAt: string;
}

// Comment Types
export interface CommentType {
  id: number;
  text: string;
  author: UserType;
  postId: number;
  createdAt: string;
  updatedAt: string;
}

// Auth Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  username: string;
  email: string;
  name: string;
  password: string;
  phone?: string;
}

export interface AuthResponse {
  token: string;
  user: UserType;
}

// API Response Types
export interface PaginatedResponse<T> {
  items: T[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}
