// Authentication API endpoints

import { apiClient } from '../client';
import type { LoginResponse, RegisterRequest, User } from '../types';

export const authEndpoints = {
    login: (email: string, password: string) =>
        apiClient.post<LoginResponse>('/api/login', { email, password }),

    register: (data: RegisterRequest) =>
        apiClient.post<{ message: string; user: User }>('/api/register', data),

    // Note: In a real app, you might want to add refresh token, logout, etc.
};
