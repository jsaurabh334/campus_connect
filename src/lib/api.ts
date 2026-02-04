import { ClassSession, Student } from "./types"

const TEACHER_API_URL = "http://localhost:8080/api/teacher"

const AUTH_API_URL = "http://localhost:8080/api/auth";
export const API_BASE_URL = "http://localhost:8080/api";

export * from './api/endpoints/student';

export const authEndpoints = {
    login: async (email: string, password: string) => {
        const res = await fetch(`${AUTH_API_URL}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });
        if (!res.ok) {
            const error = await res.json();
            throw error;
        }
        return res.json();
    },
    register: async (payload: any) => {
        const res = await fetch(`${AUTH_API_URL}/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        if (!res.ok) {
            const error = await res.json();
            throw error;
        }
        return res.json();
    }
};

export async function fetchMyClasses(token: string): Promise<ClassSession[]> {
    const res = await fetch(`${TEACHER_API_URL}/classes`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) throw new Error("Failed to fetch classes")
    return res.json()
}

export async function fetchClassStudents(token: string, sectionId: number): Promise<Student[]> {
    const res = await fetch(`${TEACHER_API_URL}/students?section_id=${sectionId}`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) throw new Error("Failed to fetch students")
    return res.json()
}

export async function markAttendance(token: string, payload: {
    section_id: number
    subject_id: number
    date: string
    reason?: string
    students: { student_id: number, status: string }[]
}) {
    const res = await fetch(`${TEACHER_API_URL}/attendance`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
    })
    if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || "Failed to mark attendance")
    }
    return res.json()
}

export async function fetchDashboardStats(token: string) {
    const res = await fetch(`${TEACHER_API_URL}/dashboard-stats`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) throw new Error("Failed to fetch dashboard stats")
    return res.json()
}

export async function fetchLectureDetails(token: string, id: string): Promise<ClassSession> {
    const res = await fetch(`${TEACHER_API_URL}/lecture/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) throw new Error("Failed to fetch lecture details")
    return res.json()
}

// ... existing methods

// --- HOMEWORK ---
export async function fetchHomework(token: string) {
    const res = await fetch(`${TEACHER_API_URL}/homework`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) throw new Error("Failed to fetch homework")
    return res.json()
}

export async function createHomework(token: string, payload: any) {
    const res = await fetch(`${TEACHER_API_URL}/homework`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
    })
    if (!res.ok) throw new Error("Failed to create homework")
    return res.json()
}


// --- TESTS ---
export async function fetchTests(token: string) {
    const res = await fetch(`${TEACHER_API_URL}/tests`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) throw new Error("Failed to fetch tests")
    return res.json()
}

export async function createTest(token: string, payload: any) {
    const res = await fetch(`${TEACHER_API_URL}/tests`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
    })
    if (!res.ok) throw new Error("Failed to create test")
    return res.json()
}

// --- RESOURCES ---
export async function fetchResources(token: string) {
    const res = await fetch(`${TEACHER_API_URL}/resources`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) throw new Error("Failed to fetch resources")
    return res.json()
}

export async function createResource(token: string, payload: any) {
    const res = await fetch(`${TEACHER_API_URL}/resources`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
    })
    if (!res.ok) throw new Error("Failed to upload resource")
    return res.json()
}

// --- ANALYTICS ---
export async function fetchTeacherAnalytics(token: string) {
    const res = await fetch(`${TEACHER_API_URL}/analytics`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) throw new Error("Failed to fetch analytics")
    return res.json()
}

export async function fetchLiveStats(token: string, sectionId: number, subjectId: number) {
    const res = await fetch(`${TEACHER_API_URL}/live-stats?section_id=${sectionId}&subject_id=${subjectId}`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) throw new Error("Failed to fetch live stats")
    return res.json()
}

// --- NOTICES ---
export async function fetchNotices(token: string) {
    const res = await fetch(`${TEACHER_API_URL}/notices`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) throw new Error("Failed to fetch notices")
    return res.json()
}

export async function createNotice(token: string, payload: {
    title: string
    content: string
    audience: string
    is_emergency: boolean
}) {
    const res = await fetch(`${TEACHER_API_URL}/notices`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
    })
    if (!res.ok) throw new Error("Failed to create notice")
    return res.json()
}

export async function deleteNotice(token: string, id: number) {
    const res = await fetch(`${TEACHER_API_URL}/notices/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) throw new Error("Failed to delete notice")
    return res.json()
}

// --- STUDENT API ---
const STUDENT_API_URL = "http://localhost:8080/api/student"

export async function fetchStudentDashboardStats(token: string) {
    const res = await fetch(`${STUDENT_API_URL}/dashboard-stats`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) throw new Error("Failed to fetch student stats")
    return res.json()
}

export async function fetchStudentClasses(token: string) {
    const res = await fetch(`${STUDENT_API_URL}/classes`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) throw new Error("Failed to fetch student classes")
    return res.json()
}

export async function fetchAttendanceHistory(token: string) {
    const res = await fetch(`${STUDENT_API_URL}/attendance/history`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) throw new Error("Failed to fetch attendance history")
    return res.json()
}

