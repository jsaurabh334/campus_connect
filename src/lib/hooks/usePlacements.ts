// Custom hook for placement operations

import { useState, useCallback } from 'react';
import { studentEndpoints } from '../api';
import type { PlacementJob, PlacementApplication, ApiError } from '../api/types';

interface PlacementState {
    jobs: PlacementJob[];
    applications: PlacementApplication[];
    isLoading: boolean;
    error: ApiError | null;
}

export function usePlacements(token: string | null) {
    const [state, setState] = useState<PlacementState>({
        jobs: [],
        applications: [],
        isLoading: false,
        error: null,
    });

    const fetchJobs = useCallback(async () => {
        if (!token) return;

        setState(prev => ({ ...prev, isLoading: true, error: null }));

        try {
            const jobs = await studentEndpoints.getPlacementJobs(token);
            setState(prev => ({ ...prev, jobs, isLoading: false }));
        } catch (error) {
            const apiError = error as ApiError;
            setState(prev => ({ ...prev, isLoading: false, error: apiError }));
            throw apiError;
        }
    }, [token]);

    const fetchApplications = useCallback(async () => {
        if (!token) return;

        setState(prev => ({ ...prev, isLoading: true, error: null }));

        try {
            const applications = await studentEndpoints.getMyApplications(token);
            setState(prev => ({ ...prev, applications, isLoading: false }));
        } catch (error) {
            const apiError = error as ApiError;
            setState(prev => ({ ...prev, isLoading: false, error: apiError }));
            throw apiError;
        }
    }, [token]);

    const applyForJob = useCallback(async (jobId: number) => {
        if (!token) throw new Error('Not authenticated');

        setState(prev => ({ ...prev, isLoading: true, error: null }));

        try {
            await studentEndpoints.applyForJob(token, jobId);
            setState(prev => ({ ...prev, isLoading: false }));
            // Refresh applications after applying
            await fetchApplications();
        } catch (error) {
            const apiError = error as ApiError;
            setState(prev => ({ ...prev, isLoading: false, error: apiError }));
            throw apiError;
        }
    }, [token, fetchApplications]);

    return {
        ...state,
        fetchJobs,
        fetchApplications,
        applyForJob,
    };
}
