// Error display component with standardized styling

'use client';

import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import type { ApiError } from '@/lib/api/types';

interface ErrorDisplayProps {
    error: ApiError | Error | null;
    title?: string;
    onRetry?: () => void;
}

export function ErrorDisplay({ error, title = 'Error', onRetry }: ErrorDisplayProps) {
    if (!error) return null;

    const errorMessage = 'error' in error ? error.error : error.message;
    const errorCode = 'code' in error ? error.code : undefined;

    return (
        <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{title}</AlertTitle>
            <AlertDescription>
                <p>{errorMessage}</p>
                {errorCode && (
                    <p className="text-xs mt-1 opacity-70">Error code: {errorCode}</p>
                )}
                {onRetry && (
                    <button
                        onClick={onRetry}
                        className="mt-2 text-sm underline hover:no-underline"
                    >
                        Try again
                    </button>
                )}
            </AlertDescription>
        </Alert>
    );
}
