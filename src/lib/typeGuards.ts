// Type guards and validators for runtime type checking

import type { ApiError, User, Complaint, PlacementJob, PlacementApplication } from './api/types';

// Type guard for ApiError
export function isApiError(error: unknown): error is ApiError {
    return (
        typeof error === 'object' &&
        error !== null &&
        'error' in error &&
        'code' in error &&
        typeof (error as ApiError).error === 'string' &&
        typeof (error as ApiError).code === 'string'
    );
}

// Type guard for User
export function isUser(value: unknown): value is User {
    return (
        typeof value === 'object' &&
        value !== null &&
        'id' in value &&
        'email' in value &&
        'role' in value &&
        typeof (value as User).id === 'number' &&
        typeof (value as User).email === 'string' &&
        typeof (value as User).role === 'string'
    );
}

// Safe JSON parse with type checking
export function safeJsonParse<T>(
    json: string,
    typeGuard: (value: unknown) => value is T
): T | null {
    try {
        const parsed = JSON.parse(json);
        return typeGuard(parsed) ? parsed : null;
    } catch {
        return null;
    }
}

// Extract error message from unknown error
export function getErrorMessage(error: unknown): string {
    if (isApiError(error)) {
        return error.error;
    }
    if (error instanceof Error) {
        return error.message;
    }
    if (typeof error === 'string') {
        return error;
    }
    return 'An unknown error occurred';
}

// Extract error code from unknown error
export function getErrorCode(error: unknown): string {
    if (isApiError(error)) {
        return error.code;
    }
    return 'UNKNOWN_ERROR';
}

// Validate required fields
export function validateRequired<T extends Record<string, unknown>>(
    data: T,
    requiredFields: (keyof T)[]
): { valid: boolean; missing: string[] } {
    const missing = requiredFields.filter(field => {
        const value = data[field];
        return value === undefined || value === null || value === '';
    });

    return {
        valid: missing.length === 0,
        missing: missing.map(String),
    };
}
