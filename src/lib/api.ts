// API Client for backend communication

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  token?: string;
  error?: string;
}

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    // Add auth token if available
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('influmarket_token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
        console.log('[API] Token found, adding to headers');
      } else {
        console.warn('[API] No token found in localStorage');
      }
    }

    return headers;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        ...options,
        headers: {
          ...this.getHeaders(),
          ...options.headers,
        },
      });

      // Try to parse JSON, but handle empty or invalid responses
      let data: any = {};
      try {
        const text = await response.text();
        data = text ? JSON.parse(text) : {};
      } catch (parseError) {
        console.error('JSON parse error:', parseError);
        data = { message: 'Invalid response from server' };
      }

      if (!response.ok) {
        // Only log detailed errors for unexpected server errors (500+)
        // 401, 403, 404 are expected in many cases (not logged in, not found, etc.)
        if (response.status >= 500) {
          console.error(`API Error [${response.status}]:`, {
            url: `${this.baseURL}${endpoint}`,
            status: response.status,
            statusText: response.statusText,
            data: data
          });
        } else if (response.status === 404) {
          console.warn(`API: Resource not found [404]: ${endpoint}`);
        } else if (response.status === 401 || response.status === 403) {
          console.warn(`API: Unauthorized access [${response.status}]: ${endpoint}`);
        } else {
          console.warn(`API Error [${response.status}]: ${endpoint}`, data.message || response.statusText);
        }
        return {
          success: false,
          message: data.message || `HTTP Error ${response.status}: ${response.statusText}`,
          error: data.message || `HTTP Error ${response.status}`
        };
      }

      return data;
    } catch (error) {
      console.error('API Network Error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Une erreur est survenue',
        error: error instanceof Error ? error.message : 'Network error'
      };
    }
  }

  // GET request
  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  // POST request
  async post<T>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  // PUT request
  async put<T>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  // DELETE request
  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

// Create singleton instance
export const api = new ApiClient(API_URL);

// Auth API
export const authApi = {
  register: (data: {
    name: string;
    email: string;
    password: string;
    role: 'client' | 'influencer';
    profile?: any;
  }) => api.post('/auth/register', data),

  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),

  getMe: () => api.get('/auth/me'),

  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),

  resetPassword: (token: string, newPassword: string) =>
    api.post('/auth/reset-password', { token, newPassword }),
};

