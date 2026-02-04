"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, BookOpen, Clock, MapPin, AlertCircle, CheckCircle, FileText, ClipboardList, Briefcase } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { ClassSession, StudentDashboardStats } from "@/lib/types"
import { fetchStudentClasses, fetchStudentDashboardStats } from "@/lib/api"
import { cn } from "@/lib/utils"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export function StudentDashboard() {
    const [classes, setClasses] = useState<ClassSession[]>([])
    const [stats, setStats] = useState<StudentDashboardStats | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const token = localStorage.getItem("token")
        if (token) {
            Promise.all([
                fetchStudentClasses(token),
                fetchStudentDashboardStats(token)
            ])
                .then(([classesData, statsData]) => {
                    setClasses(classesData)
                    setStats(statsData)
                })
                .catch(console.error)
                .finally(() => setLoading(false))
        }
    }, [])

    const quickActions = [
        { title: "Timetable", href: "/timetable", icon: Calendar, color: "text-blue-600", bg: "bg-blue-100" },
        { title: "Assignments", href: "/assignments", icon: FileText, color: "text-purple-600", bg: "bg-purple-100" },
        { title: "Tests", href: "/tests", icon: ClipboardList, color: "text-orange-600", bg: "bg-orange-100" },
        { title: "Events", href: "/events", icon: BookOpen, color: "text-pink-600", bg: "bg-pink-100" },
        { title: "Placements", href: "/placements", icon: Briefcase, color: "text-green-600", bg: "bg-green-100" },
        { title: "Grievances", href: "/grievances", icon: AlertCircle, color: "text-red-600", bg: "bg-red-100" },
    ]

    if (loading) return <div className="p-8">Loading dashboard...</div>

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Hero Section */}
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-600 p-8 md:p-10 text-white shadow-2xl">
                <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2">
                            Welcome Back!
                        </h1>
                        <p className="text-blue-100 text-lg">
                            You have <span className="font-bold text-white">{classes.length} classes</span> scheduled for today.
                        </p>
                    </div>
                    {stats && (
                        <Card className="bg-white/10 border-none text-white w-full md:w-auto min-w-[200px]">
                            <CardContent className="p-4 flex flex-col items-center">
                                <span className="text-sm text-blue-100 mb-1">Overall Attendance</span>
                                <span className="text-3xl font-bold">{stats.attendance_percentage.toFixed(1)}%</span>
                                <Progress value={stats.attendance_percentage} className="h-2 w-full mt-2 bg-blue-900/30" indicatorClassName="bg-green-400" />
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>

            {/* Stats Overview */}
            {stats && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card>
                        <CardContent className="p-6 flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Pending Homework</p>
                                <h3 className="text-2xl font-bold">{stats.pending_assignments}</h3>
                            </div>
                            <div className="p-3 bg-purple-100 rounded-full">
                                <FileText className="h-5 w-5 text-purple-600" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6 flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Upcoming Tests</p>
                                <h3 className="text-2xl font-bold">{stats.upcoming_tests}</h3>
                            </div>
                            <div className="p-3 bg-orange-100 rounded-full">
                                <ClipboardList className="h-5 w-5 text-orange-600" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6 flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Classes Attended</p>
                                <h3 className="text-2xl font-bold">{stats.present_count}/{stats.total_classes}</h3>
                            </div>
                            <div className="p-3 bg-green-100 rounded-full">
                                <CheckCircle className="h-5 w-5 text-green-600" />
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* My Classes Widget (2/3 width) */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold flex items-center gap-2">
                            <Clock className="w-5 h-5 text-primary" /> Today's Schedule
                        </h2>
                    </div>

                    <div className="space-y-4">
                        {classes.length > 0 ? (
                            classes.map((cls) => (
                                <Card key={cls.ID} className="hover:shadow-md transition-all border-l-4 border-l-blue-500">
                                    <CardContent className="p-5">
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                            <div className="flex gap-4 items-start">
                                                <div className="flex flex-col items-center justify-center min-w-[80px] bg-slate-50 rounded-lg border p-2">
                                                    <span className="text-xs font-bold text-muted-foreground">{cls.start_time}</span>
                                                    <div className="h-4 w-px bg-border my-1"></div>
                                                    <span className="text-xs font-bold text-muted-foreground">{cls.end_time}</span>
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-lg text-foreground">{cls.subject?.name}</h3>
                                                    <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                                        <span className="font-medium bg-secondary px-2 py-0.5 rounded text-secondary-foreground">{cls.section?.name}</span>
                                                        <span>•</span>
                                                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> Room {cls.room_no}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                                                        {cls.teacher?.email?.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="text-sm">
                                                        <p className="font-medium text-slate-700">Teacher</p>
                                                        <p className="text-xs text-muted-foreground">{cls.teacher?.email}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        ) : (
                            <div className="text-center py-16 border rounded-xl bg-slate-50/50">
                                <div className="bg-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 shadow-sm">
                                    <Calendar className="w-6 h-6 text-muted-foreground/50" />
                                </div>
                                <h3 className="font-medium text-foreground">No classes scheduled today</h3>
                            </div>
                        )}
                    </div>
                </div>



                {/* Right Column: Quick Actions & Notices (1/3 width) */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Quick Actions</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-3">
                            {quickActions.map((action) => (
                                <Link key={action.title} href={action.href} className="flex flex-col items-center p-3 rounded-lg border hover:bg-slate-50 transition-colors text-center">
                                    <div className={cn("p-2 rounded-full mb-2", action.bg)}>
                                        <action.icon className={cn("w-4 h-4", action.color)} />
                                    </div>
                                    <span className="text-xs font-medium">{action.title}</span>
                                </Link>
                            ))}
                        </CardContent>
                    </Card>

                    {/* Subject Wise Attendance */}
                    {stats?.subject_attendance && stats.subject_attendance.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Attendance Breakdown</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {stats.subject_attendance.map((subject, idx) => (
                                    <div key={idx} className="space-y-1">
                                        <div className="flex justify-between text-xs">
                                            <span className="font-medium">{subject.subject_name}</span>
                                            <span className={cn("font-bold", subject.percentage < 75 ? "text-red-500" : "text-green-600")}>
                                                {subject.percentage.toFixed(0)}%
                                            </span>
                                        </div>
                                        <Progress
                                            value={subject.percentage}
                                            className="h-1.5"
                                            indicatorClassName={subject.percentage < 75 ? "bg-red-500" : "bg-green-500"}
                                        />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    )}

                    {/* Events & Placements */}
                    <div className="grid gap-4">
                        {stats?.todays_events && stats.todays_events.length > 0 && (
                            <Card className="bg-blue-50/50 border-blue-100">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-semibold text-blue-700 flex items-center gap-2">
                                        <Calendar className="w-4 h-4" /> Events Today
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2">
                                    {stats.todays_events.map(event => (
                                        <div key={event.ID} className="text-sm border-l-2 border-blue-400 pl-2">
                                            <div className="font-bold">{event.title}</div>
                                            <div className="text-xs text-muted-foreground">{event.venue}</div>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        )}

                        {stats?.placement_deadlines && stats.placement_deadlines.length > 0 && (
                            <Card className="bg-green-50/50 border-green-100">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-semibold text-green-700 flex items-center gap-2">
                                        <Briefcase className="w-4 h-4" /> Job Deadlines
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2">
                                    {stats.placement_deadlines.map(job => (
                                        <div key={job.ID} className="text-sm border-l-2 border-green-400 pl-2">
                                            <div className="font-bold">{job.company}</div>
                                            <div className="text-xs text-muted-foreground">Due: {new Date(job.deadline).toLocaleDateString()}</div>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Recent Notices */}
                    <div className="space-y-3">
                        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground px-1">Recent Notices</h3>
                        {stats?.recent_notices && stats.recent_notices.length > 0 ? (
                            stats.recent_notices.map(notice => (
                                <Alert key={notice.ID} className="bg-white border hover:shadow-sm transition-all">
                                    <AlertTitle className="font-semibold text-sm mb-1 flex justify-between">
                                        {notice.title}
                                        <span className="text-[10px] font-normal text-muted-foreground bg-slate-100 px-1.5 py-0.5 rounded">
                                            {notice.user?.role || "Admin"}
                                        </span>
                                    </AlertTitle>
                                    <AlertDescription className="text-xs text-muted-foreground line-clamp-2">{notice.content}</AlertDescription>
                                </Alert>
                            ))
                        ) : (
                            <p className="text-sm text-muted-foreground px-1">No new notices.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
