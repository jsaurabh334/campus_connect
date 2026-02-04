// Token utility for consistent token retrieval across all pages

/**
 * Gets the authentication token from localStorage
 * Checks both 'token' and 'access_token' keys for backwards compatibility
 * @returns The token string or null if not found
 */
export function getAuthToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token') || localStorage.getItem('access_token');
}

/**
 * Saves the authentication token to localStorage
 * @param token - The token to save
 */
export function setAuthToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('token', token);
    // Also set access_token for backwards compatibility
    localStorage.setItem('access_token', token);
}

/**
 * Removes the authentication token from localStorage
 */
export function clearAuthToken(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('token');
    localStorage.removeItem('access_token');
}
