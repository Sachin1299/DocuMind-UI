import api, { ApiResponse } from './api';
import { LlmResponse, QaRequest } from './types';

export const chatService = {
  ask: async (request: QaRequest): Promise<ApiResponse<LlmResponse>> => {
    const response = await api.post<ApiResponse<LlmResponse>>('/qa/ask', request);
    return response.data;
  }
};
