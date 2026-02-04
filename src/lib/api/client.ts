// Base API client with standardized error handling

export interface ApiError {
    error: string;
    code: string;
}

export interface ApiResponse<T> {
    message?: string;
    data?: T;
}

class ApiClient {
    private baseURL: string;

    constructor(baseURL: string) {
        this.baseURL = baseURL;
    }

    private async handleResponse<T>(response: Response): Promise<T> {
        if (!response.ok) {
            let errorData: ApiError;
            try {
                errorData = await response.json();
            } catch {
                errorData = {
                    error: `HTTP ${response.status}: ${response.statusText}`,
                    code: 'HTTP_ERROR'
                };
            }

            // Ensure error object has required fields
            if (!errorData.error) {
                errorData.error = 'An error occurred';
            }
            if (!errorData.code) {
                errorData.code = 'UNKNOWN_ERROR';
            }

            throw errorData;
        }

        return response.json();
    }

    async get<T>(endpoint: string, token?: string): Promise<T> {
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'GET',
                headers,
            });

            return this.handleResponse<T>(response);
        } catch (error) {
            if (error && typeof error === 'object' && 'error' in error) {
                throw error;
            }
            throw {
                error: error instanceof Error ? error.message : 'Network error',
                code: 'NETWORK_ERROR'
            };
        }
    }

    async post<T>(endpoint: string, data?: unknown, token?: string): Promise<T> {
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'POST',
                headers,
                body: data ? JSON.stringify(data) : undefined,
            });

            return this.handleResponse<T>(response);
        } catch (error) {
            if (error && typeof error === 'object' && 'error' in error) {
                throw error;
            }
            throw {
                error: error instanceof Error ? error.message : 'Network error',
                code: 'NETWORK_ERROR'
            };
        }
    }

    async put<T>(endpoint: string, data?: unknown, token?: string): Promise<T> {
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'PUT',
                headers,
                body: data ? JSON.stringify(data) : undefined,
            });

            return this.handleResponse<T>(response);
        } catch (error) {
            if (error && typeof error === 'object' && 'error' in error) {
                throw error;
            }
            throw {
                error: error instanceof Error ? error.message : 'Network error',
                code: 'NETWORK_ERROR'
            };
        }
    }

    async delete<T>(endpoint: string, token?: string): Promise<T> {
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'DELETE',
                headers,
            });

            return this.handleResponse<T>(response);
        } catch (error) {
            if (error && typeof error === 'object' && 'error' in error) {
                throw error;
            }
            throw {
                error: error instanceof Error ? error.message : 'Network error',
                code: 'NETWORK_ERROR'
            };
        }
    }
}

// Export singleton instances
export const apiClient = new ApiClient('http://localhost:8080');
export const studentApiClient = new ApiClient('http://localhost:8080/api/student');
export const teacherApiClient = new ApiClient('http://localhost:8080/api/teacher');
export const adminApiClient = new ApiClient('http://localhost:8080/api/admin');
