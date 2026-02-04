"use client"

import { useEffect, useState } from "react"
import { getAuthToken } from "@/lib/auth-token"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Activity, AlertTriangle, Users } from "lucide-react"

export default function AnalyticsPage() {
    const [classStats, setClassStats] = useState<any[]>([])
    const [subjectStats, setSubjectStats] = useState<any[]>([])
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchAnalytics()
    }, [])

    const fetchAnalytics = async () => {
        setLoading(true)
        const token = getAuthToken()
        const headers = { Authorization: `Bearer ${token}` }
        try {
            const [classRes, subjectRes] = await Promise.all([
                fetch("http://localhost:8080/api/analytics/attendance?type=class", { headers }),
                fetch("http://localhost:8080/api/analytics/attendance?type=subject", { headers })
            ])
            if (classRes.ok) setClassStats(await classRes.json())
            if (subjectRes.ok) setSubjectStats(await subjectRes.json())
        } catch (error) {
            console.error("Failed to fetch analytics", error)
        } finally {
            setLoading(false)
        }
    }

    const lowAttendanceClasses = classStats.filter(c => c.percentage < 75)

    return (
        <div className="p-8 space-y-8">
            <h1 className="text-3xl font-bold flex items-center gap-2">
                <Activity className="h-8 w-8 text-blue-600" />
                Attendance Analytics
            </h1>

            {/* Low Attendance Alerts */}
            {lowAttendanceClasses.length > 0 && (
                <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Low Attendance Detected</AlertTitle>
                    <AlertDescription>
                        The following classes have attendance below 75%:
                        <ul className="list-disc pl-5 mt-2">
                            {lowAttendanceClasses.map(c => (
                                <li key={c.section_id}>{c.section_name}: {c.percentage?.toFixed(1)}%</li>
                            ))}
                        </ul>
                    </AlertDescription>
                </Alert>
            )}

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg Class Attendance</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {classStats.length > 0
                                ? (classStats.reduce((acc, curr) => acc + curr.percentage, 0) / classStats.length).toFixed(1)
                                : 0}%
                        </div>
                    </CardContent>
                </Card>
                {/* Add more metric cards here */}
            </div>

            <Tabs defaultValue="classes">
                <TabsList>
                    <TabsTrigger value="classes">Class-Wise</TabsTrigger>
                    <TabsTrigger value="subjects">Subject-Wise</TabsTrigger>
                </TabsList>

                <TabsContent value="classes" className="space-y-4">
                    <Card>
                        <CardHeader><CardTitle>Class Attendance Overview</CardTitle></CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {classStats.length === 0 ? <p className="text-muted-foreground">No data available.</p> : classStats.map(item => (
                                    <div key={item.section_id} className="space-y-1">
                                        <div className="flex justify-between text-sm">
                                            <span className="font-medium">{item.section_name}</span>
                                            <span className={item.percentage < 75 ? "text-red-500 font-bold" : "text-green-600"}>
                                                {item.percentage?.toFixed(1)}%
                                            </span>
                                        </div>
                                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full ${item.percentage < 75 ? "bg-red-500" : "bg-green-500"}`}
                                                style={{ width: `${item.percentage}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="subjects">
                    <Card>
                        <CardHeader><CardTitle>Subject Attendance Overview</CardTitle></CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {subjectStats.length === 0 ? <p className="text-muted-foreground">No data available.</p> : subjectStats.map(item => (
                                    <div key={item.subject_id} className="space-y-1">
                                        <div className="flex justify-between text-sm">
                                            <span className="font-medium">{item.subject_name}</span>
                                            <span className={item.percentage < 75 ? "text-red-500 font-bold" : "text-blue-600"}>
                                                {item.percentage?.toFixed(1)}%
                                            </span>
                                        </div>
                                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full ${item.percentage < 75 ? "bg-red-500" : "bg-blue-500"}`}
                                                style={{ width: `${item.percentage}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
