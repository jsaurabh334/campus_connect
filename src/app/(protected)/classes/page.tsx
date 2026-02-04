"use client"

import { useEffect, useState } from "react"
import { getAuthToken } from "@/lib/auth-token"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, Clock, MapPin, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ClassSession } from "@/lib/types"
import { fetchMyClasses, fetchStudentClasses } from "@/lib/api"

const DAYS_ORDER = {
    "MONDAY": 1,
    "TUESDAY": 2,
    "WEDNESDAY": 3,
    "THURSDAY": 4,
    "FRIDAY": 5,
    "SATURDAY": 6,
    "SUNDAY": 7
}

export default function MyClassesPage() {
    const [classes, setClasses] = useState<ClassSession[]>([])
    const [loading, setLoading] = useState(true)
    const [role, setRole] = useState<string | null>(null)

    useEffect(() => {
        const token = getAuthToken()
        const storedRole = localStorage.getItem("role")
        setRole(storedRole)
        console.log("MyClassesPage - Role:", storedRole)

        if (token) {
            let fetchFn;
            // Explicitly check for Student role (case-insensitive)
            if (storedRole?.toUpperCase() === "STUDENT") {
                fetchFn = fetchStudentClasses;
            } else if (storedRole?.toUpperCase() === "TEACHER") {
                fetchFn = fetchMyClasses;
            } else {
                console.warn("Unknown role or admin accessing classes:", storedRole);
                setLoading(false);
                return;
            }

            fetchFn(token)
                .then((data: any) => setClasses(data))
                .catch(err => {
                    console.error("Failed to fetch classes:", err)
                    // If error is 403, it might mean the role stored was wrong but token is valid
                })
                .finally(() => setLoading(false))
        } else {
            setLoading(false)
        }
    }, [])

    if (loading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>

    // Group by Day
    const grouped = classes.reduce((acc, cls) => {
        const day = cls.day.toUpperCase()
        if (!acc[day]) acc[day] = []
        acc[day].push(cls)
        return acc
    }, {} as Record<string, ClassSession[]>)

    // Sort days
    const sortedDays = Object.keys(grouped).sort((a, b) => {
        return (DAYS_ORDER[a as keyof typeof DAYS_ORDER] || 99) - (DAYS_ORDER[b as keyof typeof DAYS_ORDER] || 99)
    })

    return (
        <div className="p-8 space-y-8">
            <h1 className="text-3xl font-bold">{role?.toUpperCase() === "STUDENT" ? "My Timetable" : "My Classes"}</h1>
            <div className="space-y-6">
                {sortedDays.map(day => (
                    <Card key={day}>
                        <CardHeader>
                            <CardTitle className="text-lg font-semibold flex items-center gap-2">
                                <Calendar className="w-4 h-4" /> {day}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {grouped[day].map(cls => (
                                    <div key={cls.ID} className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 transition-colors">
                                        <div className="flex gap-4 items-center">
                                            <div className="text-sm font-mono bg-slate-100 px-2 py-1 rounded flex items-center gap-2">
                                                <Clock className="w-3 h-3" />
                                                {cls.start_time} - {cls.end_time}
                                            </div>
                                            <div>
                                                <div className="font-bold text-lg">{cls.subject?.name}</div>
                                                <div className="text-sm text-muted-foreground">
                                                    {cls.section?.course?.code} • {cls.section?.name}
                                                </div>
                                                <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                                                    <MapPin className="w-3 h-3" /> Room {cls.room_no}
                                                </div>
                                            </div>
                                        </div>
                                        {role?.toUpperCase() !== "STUDENT" && (
                                            <Button asChild variant="outline">
                                                <Link href={`/attendance?section_id=${cls.section_id}&subject_id=${cls.subject_id}`}>
                                                    Mark Attendance
                                                </Link>
                                            </Button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
            {classes.length === 0 && (
                <div className="text-center py-10 text-muted-foreground">
                    No classes assigned yet.
                </div>
            )}
        </div>
    )
}
