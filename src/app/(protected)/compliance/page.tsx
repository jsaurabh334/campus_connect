"use client"

import { useEffect, useState } from "react"
import { getAuthToken } from "@/lib/auth-token"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Download, Loader2 } from "lucide-react"

// --- Interface Definitions ---
interface FacultyWorkload {
    teacher_name: string; department: string; total_classes: number; distinct_subjects: number
}
interface AttendanceReport {
    student_name: string; email: string; total_classes: number; attended: number; percentage: number
}
interface EventReport {
    title: string; date: string; type: string; venue: string; organizer: string; status: string
}
interface PlacementData {
    student_name: string; company: string; role: string; status: string; applied_on: string
}
interface PlacementStats {
    total_jobs: number; total_applications: number; active_jobs: number; avg_applications_job: number
}

// --- CSV Helper ---
const downloadCSV = (data: any[], filename: string) => {
    if (!data || data.length === 0) return alert("No data to export")
    const headers = Object.keys(data[0]).join(",")
    const rows = data.map(obj => Object.values(obj).map(v => `"${v}"`).join(",")).join("\n")
    const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + rows
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", filename)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
}

export default function CompliancePage() {
    const [token, setToken] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)

    // Data State
    const [workload, setWorkload] = useState<FacultyWorkload[]>([])
    const [attendance, setAttendance] = useState<AttendanceReport[]>([])
    const [events, setEvents] = useState<EventReport[]>([])
    const [placementData, setPlacementData] = useState<PlacementData[]>([])
    const [placementStats, setPlacementStats] = useState<PlacementStats | null>(null)

    useEffect(() => {
        const t = getAuthToken()
        if (t) setToken(t)
        else setLoading(false)
    }, [])

    useEffect(() => {
        if (!token) return
        const fetchData = async () => {
            try {
                const headers = { Authorization: `Bearer ${token}` }
                const [resWorkload, resPlacement, resAtt, resEvt, resPlaceData] = await Promise.all([
                    fetch("http://localhost:8080/api/compliance/faculty-workload", { headers }),
                    fetch("http://localhost:8080/api/compliance/placements", { headers }),
                    fetch("http://localhost:8080/api/compliance/attendance", { headers }),
                    fetch("http://localhost:8080/api/compliance/events", { headers }),
                    fetch("http://localhost:8080/api/compliance/placement-data", { headers })
                ])
                if (resWorkload.ok) setWorkload(await resWorkload.json())
                if (resPlacement.ok) setPlacementStats(await resPlacement.json())
                if (resAtt.ok) setAttendance(await resAtt.json())
                if (resEvt.ok) setEvents(await resEvt.json())
                if (resPlaceData.ok) setPlacementData(await resPlaceData.json())
            } catch (error) {
                console.error("Failed to fetch compliance reports", error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [token])

    if (loading) {
        return <div className="p-8 flex items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
    }

    return (
        <div className="p-8 space-y-8 max-w-7xl mx-auto">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Data & Compliance</h1>
                    <p className="text-muted-foreground mt-2">NAAC/NBA Ready Reports & Exports.</p>
                </div>
            </div>

            {/* Placement Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="pb-2"><CardDescription>Active Jobs</CardDescription><CardTitle>{placementStats?.active_jobs || 0}</CardTitle></CardHeader>
                </Card>
                <Card>
                    <CardHeader className="pb-2"><CardDescription>Total Applications</CardDescription><CardTitle>{placementStats?.total_applications || 0}</CardTitle></CardHeader>
                </Card>
            </div>

            <Tabs defaultValue="workload" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="workload">Faculty Workload</TabsTrigger>
                    <TabsTrigger value="attendance">Attendance</TabsTrigger>
                    <TabsTrigger value="events">Events</TabsTrigger>
                    <TabsTrigger value="placements">Placements</TabsTrigger>
                </TabsList>

                {/* 1. Faculty Workload */}
                <TabsContent value="workload" className="space-y-4">
                    <div className="flex justify-end">
                        <Button onClick={() => downloadCSV(workload, "faculty_workload.csv")} variant="outline" className="gap-2">
                            <Download className="h-4 w-4" /> Export CSV
                        </Button>
                    </div>
                    <Card><CardContent className="pt-6">
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader><TableRow><TableHead>Teacher</TableHead><TableHead>Dept</TableHead><TableHead>Classes</TableHead></TableRow></TableHeader>
                                <TableBody>{workload.slice(0, 10).map((w, i) => (
                                    <TableRow key={i}><TableCell>{w.teacher_name}</TableCell><TableCell>{w.department}</TableCell><TableCell>{w.total_classes}</TableCell></TableRow>
                                ))}</TableBody>
                            </Table>
                        </div>
                    </CardContent></Card>
                </TabsContent>

                {/* 2. Attendance */}
                <TabsContent value="attendance" className="space-y-4">
                    <div className="flex justify-end">
                        <Button onClick={() => downloadCSV(attendance, "attendance_report.csv")} variant="outline" className="gap-2">
                            <Download className="h-4 w-4" /> Export CSV
                        </Button>
                    </div>
                    <Card><CardContent className="pt-6">
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Classes</TableHead><TableHead>Attended</TableHead><TableHead>%</TableHead></TableRow></TableHeader>
                                <TableBody>{attendance.slice(0, 10).map((w, i) => (
                                    <TableRow key={i}>
                                        <TableCell>{w.student_name}</TableCell>
                                        <TableCell>{w.total_classes}</TableCell>
                                        <TableCell>{w.attended}</TableCell>
                                        <TableCell className={w.percentage < 75 ? "text-red-500 font-bold" : "text-green-600"}>{w.percentage.toFixed(1)}%</TableCell>
                                    </TableRow>
                                ))}</TableBody>
                            </Table>
                        </div>
                    </CardContent></Card>
                </TabsContent>

                {/* 3. Events */}
                <TabsContent value="events" className="space-y-4">
                    <div className="flex justify-end">
                        <Button onClick={() => downloadCSV(events, "events_log.csv")} variant="outline" className="gap-2">
                            <Download className="h-4 w-4" /> Export CSV
                        </Button>
                    </div>
                    <Card><CardContent className="pt-6">
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Date</TableHead><TableHead>Venue</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                                <TableBody>{events.slice(0, 10).map((e, i) => (
                                    <TableRow key={i}><TableCell>{e.title}</TableCell><TableCell>{new Date(e.date).toLocaleDateString()}</TableCell><TableCell>{e.venue}</TableCell><TableCell>{e.status}</TableCell></TableRow>
                                ))}</TableBody>
                            </Table>
                        </div>
                    </CardContent></Card>
                </TabsContent>

                {/* 4. Placement Data */}
                <TabsContent value="placements" className="space-y-4">
                    <div className="flex justify-end">
                        <Button onClick={() => downloadCSV(placementData, "placement_data.csv")} variant="outline" className="gap-2">
                            <Download className="h-4 w-4" /> Export CSV
                        </Button>
                    </div>
                    <Card><CardContent className="pt-6">
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Company</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                                <TableBody>{placementData.slice(0, 10).map((d, i) => (
                                    <TableRow key={i}><TableCell>{d.student_name}</TableCell><TableCell>{d.company}</TableCell><TableCell>{d.role}</TableCell><TableCell>{d.status}</TableCell></TableRow>
                                ))}</TableBody>
                            </Table>
                        </div>
                    </CardContent></Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
