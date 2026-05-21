import api, { ApiResponse } from './api';
import { AuthResponse } from './types';

export const authService = {
  login: async (credentials: any): Promise<ApiResponse<AuthResponse>> => {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/login', credentials);
    if (response.data.data.accessToken) {
      localStorage.setItem('documind_token', response.data.data.accessToken);
    }
    return response.data;
  },

  signup: async (userData: any): Promise<ApiResponse<any>> => {
    const response = await api.post<ApiResponse<any>>('/auth/signup', userData);
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('documind_token');
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('documind_token');
  }
};
