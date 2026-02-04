// Type definitions for API responses

export interface ApiError {
    error: string;
    code: string;
}

export interface User {
    id: number;
    email: string;
    role: 'STUDENT' | 'TEACHER' | 'ADMIN' | 'SUPER_ADMIN';
    is_approved: boolean;
    profile_completed: boolean;
    department_id?: number;
    section_id?: number;
    semester?: number;
    skills?: string;
    resume_link?: string;
    photo?: string;
    dob?: string;
    gender?: string;
    address?: string;
    preferred_locations?: string;
    phone?: string;
    portfolio_link?: string;
    linkedin_link?: string;
    certifications?: string;
}

export interface Complaint {
    ID: number;
    title: string;
    description: string;
    student_id: number;
    status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
    created_at: string;
    updated_at: string;
}

export interface PlacementJob {
    ID: number;
    company: string;
    role: string;
    description: string;
    eligibility: string;
    deadline: string;
    created_at: string;
    updated_at: string;
}

export interface PlacementApplication {
    ID: number;
    job_id: number;
    student_id: number;
    status: 'APPLIED' | 'SHORTLISTED' | 'SELECTED' | 'REJECTED';
    created_at: string;
    updated_at: string;
    Job?: PlacementJob;
}

export interface Notice {
    ID: number;
    title: string;
    content: string;
    audience: 'STUDENT' | 'TEACHER' | 'ALL' | 'SECTION';
    target_section_id?: number;
    is_emergency: boolean;
    posted_by: number;
    created_at: string;
    updated_at: string;
    user?: User;
}

export interface LoginResponse {
    token: string;
    user: User;
}

export interface RegisterRequest {
    email: string;
    password: string;
    role: string;
}
