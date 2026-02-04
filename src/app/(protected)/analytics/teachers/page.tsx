"use client"

import { useEffect, useState } from "react"
import { getAuthToken } from "@/lib/auth-token"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Activity, BookOpen, Clock } from "lucide-react"

export default function TeacherInsightsPage() {
    const [stats, setStats] = useState<any[]>([])
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [loading, setLoading] = useState(true)

    const fetchStats = async () => {
        setLoading(true)
        const res = await fetch("http://localhost:8080/api/analytics/attendance?type=teacher", {
            headers: { Authorization: `Bearer ${getAuthToken()}` }
        })
        if (res.ok) setStats(await res.json())
        setLoading(false)
    }

    useEffect(() => {
        fetchStats()
    }, [])

    // Sort by Workload
    const workloadSorted = [...stats].sort((a, b) => b.total_slots - a.total_slots)

    return (
        <div className="p-8 space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold flex items-center gap-2 text-slate-900">
                    <Activity className="h-8 w-8 text-blue-600" />
                    Teacher Insights
                </h1>
                <div className="text-sm text-slate-500 bg-yellow-50 px-3 py-1 rounded border border-yellow-100">
                    Internal HOD View Only
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {/* Workload Analysis */}
                <Card className="h-full">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Clock className="w-5 h-5 text-slate-500" />
                            Teaching Workload
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {workloadSorted.map((t) => (
                                <div key={t.teacher_id} className="space-y-1">
                                    <div className="flex justify-between text-sm">
                                        <span className="font-medium text-slate-700">{t.email}</span>
                                        <span className="text-slate-500">{t.total_slots} Classes/Wk</span>
                                    </div>
                                    <div className="w-full bg-slate-100 rounded-full h-2">
                                        <div
                                            className="bg-blue-600 h-2 rounded-full"
                                            style={{ width: `${Math.min((t.total_slots / 20) * 100, 100)}%` }} // Assume 20 is max reasonable load
                                        ></div>
                                    </div>
                                </div>
                            ))}
                            {stats.length === 0 && <p className="text-muted-foreground">No teacher data found.</p>}
                        </div>
                    </CardContent>
                </Card>

                {/* Engagement & Spread */}
                <Card className="h-full">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-slate-500" />
                            Subject & Consistency
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-0 divide-y">
                            {stats.map((t) => (
                                <div key={t.teacher_id} className="py-3 flex justify-between items-center first:pt-0">
                                    <div>
                                        <div className="font-medium text-slate-700">{t.email}</div>
                                        <div className="text-xs text-slate-500">{t.subject_count} Subjects Handled</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm font-bold text-green-700">{t.avg_attendance}%</div>
                                        <div className="text-[10px] text-slate-400 uppercase tracking-wide">Avg Attendance</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
