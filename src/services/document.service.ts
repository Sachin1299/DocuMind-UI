import api, { ApiResponse } from './api';
import { UserFileResponse } from './types';

export const documentService = {
  upload: async (file: File): Promise<ApiResponse<string>> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post<ApiResponse<string>>('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getDocuments: async (): Promise<ApiResponse<UserFileResponse[]>> => {
    const response = await api.get<ApiResponse<UserFileResponse[]>>('/documents');
    return response.data;
  }
};