// Users API
export const usersApi = {
  getInfluencers: (params?: {
    niche?: string;
    platform?: string;
    minFollowers?: number;
    maxFollowers?: number;
    minPrice?: number;
    maxPrice?: number;
    location?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return api.get(`/users/influencers${queryString}`);
  },

  getInfluencer: (id: string) => api.get(`/users/influencers/${id}`),

  getClients: (params?: { search?: string; page?: number; limit?: number }) => {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return api.get(`/users/clients${queryString}`);
  },

  getProfile: () => api.get('/users/profile'),

  updateProfile: (data: any) => api.put('/users/profile', data),
};

// Campaigns API
export const campaignsApi = {
  getCampaigns: (params?: {
    status?: string;
    niche?: string;
    platform?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return api.get(`/campaigns${queryString}`);
  },

  getMyCampaigns: (params?: {
    status?: string;
    page?: number;
    limit?: number;
  }) => {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return api.get(`/campaigns/my${queryString}`);
  },

  getCampaign: (id: string) => api.get(`/campaigns/${id}`),

  createCampaign: (data: any) => api.post('/campaigns', data),

  updateCampaign: (id: string, data: any) => api.put(`/campaigns/${id}`, data),

  deleteCampaign: (id: string) => api.delete(`/campaigns/${id}`),

  activateCampaign: (id: string) => api.put(`/campaigns/${id}/activate`, {}),

  deactivateCampaign: (id: string) => api.put(`/campaigns/${id}/deactivate`, {}),

  reactivateCampaign: (id: string) => api.put(`/campaigns/${id}/reactivate`, {}),
};

// Collaborations API
export const collaborationsApi = {
  getCollaborations: (params?: {
    status?: string;
    page?: number;
    limit?: number;
  }) => {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return api.get(`/collaborations${queryString}`);
  },

  getMyCollaborations: (params?: {
    status?: string;
    page?: number;
    limit?: number;
  }) => {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return api.get(`/collaborations${queryString}`);
  },

  getCollaboration: (id: string) => api.get(`/collaborations/${id}`),

  apply: (data: { campaignId: string; message?: string; proposedPrice?: number }) =>
    api.post('/collaborations/apply', data),

  sendOffer: (data: {
    campaignId: string;
    influencerId: string;
    message?: string;
    proposedPrice?: number;
  }) => api.post('/collaborations/offer', data),

  updateStatus: (id: string, status: string, message?: string) =>
    api.put(`/collaborations/${id}/status`, { status, message }),

  completeCollaboration: (id: string) =>
    api.put(`/collaborations/${id}/status`, { status: 'completed' }),
};

// Reviews API
export const reviewsApi = {
  getReviews: (userId: string, params?: { page?: number; limit?: number }) => {
    const queryString = params
      ? '&' + new URLSearchParams(params as any).toString()
      : '';
    return api.get(`/reviews?userId=${userId}${queryString}`);
  },

  getMyReviews: (params?: { page?: number; limit?: number }) => {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return api.get(`/reviews/my${queryString}`);
  },

  getPendingReviews: () => api.get('/reviews/pending'),

  createReview: (data: {
    reviewedId: string;
    campaignId?: string;
    rating: number;
    comment: string;
  }) => api.post('/reviews', data),

  deleteReview: (id: string) => api.delete(`/reviews/${id}`),
};

// Notifications API
export const notificationsApi = {
  getNotifications: (params?: { page?: number; limit?: number }) => {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return api.get(`/notifications${queryString}`);
  },

  getUnreadCount: () => api.get('/notifications/unread-count'),

  markAsRead: (id: string) => api.put(`/notifications/${id}/read`),

  markAllAsRead: () => api.put('/notifications/read-all'),

  deleteNotification: (id: string) => api.delete(`/notifications/${id}`),
};

// Reports API
export const reportsApi = {
  getReports: (params?: {
    status?: string;
    type?: string;
    page?: number;
    limit?: number;
  }) => {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return api.get(`/reports${queryString}`);
  },

  getMyReports: (params?: { page?: number; limit?: number }) => {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return api.get(`/reports/my${queryString}`);
  },

  createReport: (data: {
    reportedId?: string;
    campaignId?: string;
    type: string;
    reason: string;
    description?: string;
  }) => api.post('/reports', data),

  updateStatus: (id: string, status: string, response?: string) =>
    api.put(`/reports/${id}/status`, { status, response }),
};

// Stats API
export const statsApi = {
  getClientStats: () => api.get('/stats/client'),

  getInfluencerStats: () => api.get('/stats/influencer'),

  getInfluencerEarnings: (params?: {
    startDate?: string;
    endDate?: string;
  }) => {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return api.get(`/stats/influencer/earnings${queryString}`);
  },

  getPlatformStats: () => api.get('/stats/platform'),

  getNiches: () => api.get('/stats/niches'),

  getIndustries: () => api.get('/stats/industries'),
};

// Admin API
export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),

  getUsers: (params?: {
    role?: string;
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return api.get(`/admin/users${queryString}`);
  },

  getUser: (id: string) => api.get(`/admin/users/${id}`),

  updateUser: (id: string, data: any) => api.put(`/admin/users/${id}`, data),

  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),

  getCampaigns: (params?: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => {
    const queryString = params
      ? '?' + new URLSearchParams(params as any).toString()
      : '';
    return api.get(`/admin/campaigns${queryString}`);
  },

  updateCampaign: (id: string, data: any) => api.put(`/admin/campaigns/${id}`, data),

  deleteCampaign: (id: string) => api.delete(`/admin/campaigns/${id}`),

  getAnalytics: () => api.get('/admin/analytics'),
};

export default api;
