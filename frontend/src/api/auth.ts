import { apiClient } from './client.ts';
import type { LoginRequest, RegisterRequest, AuthResponse } from '../types/auth.ts';

export const authApi = {
    login: async (data: LoginRequest): Promise<AuthResponse> => {
        const response = await apiClient.post<AuthResponse>('/api/v1/auth/login', data);
        return response.data;
    },

    register: async (data: RegisterRequest): Promise<AuthResponse> => {
        const response = await apiClient.post<AuthResponse>('/api/v1/auth/register', data);
        return response.data;
    },

    validateToken: async (): Promise<{ valid: boolean }> => {
        const response = await apiClient.get('/api/v1/auth/validate');
        return { valid: response.status === 200 };
    },
};
