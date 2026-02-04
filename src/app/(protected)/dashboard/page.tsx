"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getAuthToken } from "@/lib/auth-token"
import { TeacherDashboard } from "@/components/teacher-dashboard"
import { StudentDashboard } from "@/components/student-dashboard"

export default function DashboardPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(true)
    const [role, setRole] = useState<string | null>(null)

    useEffect(() => {
        const token = getAuthToken()
        const userStr = localStorage.getItem("user")

        if (!token || !userStr) {
            router.push("/login")
            return
        }

        try {
            const user = JSON.parse(userStr)
            setRole(user.role)
        } catch (error) {
            console.error("Failed to parse user data", error)
            router.push("/login")
        } finally {
            setLoading(false)
        }
    }, [router])

    if (loading) {
        return (
            <div className="p-8 flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading dashboard...</p>
                </div>
            </div>
        )
    }

    if (role === "TEACHER") {
        return (
            <div className="p-8">
                <TeacherDashboard />
            </div>
        )
    }

    if (role === "STUDENT") {
        return (
            <div className="p-8">
                <StudentDashboard />
            </div>
        )
    }

    // Default/Admin dashboard
    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
            <p className="text-muted-foreground">
                Welcome! Your role-specific dashboard will load here.
            </p>
        </div>
    )
}
