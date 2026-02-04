// Custom hook for grievance operations

import { useState, useCallback } from 'react';
import { studentEndpoints } from '../api';
import type { Complaint, ApiError } from '../api/types';

interface GrievanceState {
    grievances: Complaint[];
    isLoading: boolean;
    error: ApiError | null;
}

export function useGrievances(token: string | null) {
    const [state, setState] = useState<GrievanceState>({
        grievances: [],
        isLoading: false,
        error: null,
    });

    const fetchGrievances = useCallback(async () => {
        if (!token) return;

        setState(prev => ({ ...prev, isLoading: true, error: null }));

        try {
            const grievances = await studentEndpoints.getMyGrievances(token);
            setState(prev => ({ ...prev, grievances, isLoading: false }));
        } catch (error) {
            const apiError = error as ApiError;
            setState(prev => ({ ...prev, isLoading: false, error: apiError }));
            throw apiError;
        }
    }, [token]);

    const submitGrievance = useCallback(async (title: string, description: string) => {
        if (!token) throw new Error('Not authenticated');

        setState(prev => ({ ...prev, isLoading: true, error: null }));

        try {
            await studentEndpoints.submitGrievance(token, title, description);
            setState(prev => ({ ...prev, isLoading: false }));
            // Refresh grievances after submitting
            await fetchGrievances();
        } catch (error) {
            const apiError = error as ApiError;
            setState(prev => ({ ...prev, isLoading: false, error: apiError }));
            throw apiError;
        }
    }, [token, fetchGrievances]);

    return {
        ...state,
        fetchGrievances,
        submitGrievance,
    };
}