export async function fetchChannel(token: string, sectionId: number, subjectId: number) {
    const res = await fetch(`${TEACHER_API_URL}/channel?section_id=${sectionId}&subject_id=${subjectId}`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) throw new Error("Failed to fetch channel")
    return res.json()
}

export async function fetchChannelMessages(token: string, channelId: number) {
    const res = await fetch(`${TEACHER_API_URL}/channel/${channelId}/messages`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) throw new Error("Failed to fetch messages")
    return res.json()
}

export async function postChannelMessage(token: string, payload: { channel_id: number, content: string, type?: string }) {
    const res = await fetch(`${TEACHER_API_URL}/channel/message`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
    })
    if (!res.ok) throw new Error("Failed to post message")
    return res.json()
}

// --- STUDENT GRIEVANCES ---
export async function fetchMyGrievances(token: string) {
    const res = await fetch(`${STUDENT_API_URL}/grievances`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) {
        const errorText = await res.text()
        throw new Error(`Failed to fetch grievances (${res.status}): ${errorText}`)
    }
    return res.json()
}

export async function createGrievance(token: string, data: { title: string, description: string }) {
    const res = await fetch(`${STUDENT_API_URL}/grievances`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data)
    })
    if (!res.ok) {
        const errorText = await res.text()
        throw new Error(`Failed to submit grievance (${res.status}): ${errorText}`)
    }
    return res.json()
}

// --- STUDENT PLACEMENTS ---
export async function fetchStudentProfile(token: string) {
    const res = await fetch(`${STUDENT_API_URL}/profile`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) throw new Error("Failed to fetch profile")
    return res.json()
}

export async function updateStudentProfile(token: string, payload: any) {
    const res = await fetch(`${STUDENT_API_URL}/profile`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
    })
    if (!res.ok) throw new Error("Failed to update profile")
    return res.json()
}

export async function fetchPlacementJobs(token: string) {
    try {
        const res = await fetch(`${STUDENT_API_URL}/placements/jobs`, {
            headers: { Authorization: `Bearer ${token}` }
        })
        if (!res.ok) {
            let errorData;
            try {
                errorData = await res.json()
            } catch {
                errorData = { error: "Failed to fetch jobs", code: "FETCH_ERROR" }
            }
            throw errorData
        }
        return res.json()
    } catch (error) {
        if (error && typeof error === 'object' && 'error' in error) {
            throw error
        }
        throw { error: "Failed to fetch jobs", code: "FETCH_ERROR" }
    }
}

export async function createPlacementJob(token: string, payload: any) {
    const res = await fetch(`${STUDENT_API_URL}/placements/jobs`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
    })
    if (!res.ok) throw new Error("Failed to create job")
    return res.json()
}

export async function deletePlacementJob(token: string, id: number) {
    const res = await fetch(`${STUDENT_API_URL}/placements/jobs/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) throw new Error("Failed to delete job")
    return res.json()
}

export async function fetchJobApplications(token: string, jobId: number) {
    const res = await fetch(`${STUDENT_API_URL}/placements/jobs/${jobId}/applications`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) throw new Error("Failed to fetch applications")
    return res.json()
}

export async function fetchStudentApplications(token: string) {
    try {
        const res = await fetch(`${STUDENT_API_URL}/placements/applications`, {
            headers: { Authorization: `Bearer ${token}` }
        })
        if (!res.ok) {
            let errorData;
            try {
                errorData = await res.json()
            } catch {
                errorData = { error: "Failed to fetch applications", code: "FETCH_ERROR" }
            }
            throw errorData
        }
        return res.json()
    } catch (error) {
        if (error && typeof error === 'object' && 'error' in error) {
            throw error
        }
        throw { error: "Failed to fetch applications", code: "FETCH_ERROR" }
    }
}

export async function applyForJob(token: string, jobId: number) {
    try {
        const res = await fetch(`${STUDENT_API_URL}/placements/${jobId}/apply`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` }
        })

        if (!res.ok) {
            let errorData;
            try {
                errorData = await res.json()
            } catch (parseError) {
                // If response is not JSON, create a generic error
                errorData = { error: "Failed to submit application", code: "UNKNOWN_ERROR" }
            }
            // Ensure error object has required fields
            if (!errorData.error) {
                errorData.error = "Failed to submit application"
            }
            if (!errorData.code) {
                errorData.code = "UNKNOWN_ERROR"
            }
            throw errorData
        }

        return res.json()
    } catch (error) {
        // If error is already our formatted error, re-throw it
        if (error && typeof error === 'object' && 'error' in error) {
            throw error
        }
        // Otherwise, wrap it in our error format
        throw {
            error: error instanceof Error ? error.message : "Failed to submit application",
            code: "UNKNOWN_ERROR"
        }
    }
}

export async function fetchStudentNotices(token: string) {
    const res = await fetch(`${STUDENT_API_URL}/notices`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    if (!res.ok) throw new Error("Failed to fetch notices")
    return res.json()
}
