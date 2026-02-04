// Custom hook for authentication state and operations

import { useState, useEffect, useCallback } from 'react';
import { authEndpoints } from '../api';
import type { User, ApiError } from '../api/types';

interface AuthState {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    error: ApiError | null;
}

export function useAuth() {
    const [state, setState] = useState<AuthState>({
        user: null,
        token: null,
        isLoading: true,
        error: null,
    });

    // Load auth state from localStorage on mount
    useEffect(() => {
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');

        if (token && userStr) {
            try {
                const user = JSON.parse(userStr);
                // Only update if we are currently loading or have no user
                setState(prev => {
                    if (!prev.isLoading && prev.user) return prev;
                    return { user, token, isLoading: false, error: null };
                });
            } catch {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                setState({ user: null, token: null, isLoading: false, error: null });
            }
        } else {
            setState({ user: null, token: null, isLoading: false, error: null });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        setState(prev => ({ ...prev, isLoading: true, error: null }));

        try {
            const response = await authEndpoints.login(email, password);
            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));
            setState({ user: response.user, token: response.token, isLoading: false, error: null });
            return response;
        } catch (error) {
            const apiError = error as ApiError;
            setState(prev => ({ ...prev, isLoading: false, error: apiError }));
            throw apiError;
        }
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setState({ user: null, token: null, isLoading: false, error: null });
    }, []);

    const register = useCallback(async (email: string, password: string, role: string) => {
        setState(prev => ({ ...prev, isLoading: true, error: null }));

        try {
            const response = await authEndpoints.register({ email, password, role });
            setState(prev => ({ ...prev, isLoading: false, error: null }));
            return response;
        } catch (error) {
            const apiError = error as ApiError;
            setState(prev => ({ ...prev, isLoading: false, error: apiError }));
            throw apiError;
        }
    }, []);

    return {
        ...state,
        login,
        logout,
        register,
        isAuthenticated: !!state.token,
    };
}
