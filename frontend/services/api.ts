const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Helper function to get auth token
export const getAuthToken = (): string | null => {
  return localStorage.getItem('authToken');
};

// Helper function to set auth token
export const setAuthToken = (token: string): void => {
  localStorage.setItem('authToken', token);
};

// Helper function to remove auth token
export const removeAuthToken = (): void => {
  localStorage.removeItem('authToken');
};

// Generic API request function
const apiRequest = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const token = getAuthToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      credentials: 'include', // Include credentials for CORS
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ 
        message: `HTTP error! status: ${response.status}` 
      }));
      const errorMessage = error.message || error.error || `HTTP error! status: ${response.status}`;
      throw new Error(errorMessage);
    }

    const data = await response.json();
    // For auth endpoints, return the full response (they need token and user)
    if (endpoint.includes('/auth/')) {
      return data;
    }
    // For other endpoints, return the data field if success is true, otherwise throw error
    if (data.success !== undefined) {
      // If success is false, throw an error with the message
      if (!data.success) {
        throw new Error(data.message || 'Request failed');
      }
      // If success is true and data exists, return data
      if (data.success && data.data !== undefined) {
        return data.data;
      }
      // If success is true but no data field, return empty array for list endpoints
      if (endpoint.includes('/campaigns') || endpoint.includes('/categories') || endpoint.includes('/donations') || endpoint.includes('/blogs') || endpoint.includes('/users') || endpoint.includes('/email-templates')) {
        return [];
      }
      return data;
    }
    return data.data !== undefined ? data.data : data;
  } catch (error: any) {
    // Handle network errors
    if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
      throw new Error('Cannot connect to server. Please make sure the backend is running on http://localhost:5000');
    }
    throw error;
  }
};

// Auth API
export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await apiRequest<{ success: boolean; token: string; user: any }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    );
    if (response.token) {
      setAuthToken(response.token);
    }
    return response;
  },

  register: async (name: string, email: string, password: string, role?: string) => {
    const response = await apiRequest<{ success: boolean; token: string; user: any }>(
      '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify({ name, email, password, role }),
      }
    );
    if (response.token) {
      setAuthToken(response.token);
    }
    return response;
  },

  getMe: async () => {
    return apiRequest<any>('/auth/me');
  },

  logout: () => {
    removeAuthToken();
  },
};

// Campaigns API
export const campaignsAPI = {
  getAll: async (params?: { status?: string; category?: string; featured?: boolean; page?: number; limit?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.status) queryParams.append('status', params.status);
    if (params?.category) queryParams.append('category', params.category);
    if (params?.featured) queryParams.append('featured', 'true');
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const query = queryParams.toString();
    return apiRequest<any[]>(`/campaigns${query ? `?${query}` : ''}`);
  },

  getById: async (id: string) => {
    return apiRequest<any>(`/campaigns/${id}`);
  },

  create: async (campaignData: any) => {
    return apiRequest<any>('/campaigns', {
      method: 'POST',
      body: JSON.stringify(campaignData),
    });
  },

  update: async (id: string, campaignData: any) => {
    return apiRequest<any>(`/campaigns/${id}`, {
      method: 'PUT',
      body: JSON.stringify(campaignData),
    });
  },

  delete: async (id: string) => {
    return apiRequest<void>(`/campaigns/${id}`, {
      method: 'DELETE',
    });
  },
};

