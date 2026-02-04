"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, Clock, MapPin, AlertCircle, FileText, MessageSquare, Folder, BarChart2, ClipboardList, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ClassSession } from "@/lib/types"
import { fetchMyClasses, fetchDashboardStats } from "@/lib/api"
import { cn } from "@/lib/utils"
import { TeacherDashboardStats } from "@/lib/types"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export function TeacherDashboard() {
    const [classes, setClasses] = useState<ClassSession[]>([])
    const [stats, setStats] = useState<TeacherDashboardStats | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const token = localStorage.getItem("token")
        if (token) {
            Promise.all([
                fetchMyClasses(token),
                fetchDashboardStats(token)
            ])
                .then(([classesData, statsData]) => {
                    const days = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
                    const todayUpper = days[new Date().getDay()];
                    const todaysClasses = classesData.filter((c: ClassSession) => c.day === todayUpper);
                    setClasses(todaysClasses);
                    setStats(statsData);
                })
                .catch(console.error)
                .finally(() => setLoading(false))
        }
    }, [])

    const quickActions = [
        { title: "Start Attendance", href: "/attendance", icon: CheckCircle, color: "text-green-600", bg: "bg-green-100" },
        { title: "Review Assignments", href: "/teacher/assignments", icon: FileText, color: "text-purple-600", bg: "bg-purple-100" },
        { title: "Manage Tests", href: "/teacher/tests", icon: ClipboardList, color: "text-orange-600", bg: "bg-orange-100" },
        { title: "Class Channel", href: "/timetable", icon: MessageSquare, color: "text-blue-600", bg: "bg-blue-100" },
        { title: "Resources", href: "/teacher/resources", icon: Folder, color: "text-pink-600", bg: "bg-pink-100" },
        { title: "Analytics", href: "/teacher/analytics", icon: BarChart2, color: "text-indigo-600", bg: "bg-indigo-100" },
    ]

    if (loading) {
        return <div className="p-8 text-center">Loading dashboard...</div>
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Hero Section */}
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-primary to-purple-600 p-8 md:p-12 text-white shadow-2xl">
                <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-black/10 rounded-full blur-3xl"></div>

                <div className="relative z-10">
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
                        Welcome Back, Teacher
                    </h1>
                    <p className="text-primary-foreground/90 text-lg max-w-2xl">
                        Here's your schedule and pending tasks for today. Have a productive day!
                    </p>
                </div>
            </div>

            {/* Quick Actions Row */}
            <div>
                <h2 className="text-lg font-semibold mb-4 px-1">Quick Actions</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {quickActions.map((action) => (
                        <Link key={action.title} href={action.href} className="group flex flex-col items-center justify-center p-4 bg-white border rounded-xl shadow-sm hover:shadow-md hover:border-primary/30 transition-all">
                            <div className={cn("p-3 rounded-full mb-3 group-hover:scale-110 transition-transform", action.bg)}>
                                <action.icon className={cn("h-6 w-6", action.color)} />
                            </div>
                            <span className="text-xs font-semibold text-center text-slate-700 group-hover:text-primary">{action.title}</span>
                        </Link>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* My Classes Widget (2/3 width) */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="glass border-none shadow-md overflow-hidden">
                        <CardHeader className="bg-slate-50/50 border-b">
                            <CardTitle className="flex items-center gap-2 text-xl">
                                <Calendar className="h-5 w-5 text-primary" /> My Classes
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            {classes.length > 0 ? (
                                <div className="divide-y divide-border/50">
                                    {classes.map((cls) => (
                                        <div key={cls.ID} className="p-6 hover:bg-slate-50/50 transition-colors">
                                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                                <div className="flex gap-6 items-start">
                                                    <div className="flex flex-col items-center justify-center min-w-[100px] bg-white rounded-xl shadow-sm border p-3">
                                                        <Clock className="w-5 h-5 text-primary mb-1" />
                                                        <span className="text-xs font-bold text-muted-foreground uppercase">{cls.start_time}</span>
                                                        <span className="w-px h-2 bg-border my-1"></span>
                                                        <span className="text-xs font-bold text-muted-foreground uppercase">{cls.end_time}</span>
                                                    </div>
                                                    <div>
                                                        <h3 className="font-bold text-lg md:text-xl text-foreground">{cls.subject?.name}</h3>
                                                        <p className="text-sm text-muted-foreground font-medium mb-1">
                                                            {cls.section?.course?.code} • {cls.section?.name}
                                                        </p>
                                                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs font-semibold">
                                                            <MapPin className="w-3 h-3" /> Room {cls.room_no}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap gap-2">
                                                    <Button asChild size="sm" className="bg-teal-600 hover:bg-teal-700">
                                                        <Link href={`/lecture/${cls.ID}`}>
                                                            <CheckCircle className="mr-1 h-3 w-3" /> Attendance
                                                        </Link>
                                                    </Button>
                                                    <Button asChild size="sm" variant="outline">
                                                        <Link href={`/channels/${cls.section_id}_${cls.subject_id}`}>
                                                            <MessageSquare className="mr-1 h-3 w-3" /> Channel
                                                        </Link>
                                                    </Button>
                                                    <Button size="sm" variant="secondary">
                                                        <Link href={`/teacher/students?section=${cls.section_id}`}>
                                                            Students
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-16">
                                    <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Calendar className="w-8 h-8 text-muted-foreground/50" />
                                    </div>
                                    <h3 className="text-lg font-medium text-foreground">No classes scheduled</h3>
                                    <p className="text-muted-foreground">Enjoy your free day!</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column: Pending Tasks, Analytics, Notices (1/3 width) */}
                <div className="space-y-6">
                    {/* Pending Tasks */}
                    {stats && (
                        <Card className="glass border-none hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium text-muted-foreground">Pending Tasks</CardTitle>
                                <div className="p-2 bg-orange-100 rounded-full dark:bg-orange-900/30">
                                    <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-muted-foreground">Attendance not taken</span>
                                        <span className={`font-bold px-2 py-0.5 rounded-full ${stats.pending_attendance > 0 ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-600"}`}>
                                            {stats.pending_attendance}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-muted-foreground">Assignments to review</span>
                                        <span className={`font-bold px-2 py-0.5 rounded-full ${stats.assignments_review > 0 ? "bg-purple-100 text-purple-700" : "bg-slate-100 text-slate-600"}`}>
                                            {stats.assignments_review}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-muted-foreground">Tests to evaluate</span>
                                        <span className={`font-bold px-2 py-0.5 rounded-full ${stats.tests_evaluate > 0 ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600"}`}>
                                            {stats.tests_evaluate}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-muted-foreground">Leave/OD requests</span>
                                        <span className={`font-bold px-2 py-0.5 rounded-full ${stats.pending_leaves > 0 ? "bg-orange-100 text-orange-700" : "bg-slate-100 text-slate-600"}`}>
                                            {stats.pending_leaves}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Mini Analytics Card */}
                    {stats && (
                        <Card className="glass border-none shadow-sm">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <BarChart2 className="h-4 w-4 text-indigo-500" />
                                    Attendance Trends
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="mb-4">
                                    <div className="flex justify-between items-end mb-1">
                                        <span className="text-sm text-muted-foreground">This Week</span>
                                        <span className="text-2xl font-bold text-indigo-600">{stats.attendance_trend || 78}%</span>
                                    </div>
                                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                        <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${stats.attendance_trend || 78}%` }}></div>
                                    </div>
                                </div>

                                {stats.absent_students && stats.absent_students.length > 0 && (
                                    <div>
                                        <h4 className="text-xs font-semibold text-muted-foreground mb-2">Frequently Absent</h4>
                                        <div className="space-y-2">
                                            {stats.absent_students.map((name, i) => (
                                                <div key={i} className="flex items-center gap-2 text-sm bg-red-50 p-2 rounded border border-red-100">
                                                    <AlertCircle className="w-3 h-3 text-red-500" />
                                                    <span className="text-slate-700">{name}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}

                    {/* Recent Notices */}
                    {stats?.recent_notices && stats.recent_notices.length > 0 && (
                        <Card className="glass border-none shadow-sm">
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <span className="w-1 h-6 bg-primary rounded-full"></span>
                                    Recent Notices
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {stats.recent_notices.map(notice => (
                                    <Alert key={notice.ID} className="bg-white/50 border-primary/20 hover:bg-white/80 transition-colors">
                                        <AlertTitle className="font-semibold text-primary">{notice.title}</AlertTitle>
                                        <AlertDescription className="text-muted-foreground">{notice.content}</AlertDescription>
                                    </Alert>
                                ))}
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    )
}
