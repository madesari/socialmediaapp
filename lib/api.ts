import axios, { AxiosError } from 'axios';
import type {
  AuthResponse,
  LoginCredentials,
  RegisterCredentials,
  UserType,
  UserProfileType,
  PostType,
  CommentType,
  PaginatedResponse,
} from '@/types';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  'https://socialmediaapi-production-fc0e.up.railway.app';

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token && token !== 'undefined' && token !== 'null') {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  // Remove Content-Type header for FormData to let browser set it with boundary
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        const currentPath = window.location.pathname;
        // Don't redirect if we're already on public pages
        if (
          currentPath === '/' ||
          currentPath === '/login' ||
          currentPath === '/register'
        ) {
          // Just clear the token silently, don't redirect
          localStorage.removeItem('token');
          return Promise.reject(error);
        }

        // Only redirect to login page for protected pages
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ============= AUTH API =============
export const authApi = {
  register: (data: RegisterCredentials) =>
    api.post('/auth/register', data).then((res) => {
      // Handle the wrapped response format
      if ((res.data as any).success && (res.data as any).data) {
        return (res.data as any).data;
      }
      return res.data;
    }),

  login: (data: LoginCredentials) =>
    api.post('/auth/login', data).then((res) => {
      // Handle the wrapped response format
      if ((res.data as any).success && (res.data as any).data) {
        return (res.data as any).data;
      }
      return res.data;
    }),
};

// ============= USERS API =============
export const usersApi = {
  getMe: () => {
    return api.get('/me').then((res) => {
      // Return the full response to access both profile and stats
      if ((res.data as any).success && (res.data as any).data) {
        return (res.data as any).data;
      }
      return res.data;
    });
  },

  updateMe: (formData: FormData) =>
    api.patch<UserType>('/me', formData).then((res) => res.data),

  searchUsers: (query: string) =>
    api.get('/users/search', { params: { q: query } }).then((res) => {
      // Extract users array from nested response
      return (res.data as any).data?.users || res.data.users || [];
    }),

  getUserByUsername: (username: string) =>
    api.get(`/users/${username}`).then((res) => res.data),

  getUserPosts: (username: string, page = 1) =>
    api
      .get<PaginatedResponse<PostType>>(`/users/${username}/posts`, {
        params: { page },
      })
      .then((res) => {
        // Handle both old and new API response formats
        if (res.data.items) {
          return res.data; // New format with items
        } else if ((res.data as any).data && (res.data as any).data.posts) {
          // Old format - convert to new format
          return {
            items: (res.data as any).data.posts,
            pagination: (res.data as any).pagination,
          };
        } else if ((res.data as any).posts) {
          // Another old format
          return {
            items: (res.data as any).posts,
            pagination: (res.data as any).pagination,
          };
        }
        return res.data;
      }),

  getUserLikes: (username: string, page = 1) =>
    api
      .get<PaginatedResponse<PostType>>(`/users/${username}/likes`, {
        params: { page },
      })
      .then((res) => {
        // Handle both old and new API response formats
        if (res.data.items) {
          return res.data; // New format with items
        } else if ((res.data as any).data && (res.data as any).data.posts) {
          // Old format - convert to new format
          return {
            items: (res.data as any).data.posts,
            pagination: (res.data as any).pagination,
          };
        } else if ((res.data as any).posts) {
          // Another old format
          return {
            items: (res.data as any).posts,
            pagination: (res.data as any).pagination,
          };
        }
        return res.data;
      }),
};

// ============= POSTS API =============
export const postsApi = {
  getFeed: (page = 1) =>
    api
      .get<PaginatedResponse<PostType>>('/feed', { params: { page } })
      .then((res) => {
        // Handle the nested data structure from the API
        if ((res.data as any).success && (res.data as any).data) {
          // API returns {success: true, data: {items: [...], pagination: {...}}}
          return (res.data as any).data;
        } else if (res.data.items) {
          return res.data; // Direct format with items
        } else if ((res.data as any).data && (res.data as any).data.posts) {
          // Old format - convert to new format
          return {
            items: (res.data as any).data.posts,
            pagination: (res.data as any).pagination,
          };
        } else if ((res.data as any).posts) {
          // Another old format
          return {
            items: (res.data as any).posts,
            pagination: (res.data as any).pagination,
          };
        }
        return res.data;
      }),

  getPost: (id: string) =>
    api.get<PostType>(`/posts/${id}`).then((res) => res.data),

  createPost: (formData: FormData) =>
    api
      .post<PostType>('/posts', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      .then((res) => res.data),

  updatePost: (id: string, data: { caption: string }) =>
    api.put(`/posts/${id}`, data).then((res) => res.data),

  deletePost: (id: string) =>
    api.delete(`/posts/${id}`).then((res) => res.data),

  likePost: (id: string) =>
    api.post(`/posts/${id}/like`).then((res) => res.data),

  unlikePost: (id: string) =>
    api.delete(`/posts/${id}/like`).then((res) => res.data),

  getPostLikes: (id: string, page = 1, limit = 20) =>
    api.get(`/posts/${id}/likes`, { params: { page, limit } }).then((res) => {
      // Handle both old and new API response formats
      if ((res.data as any).data && (res.data as any).data.users) {
        return { users: (res.data as any).data.users };
      } else if (res.data.users) {
        return { users: res.data.users };
      } else if (res.data.items) {
        return { users: res.data.items };
      } else if (Array.isArray(res.data)) {
        return { users: res.data };
      } else {
        return { users: [] };
      }
    }),

  savePost: (id: string) =>
    api.post(`/posts/${id}/save`).then((res) => res.data),

  unsavePost: (id: string) =>
    api.delete(`/posts/${id}/save`).then((res) => res.data),
};

// ============= COMMENTS API =============
export const commentsApi = {
  getComments: (postId: number, page = 1, limit = 10) => {
    return api
      .get<PaginatedResponse<CommentType>>(`/posts/${postId}/comments`, {
        params: { page, limit },
      })
      .then((res) => {
        // Handle both old and new API response formats
        if (res.data.items) {
          return res.data; // New format with items
        } else if ((res.data as any).data && (res.data as any).data.comments) {
          // Old format - convert to new format
          return {
            items: (res.data as any).data.comments,
            pagination: (res.data as any).data.pagination,
          };
        } else if ((res.data as any).comments) {
          // Another old format
          return {
            items: (res.data as any).comments,
            pagination: (res.data as any).pagination,
          };
        } else if (Array.isArray(res.data)) {
          // Direct array format
          return {
            items: res.data,
            pagination: {
              page: 1,
              limit: res.data.length,
              total: res.data.length,
              totalPages: 1,
            },
          };
        }
        return res.data;
      });
  },

  createComment: (postId: number, text: string) =>
    api
      .post<CommentType>(`/posts/${postId}/comments`, { text })
      .then((res) => res.data),

  deleteComment: (id: string) =>
    api.delete(`/comments/${id}`).then((res) => res.data),
};

// ============= FOLLOW API =============
export const followApi = {
  followUser: (username: string) =>
    api.post(`/follow/${username}`).then((res) => res.data),

  unfollowUser: (username: string) =>
    api.delete(`/follow/${username}`).then((res) => res.data),

  getFollowers: (username: string) =>
    api.get<UserType[]>(`/users/${username}/followers`).then((res) => res.data),

  getFollowing: (username: string) =>
    api.get<UserType[]>(`/users/${username}/following`).then((res) => res.data),

  getMyFollowers: () =>
    api.get<UserType[]>('/me/followers').then((res) => res.data),

  getMyFollowing: () => api.get('/me/following').then((res) => res.data),
};

// ============= SAVES API =============
export const savesApi = {
  getMySavedPosts: (page = 1, cacheBuster?: string, limit = 50) =>
    api
      .get<PaginatedResponse<PostType>>('/me/saved', {
        params: { page, limit, ...(cacheBuster && { t: cacheBuster }) },
      })
      .then((res) => {
        // Handle both old and new API response formats
        if (res.data.items) {
          return res.data; // New format with items
        } else if ((res.data as any).data && (res.data as any).data.posts) {
          // Old format - convert to new format
          return {
            items: (res.data as any).data.posts,
            pagination: (res.data as any).pagination,
          };
        } else if ((res.data as any).posts) {
          // Another old format
          return {
            items: (res.data as any).posts,
            pagination: (res.data as any).pagination,
          };
        }
        return res.data;
      }),

  // Get saved post IDs for the current user (with reasonable limit)
  getSavedPostIds: () =>
    api
      .get<PaginatedResponse<PostType>>('/me/saved', {
        params: { page: 1, limit: 50 },
      })
      .then((res) => {
        const data = res.data.items || res.data;
        return data.map((post: PostType) => post.id) || [];
      }),
};

// ============= LIKES API =============
export const likesApi = {
  getMyLikes: (page = 1) =>
    api
      .get<PaginatedResponse<PostType>>('/me/likes', { params: { page } })
      .then((res) => {
        // Handle both old and new API response formats
        if (res.data.items) {
          return res.data; // New format with items
        } else if ((res.data as any).data && (res.data as any).data.posts) {
          // Old format - convert to new format
          return {
            items: (res.data as any).data.posts,
            pagination: (res.data as any).pagination,
          };
        } else if ((res.data as any).posts) {
          // Another old format
          return {
            items: (res.data as any).posts,
            pagination: (res.data as any).pagination,
          };
        }
        return res.data;
      }),
};