// Donations API
export const donationsAPI = {
  getAll: async (params?: { campaign?: string; page?: number; limit?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.campaign) queryParams.append('campaign', params.campaign);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const query = queryParams.toString();
    return apiRequest<any[]>(`/donations${query ? `?${query}` : ''}`);
  },

  getById: async (id: string) => {
    return apiRequest<any>(`/donations/${id}`);
  },

  create: async (donationData: any) => {
    return apiRequest<any>('/donations', {
      method: 'POST',
      body: JSON.stringify(donationData),
    });
  },

  updateStatus: async (id: string, paymentStatus: string) => {
    return apiRequest<any>(`/donations/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ paymentStatus }),
    });
  },
};

// Categories API
export const categoriesAPI = {
  getAll: async (isActive?: boolean) => {
    const query = isActive !== undefined ? `?isActive=${isActive}` : '';
    return apiRequest<any[]>(`/categories${query}`);
  },

  getById: async (id: string) => {
    return apiRequest<any>(`/categories/${id}`);
  },

  create: async (categoryData: any) => {
    return apiRequest<any>('/categories', {
      method: 'POST',
      body: JSON.stringify(categoryData),
    });
  },

  update: async (id: string, categoryData: any) => {
    return apiRequest<any>(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(categoryData),
    });
  },

  delete: async (id: string) => {
    return apiRequest<void>(`/categories/${id}`, {
      method: 'DELETE',
    });
  },
};

// Users API
export const usersAPI = {
  getAll: async (params?: { role?: string; isActive?: boolean; page?: number; limit?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.role) queryParams.append('role', params.role);
    if (params?.isActive !== undefined) queryParams.append('isActive', params.isActive.toString());
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const query = queryParams.toString();
    return apiRequest<any[]>(`/users${query ? `?${query}` : ''}`);
  },

  getById: async (id: string) => {
    return apiRequest<any>(`/users/${id}`);
  },

  update: async (id: string, userData: any) => {
    return apiRequest<any>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },

  delete: async (id: string) => {
    return apiRequest<void>(`/users/${id}`, {
      method: 'DELETE',
    });
  },
};

// Blogs API
export const blogsAPI = {
  getAll: async (params?: { isPublished?: boolean; page?: number; limit?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.isPublished !== undefined) queryParams.append('isPublished', params.isPublished.toString());
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const query = queryParams.toString();
    return apiRequest<any[]>(`/blogs${query ? `?${query}` : ''}`);
  },

  getById: async (id: string) => {
    return apiRequest<any>(`/blogs/${id}`);
  },

  create: async (blogData: any) => {
    return apiRequest<any>('/blogs', {
      method: 'POST',
      body: JSON.stringify(blogData),
    });
  },

  update: async (id: string, blogData: any) => {
    return apiRequest<any>(`/blogs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(blogData),
    });
  },

  delete: async (id: string) => {
    return apiRequest<void>(`/blogs/${id}`, {
      method: 'DELETE',
    });
  },
};

// Settings API
export const settingsAPI = {
  getAll: async () => {
    return apiRequest<any>('/settings');
  },

  getAdmin: async () => {
    return apiRequest<any>('/settings/admin');
  },

  update: async (key: string, value: any, description?: string) => {
    return apiRequest<any>(`/settings/${key}`, {
      method: 'PUT',
      body: JSON.stringify({ value, description }),
    });
  },
};

// Email Templates API
export const emailTemplatesAPI = {
  getAll: async () => {
    return apiRequest<any[]>('/email-templates');
  },

  getById: async (id: string) => {
    return apiRequest<any>(`/email-templates/${id}`);
  },

  create: async (templateData: any) => {
    return apiRequest<any>('/email-templates', {
      method: 'POST',
      body: JSON.stringify(templateData),
    });
  },

  update: async (id: string, templateData: any) => {
    return apiRequest<any>(`/email-templates/${id}`, {
      method: 'PUT',
      body: JSON.stringify(templateData),
    });
  },

  delete: async (id: string) => {
    return apiRequest<void>(`/email-templates/${id}`, {
      method: 'DELETE',
    });
  },
};

// Email API
export const emailsAPI = {
  sendBulk: async (data: { templateId?: string; donorIds: string[]; customSubject?: string; customBody?: string }) => {
    return apiRequest<any>('/emails/send-bulk', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  sendTest: async (data: { templateId?: string; testEmail: string; customSubject?: string; customBody?: string }) => {
    return apiRequest<any>('/emails/send-test', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

// Donors API
export const donorsAPI = {
  getProfile: async (email: string) => {
    return apiRequest<any>(`/donors/${encodeURIComponent(email)}`);
  },

  getAnalytics: async () => {
    return apiRequest<any>('/donors/analytics');
  },

  addNote: async (data: { email: string; note: string }) => {
    return apiRequest<any>('/donors/notes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  addCommunication: async (data: { 
    email: string; 
    type: 'email' | 'call' | 'meeting' | 'promise' | 'other';
    subject?: string;
    content: string;
    outcome?: string;
    followUpDate?: string;
  }) => {
    return apiRequest<any>('/donors/communications', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

