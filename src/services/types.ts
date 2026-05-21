export interface User {
  id: string;
  name: string;
  email: string;
  username: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
}

export interface UserFileResponse {
  documentId: string;
  fileName: string;
  fileType: string;
  createdAt: string;
}

export interface LlmResponse {
  ambiguity: boolean;
  answer: string;
  suggestions: string[];
}

export interface QaRequest {
  question: string;
  documentIds?: string[];
}
