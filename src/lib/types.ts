export interface User {
    ID: number
    // Add other user fields as needed
    email: string
    role: string
}

export interface Subject {
    ID: number
    name: string
    code: string
}

export interface Course {
    ID: number
    name: string
    code: string
}

export interface Section {
    ID: number
    name: string
    course: Course
}

export interface ClassSession {
    ID: number
    section_id: number
    section: Section
    subject_id: number
    subject: Subject
    teacher_id: number
    teacher: User
    day: string
    start_time: string
    end_time: string
    room_no: string
}

export interface Event {
    ID: number
    title: string
    description: string
    type: string
    date: string // ISO string from Go time.Time
    venue: string
    organizer: string
    coordinators: string
    status: "PENDING" | "APPROVED" | "REJECTED"
    remarks: string
}

export interface PlacementJob {
    ID: number
    company: string
    role: string
    description: string
    eligibility: string
    deadline: string // ISO string
    target_departments: string[] // Define Department if needed
    has_applied?: boolean // For UI state
}

export interface PlacementApplication {
    ID: number
    job_id: number
    job: PlacementJob
    student_id: number
    status: "APPLIED" | "SHORTLISTED" | "SELECTED" | "REJECTED"
    created_at: string
}

export interface DashboardData {
    total_students: number
    total_teachers: number
    total_departments: number
    total_subjects: number
    active_classes: number
    pending_approvals: number
    todays_classes: ClassSession[]
    recent_events: Event[]
    recent_jobs: PlacementJob[]
}

export interface Student {
    ID: number
    email: string
    is_approved: boolean
    profile_completed: boolean
    skills?: string
    resume_link?: string
    photo?: string
    dob?: string
    gender?: string
    address?: string
    preferred_locations?: string
    phone?: string
    portfolio_link?: string
    linkedin_link?: string
    certifications?: string
    // Add other fields if needed for display
}

export type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE" | "EXCUSED"

export interface AttendanceRecord {
    student_id: number
    section_id: number
    subject_id: number
    date: string
    status: AttendanceStatus
}

export interface TeacherDashboardStats {
    pending_leaves: number
    pending_attendance: number
    assignments_review: number
    tests_evaluate: number
    recent_notices: {
        ID: number
        title: string
        created_at: string
        content: string
    }[]
    attendance_trend: number
    absent_students: string[]
}

export interface SubjectAttendanceDTO {
    subject_name: string
    subject_code: string
    total_classes: number
    attended_classes: number
    percentage: number
}

export interface Notice {
    ID: number
    title: string
    content: string
    audience: "STUDENT" | "TEACHER" | "ALL" | "SECTION"
    is_emergency: boolean
    created_at: string // ISO string
    CreatedAt: string // GORM standard field
    user?: {
        email: string
        role: string
    }
}

export interface StudentDashboardStats {
    attendance_percentage: number
    pending_assignments: number
    upcoming_tests: number
    recent_notices: Notice[]
    total_classes: number
    present_count: number
    subject_attendance: SubjectAttendanceDTO[]
    todays_events: Event[]
    placement_deadlines: PlacementJob[]
}
