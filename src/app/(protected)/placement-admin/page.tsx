"use client"

import { useEffect, useState } from "react"
import { getAuthToken } from "@/lib/auth-token"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Briefcase, Plus, Trash2, Users, Building2, Calendar } from "lucide-react"
import { fetchPlacementJobs, createPlacementJob, deletePlacementJob } from "@/lib/api"
import { PlacementJob } from "@/lib/types"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function AdminPlacementPage() {
    const [jobs, setJobs] = useState<PlacementJob[]>([])
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [loading, setLoading] = useState(true)
    const [createOpen, setCreateOpen] = useState(false)
    const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null)
    // Form
    const [role, setRole] = useState("")
    const [company, setCompany] = useState("")
    const [description, setDescription] = useState("")
    const [eligibility, setEligibility] = useState("")
    const [deadline, setDeadline] = useState("")

    const loadJobs = () => {
        const token = getAuthToken()
        if (token) {
            fetchPlacementJobs(token)
                .then(setJobs)
                .catch(console.error)
                .finally(() => setLoading(false))
        }
    }

    useEffect(() => {
        loadJobs()
    }, [])

    const handleCreate = async () => {
        const token = getAuthToken()
        if (!token) return
        try {
            await createPlacementJob(token, {
                role,
                company,
                description,
                eligibility,
                deadline: new Date(deadline).toISOString()
            })
            setStatus({ type: 'success', message: "Job created successfully" })
            setCreateOpen(false)
            setRole(""); setCompany(""); setDescription(""); setEligibility(""); setDeadline("")
            loadJobs()
        } catch (error) {
            console.error(error)
            setStatus({ type: 'error', message: "Failed to create job" })
        }
    }

    const handleDelete = async (id: number) => {
        const token = getAuthToken()
        if (!confirm("Are you sure you want to delete this job?")) return
        if (!token) return
        try {
            await deletePlacementJob(token, id)
            loadJobs()
        } catch (error) {
            console.error(error)
        }
    }

    return (
        <div className="p-8 max-w-6xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold flex items-center gap-2">
                    <Briefcase className="h-8 w-8 text-indigo-600" />
                    Manage Placements
                </h1>
                <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                    <DialogTrigger asChild>
                        <Button className="bg-indigo-600 hover:bg-indigo-700">
                            <Plus className="mr-2 h-4 w-4" /> Post New Job
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-xl">
                        <DialogHeader>
                            <DialogTitle>Post New Placement Drive</DialogTitle>
                            <DialogDescription>Enter details for the new job opening.</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label>Role *</Label>
                                    <Input value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. Software Engineer" />
                                </div>
                                <div className="grid gap-2">
                                    <Label>Company *</Label>
                                    <Input value={company} onChange={e => setCompany(e.target.value)} placeholder="e.g. Google" />
                                </div>
                            </div>
                            <div className="grid gap-2">
                                <Label>Description</Label>
                                <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Job details..." />
                                <Label>Eligibility</Label>
                                <Input value={eligibility} onChange={e => setEligibility(e.target.value)} placeholder="e.g. CGPA > 8.0" />
                                <Label>Deadline *</Label>
                                <Input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={handleCreate}>Create Job</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            {status && (
                <Alert variant={status.type === 'error' ? "destructive" : "default"} className={status.type === 'success' ? "border-green-500 bg-green-50 text-green-700" : ""}>
                    <AlertTitle>{status.type === 'success' ? "Success" : "Error"}</AlertTitle>
                    <AlertDescription>{status.message}</AlertDescription>
                </Alert>
            )}

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {jobs.map((job) => (
                    <Card key={job.ID} className="hover:shadow-lg transition-all flex flex-col">
                        <CardHeader className="pb-2 bg-slate-50/50">
                            <div className="flex justify-between items-start">
                                <CardTitle className="text-lg font-bold truncate">{job.role}</CardTitle>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => handleDelete(job.ID)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                            <div className="flex items-center gap-2 text-indigo-600 font-medium text-sm">
                                <Building2 className="h-4 w-4" /> {job.company}
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 pt-4 space-y-4">
                            <div className="flex items-center justify-between text-sm text-slate-500">
                                <div className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    {new Date(job.deadline).toLocaleDateString()}
                                </div>
                            </div>
                            <div className="text-sm bg-slate-100 p-2 rounded text-slate-700 truncate">
                                {job.eligibility}
                            </div>
                        </CardContent>
                        <CardFooter className="pt-2 border-t">
                            <Button asChild variant="outline" className="w-full">
                                <Link href={`/placement-admin/${job.ID}`}>
                                    <Users className="mr-2 h-4 w-4" /> View Applications
                                </Link>
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    )
}
