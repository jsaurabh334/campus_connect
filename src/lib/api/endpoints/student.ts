// Student API endpoints

import { studentApiClient } from '../client';
import type { Complaint, PlacementJob, PlacementApplication, User } from '../types';

export const studentEndpoints = {
    // Profile
    getProfile: (token: string) =>
        studentApiClient.get<User>('/profile', token),

    updateProfile: (token: string, data: Partial<User>) =>
        studentApiClient.post<User>('/profile', data, token),

    // Grievances
    getMyGrievances: (token: string) =>
        studentApiClient.get<Complaint[]>('/grievances', token),

    submitGrievance: (token: string, title: string, description: string) =>
        studentApiClient.post<{ message: string; data: Complaint }>(
            '/grievances',
            { title, description },
            token
        ),

    // Placements
    getPlacementJobs: (token: string) =>
        studentApiClient.get<PlacementJob[]>('/placements/jobs', token),

    getMyApplications: (token: string) =>
        studentApiClient.get<PlacementApplication[]>('/placements/applications', token),

    applyForJob: (token: string, jobId: number) =>
        studentApiClient.post<{ message: string }>(
            `/placements/${jobId}/apply`,
            undefined,
            token
        ),
};
