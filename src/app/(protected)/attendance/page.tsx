"use client"

import { useEffect, useState, Suspense } from "react"
import { getAuthToken } from "@/lib/auth-token"
import { useSearchParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { fetchClassStudents, markAttendance, fetchMyClasses, fetchAttendanceHistory } from "@/lib/api"
import { Student, ClassSession } from "@/lib/types" // Ensure AttendanceRecord is imported or defined if needed
import { Loader2, Save, Calendar, Clock, ChevronRight, Users, AlertCircle, CheckCircle, XCircle } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

function StudentAttendanceHistory() {
    const [history, setHistory] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const token = getAuthToken()
        if (token) {
            fetchAttendanceHistory(token)
                .then(data => setHistory(data))
                .catch(console.error)
                .finally(() => setLoading(false))
        }
    }, [])

    if (loading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold flex items-center gap-2">
                <Calendar className="w-8 h-8 text-blue-600" />
                My Attendance History
            </h1>
            <Card>
                <CardHeader>
                    <CardTitle>Class Attendance Log</CardTitle>
                </CardHeader>
                <CardContent>
                    {history.length > 0 ? (
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Subject</TableHead>
                                        <TableHead>Teacher</TableHead>
                                        <TableHead className="text-right">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {history.map((record, idx) => (
                                        <TableRow key={idx}>
                                            <TableCell className="font-medium">{new Date(record.date).toLocaleDateString()}</TableCell>
                                            <TableCell>
                                                <div>{record.Subject?.name || "Unknown Subject"}</div>
                                                <div className="text-xs text-muted-foreground">{record.Subject?.code}</div>
                                            </TableCell>
                                            <TableCell className="text-sm text-muted-foreground">{record.Teacher?.email || "N/A"}</TableCell>
                                            <TableCell className="text-right">
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${record.status === "PRESENT"
                                                    ? "bg-green-100 text-green-700 border border-green-200"
                                                    : "bg-red-100 text-red-700 border border-red-200"
                                                    }`}>
                                                    {record.status === "PRESENT" ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                                                    {record.status}
                                                </span>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    ) : (
                        <div className="text-center py-12 text-muted-foreground">
                            No attendance records found.
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}

function AttendanceForm() {
    const searchParams = useSearchParams()
    const router = useRouter()
    const sectionId = searchParams.get("section_id")
    const subjectId = searchParams.get("subject_id")

    const [students, setStudents] = useState<Student[]>([])
    const [classes, setClasses] = useState<ClassSession[]>([])
    const [submitting, setSubmitting] = useState(false)
    const [attendance, setAttendance] = useState<Record<number, boolean>>({}) // ID -> isPresent
    const [reason, setReason] = useState("")
    const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null)

    useEffect(() => {
        const token = getAuthToken()
        if (!token) return

        if (sectionId && subjectId) {
            // Mode 1: Mark Attendance for specific class
            fetchClassStudents(token, parseInt(sectionId))
                .then(data => {
                    setStudents(data)
                    const initial: Record<number, boolean> = {}
                    data.forEach(s => initial[s.ID] = true)
                    setAttendance(initial)
                })
                .catch(err => {
                    setStatus({ type: 'error', message: "Failed to load students" })
                    console.error(err)
                })
        } else {
            // Mode 2: Select Class
            fetchMyClasses(token)
                .then(data => setClasses(data))
                .catch(err => console.error("Failed to load classes", err))
        }
    }, [sectionId, subjectId])

    const handleToggle = (id: number) => {
        setAttendance(prev => ({ ...prev, [id]: !prev[id] }))
    }

    const handleSubmit = async () => {
        const token = getAuthToken()
        if (!token || !sectionId || !subjectId) return

        setSubmitting(true)
        setStatus(null)
        try {
            const payload = {
                section_id: parseInt(sectionId),
                subject_id: parseInt(subjectId),
                date: new Date().toISOString().split('T')[0], // Today YYYY-MM-DD
                reason: reason,
                students: Object.entries(attendance).map(([id, isPresent]) => ({
                    student_id: parseInt(id),
                    status: isPresent ? "PRESENT" : "ABSENT"
                }))
            }
            await markAttendance(token, payload)
            setStatus({ type: 'success', message: "Attendance marked successfully" })
            setTimeout(() => router.push("/dashboard"), 1500)
        } catch (error: any) {
            setStatus({ type: 'error', message: error.message })
        } finally {
            setSubmitting(false)
        }
    }

    // SELECTION MODE
    if (!sectionId || !subjectId) {
        return (
            <div className="p-8 max-w-4xl mx-auto space-y-6">
                <h1 className="text-3xl font-bold">Select Class</h1>
                <p className="text-muted-foreground">Choose a class to mark attendance for.</p>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {classes.length > 0 ? (
                        classes.map((cls) => (
                            <Card key={cls.ID} className="hover:shadow-lg transition-shadow cursor-pointer border-l-4 border-l-primary" onClick={() => router.push(`/attendance?section_id=${cls.section_id}&subject_id=${cls.subject_id}`)}>
                                <CardHeader className="pb-2">
                                    <div className="flex justify-between items-start">
                                        <CardTitle className="text-lg">{cls.subject?.name}</CardTitle>
                                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                                    </div>
                                    <div className="text-sm font-medium text-muted-foreground">{cls.section?.course?.code} • {cls.section?.name}</div>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center gap-4 text-sm text-slate-600">
                                        <div className="flex items-center gap-1">
                                            <Calendar className="h-3 w-3" /> {cls.day}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Clock className="h-3 w-3" /> {cls.start_time}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <div className="col-span-full text-center py-10 text-muted-foreground">
                            No classes found assigned to you.
                        </div>
                    )}
                </div>
            </div>
        )
    }

    // FORM MODE
    return (
        <div className="p-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Mark Attendance</h1>
                <div className="text-muted-foreground">Date: {new Date().toLocaleDateString()}</div>
            </div>

            {status && (
                <Alert variant={status.type === 'error' ? "destructive" : "default"} className={status.type === 'success' ? "border-green-500 text-green-600" : ""}>
                    <AlertTitle>{status.type === 'success' ? "Success" : "Error"}</AlertTitle>
                    <AlertDescription>{status.message}</AlertDescription>
                </Alert>
            )}

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5 text-primary" />
                        Students List <span className="text-sm font-normal text-muted-foreground ml-2">({students.length} Total)</span>
                    </CardTitle>
                </CardHeader>
                <div className="rounded-md border overflow-hidden">
                    <Table>
                        <TableHeader className="bg-slate-50">
                            <TableRow>
                                <TableHead className="w-[80px]">No.</TableHead>
                                <TableHead>Student Details</TableHead>
                                <TableHead className="text-right">Status</TableHead>
                                <TableHead className="w-[100px] text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {students.map((student, idx) => (
                                <TableRow key={student.ID} className="hover:bg-slate-50/50 transition-colors">
                                    <TableCell className="font-mono text-muted-foreground">#{idx + 1}</TableCell>
                                    <TableCell>
                                        <div className="font-medium text-foreground">{student.email}</div>
                                        <div className="text-xs text-muted-foreground">Student ID: {student.ID}</div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${attendance[student.ID]
                                            ? "bg-green-100 text-green-700 border border-green-200"
                                            : "bg-red-100 text-red-700 border border-red-200"
                                            }`}>
                                            {attendance[student.ID] ? "PRESENT" : "ABSENT"}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Switch
                                            checked={attendance[student.ID]}
                                            onCheckedChange={() => handleToggle(student.ID)}
                                            className="data-[state=checked]:bg-green-600"
                                        />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </Card>

            <div className="mt-8 pt-6 border-t bg-slate-50/30 -mx-6 px-6 pb-2">
                <div className="flex flex-col md:flex-row gap-6 items-end justify-between">
                    <div className="grid w-full max-w-lg items-center gap-2">
                        <Label htmlFor="reason" className="text-sm font-semibold text-foreground">Reason for Correction</Label>
                        <Input
                            id="reason"
                            placeholder="Required for manual updates (e.g., 'Late arrival verified')"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="bg-white"
                        />
                        <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            Changes to existing records will be logged in the audit trail.
                        </p>
                    </div>
                    <Button onClick={handleSubmit} disabled={submitting} className="w-full md:w-auto min-w-[180px] shadow-lg shadow-primary/20" size="lg">
                        {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        Submit Attendance
                    </Button>
                </div>
            </div>
        </div>
    )
}

export default function AttendancePage() {
    const [role, setRole] = useState<string | null>(null)

    useEffect(() => {
        setRole(localStorage.getItem("role"))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    if (role === "STUDENT") {
        return <StudentAttendanceHistory />
    }

    return (
        <Suspense fallback={<div>Loading...</div>}>
            <AttendanceForm />
        </Suspense>
    )
}
