"use client"

import { useEffect, useState } from "react"
import { getAuthToken } from "@/lib/auth-token"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { fetchJobApplications, fetchPlacementJobs } from "@/lib/api"
import { PlacementJob, PlacementApplication, Student } from "@/lib/types" // Student type extended
import { Loader2, ArrowLeft, Download, ExternalLink, Mail, Phone, MapPin, User } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export default function AdminJobApplicationsPage() {
    const params = useParams()
    const router = useRouter()
    const jobId = params.id as string
    const [job, setJob] = useState<PlacementJob | null>(null)
    const [applications, setApplications] = useState<PlacementApplication[]>([])
    const [loading, setLoading] = useState(true)

    // Profile Modal
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
    const [profileOpen, setProfileOpen] = useState(false)

    useEffect(() => {
        const token = getAuthToken()
        if (token) {
            Promise.all([
                fetchPlacementJobs(token), // Ideally getJobById
                fetchJobApplications(token, parseInt(jobId))
            ]).then(([jobsData, appsData]) => {
                const found = jobsData.find((j: PlacementJob) => j.ID.toString() === jobId)
                setJob(found || null)
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                setApplications(appsData as any)
            }).finally(() => setLoading(false))
        }
    }, [jobId])

    const handleViewProfile = (student: Student) => {
        setSelectedStudent(student)
        setProfileOpen(true)
    }

    if (loading) return <div className="p-8 flex justify-center"><Loader2 className="animate-spin" /></div>
    if (!job) return <div className="p-8">Job not found</div>

    return (
        <div className="p-8 max-w-6xl mx-auto space-y-6">
            <Button variant="ghost" className="mb-4" onClick={() => router.back()}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Jobs
            </Button>

            <div className="flex justify-between items-start border-b pb-6">
                <div>
                    <h1 className="text-3xl font-bold">{job.role}</h1>
                    <div className="text-lg text-muted-foreground">{job.company}</div>
                </div>
                <div className="text-right">
                    <div className="text-2xl font-bold">{applications.length}</div>
                    <div className="text-sm text-muted-foreground">Total Applicants</div>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Candidates</CardTitle>
                    <CardDescription>List of students who applied for this position.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Student</TableHead>
                                <TableHead>Sem</TableHead>
                                <TableHead>Section</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                            {applications.map((app: any) => ( // app.student is present due to Preload
                                <TableRow key={app.ID}>
                                    <TableCell>
                                        <div className="font-medium">{app.student.email}</div> {/* Name if available */}
                                        <div className="text-xs text-muted-foreground">ID: {app.student_id}</div>
                                    </TableCell>
                                    <TableCell>{app.student.semester || "N/A"}</TableCell>
                                    <TableCell>{app.student.SectionID || "N/A"}</TableCell>
                                    <TableCell>
                                        <Badge variant={app.status === 'SELECTED' ? 'default' : 'secondary'}>
                                            {app.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button size="sm" variant="outline" onClick={() => handleViewProfile(app.student)}>
                                            View Profile
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {applications.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                        No applications received yet.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* STUDENT PROFILE DIALOG */}
            <Dialog open={profileOpen} onOpenChange={setProfileOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Candidate Profile</DialogTitle>
                    </DialogHeader>
                    {selectedStudent && (
                        <div className="space-y-6 pt-4">
                            <div className="flex items-start gap-6">
                                <Avatar className="h-24 w-24 border-2 border-indigo-100">
                                    <AvatarImage src={selectedStudent.photo} alt="Student Photo" />
                                    <AvatarFallback className="text-2xl"><User /></AvatarFallback>
                                </Avatar>
                                <div className="space-y-1">
                                    <h3 className="text-xl font-bold">{selectedStudent.email}</h3> {/* Use Name if available */}
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Mail className="h-4 w-4" /> {selectedStudent.email}
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Phone className="h-4 w-4" /> {selectedStudent.phone || "N/A"}
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <MapPin className="h-4 w-4" /> {selectedStudent.address || "N/A"}
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div className="bg-slate-50 p-3 rounded">
                                    <div className="font-semibold text-slate-500 mb-1">Date of Birth</div>
                                    <div>{selectedStudent.dob || "N/A"}</div>
                                </div>
                                <div className="bg-slate-50 p-3 rounded">
                                    <div className="font-semibold text-slate-500 mb-1">Gender</div>
                                    <div>{selectedStudent.gender || "N/A"}</div>
                                </div>
                                <div className="bg-slate-50 p-3 rounded">
                                    <div className="font-semibold text-slate-500 mb-1">Preferred Location</div>
                                    <div>{selectedStudent.preferred_locations || "Any"}</div>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <h4 className="font-semibold flex items-center gap-2 border-b pb-1">
                                    <ExternalLink className="h-4 w-4" /> Professional Links
                                </h4>
                                <div className="flex gap-4">
                                    {selectedStudent.resume_link && (
                                        <a href={selectedStudent.resume_link} target="_blank" rel="noreferrer">
                                            <Button variant="outline" size="sm">
                                                <Download className="mr-2 h-3 w-3" /> Resume
                                            </Button>
                                        </a>
                                    )}
                                    {selectedStudent.portfolio_link && (
                                        <a href={selectedStudent.portfolio_link} target="_blank" rel="noreferrer">
                                            <Button variant="outline" size="sm">Portfolio</Button>
                                        </a>
                                    )}
                                    {selectedStudent.linkedin_link && (
                                        <a href={selectedStudent.linkedin_link} target="_blank" rel="noreferrer">
                                            <Button variant="outline" size="sm">LinkedIn</Button>
                                        </a>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-3">
                                <h4 className="font-semibold border-b pb-1">Skills</h4>
                                <p className="bg-slate-50 p-3 rounded text-sm whitespace-pre-wrap">{selectedStudent.skills || "None listed"}</p>
                            </div>

                            <div className="space-y-3">
                                <h4 className="font-semibold border-b pb-1">Certifications</h4>
                                <p className="bg-slate-50 p-3 rounded text-sm whitespace-pre-wrap">{selectedStudent.certifications || "None listed"}</p>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
