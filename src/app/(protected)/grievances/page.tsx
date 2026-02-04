"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { AlertCircle, Plus, MessageSquare, Clock, CheckCircle, XCircle } from "lucide-react"
import { fetchMyGrievances, createGrievance } from "@/lib/api"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { getAuthToken } from "@/lib/auth-token"

interface Grievance {
    ID: number
    CreatedAt: string
    title: string
    description: string
    status: 'OPEN' | 'RESOLVED' | 'REJECTED'
}

export default function GrievancesPage() {
    const [grievances, setGrievances] = useState<Grievance[]>([])
    const [loading, setLoading] = useState(true)
    const [createOpen, setCreateOpen] = useState(false)
    const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null)

    // Form
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        loadGrievances()
    }, [])

    const loadGrievances = () => {
        const token = getAuthToken()
        if (!token) {
            setLoading(false)
            setStatus({ type: 'error', message: "Please log in to view your grievances." })
            return
        }
        setLoading(true)
        fetchMyGrievances(token)
            .then(setGrievances)
            .catch((error) => {
                console.error("Error fetching grievances:", error)
                // Check if it's an authentication error
                if (error.message?.includes("401") || error.message?.includes("Invalid token")) {
                    setStatus({
                        type: 'error',
                        message: "Your session has expired. Please log out and log in again."
                    })
                } else {
                    setStatus({
                        type: 'error',
                        message: error.message || "Failed to load grievances. Please try again."
                    })
                }
            })
            .finally(() => setLoading(false))
    }

    const handleSubmit = async () => {
        const token = getAuthToken()
        if (!token) {
            setStatus({ type: 'error', message: "Please log in to submit a grievance." })
            return
        }
        if (!title.trim() || !description.trim()) {
            setStatus({ type: 'error', message: "Please fill in all fields." })
            return
        }
        setSubmitting(true)
        try {
            await createGrievance(token, { title, description })
            setStatus({ type: 'success', message: "Grievance submitted successfully. The administration will review it shortly." })
            setCreateOpen(false)
            setTitle("")
            setDescription("")
            loadGrievances()
        } catch (error: any) {
            console.error("Error submitting grievance:", error)
            if (error.message?.includes("401") || error.message?.includes("Invalid token")) {
                setStatus({ type: 'error', message: "Your session has expired. Please log out and log in again." })
            } else {
                setStatus({ type: 'error', message: error.message || "Failed to submit grievance. Please try again." })
            }
        } finally {
            setSubmitting(false)
        }
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'RESOLVED': return <CheckCircle className="h-4 w-4 text-green-500" />
            case 'REJECTED': return <XCircle className="h-4 w-4 text-red-500" />
            default: return <Clock className="h-4 w-4 text-yellow-500" />
        }
    }

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'RESOLVED': return 'default'
            case 'REJECTED': return 'destructive'
            default: return 'secondary'
        }
    }

    return (
        <div className="p-8 max-w-5xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold flex items-center gap-2">
                    <MessageSquare className="h-8 w-8 text-orange-600" />
                    My Grievances
                </h1>
                <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                    <DialogTrigger asChild>
                        <Button className="bg-orange-600 hover:bg-orange-700">
                            <Plus className="mr-2 h-4 w-4" /> Raise Grievance
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Raise a New Grievance</DialogTitle>
                            <DialogDescription>
                                Please describe your issue in detail. The administration will be notified.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label htmlFor="title">Subject</Label>
                                <Input
                                    id="title"
                                    placeholder="e.g. Issue with library books"
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="desc">Description</Label>
                                <Textarea
                                    id="desc"
                                    placeholder="Describe the issue..."
                                    className="min-h-[100px]"
                                    value={description}
                                    onChange={e => setDescription(e.target.value)}
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="ghost" onClick={() => setCreateOpen(false)}>Cancel</Button>
                            <Button onClick={handleSubmit} disabled={submitting} className="bg-orange-600 hover:bg-orange-700">
                                {submitting ? "Submitting..." : "Submit Grievance"}
                            </Button>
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

            {loading ? (
                <div>Loading grievances...</div>
            ) : grievances.length === 0 ? (
                <div className="text-center py-16 bg-slate-50 rounded-xl border-dashed border-2">
                    <AlertCircle className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-lg font-medium text-slate-500">You have not raised any grievances.</h3>
                    <p className="text-sm text-slate-400 mb-4">If you face any issues, utilize the option above to report them.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {grievances.map((g) => (
                        <Card key={g.ID} className="hover:shadow-md transition-shadow">
                            <CardHeader className="pb-2">
                                <div className="flex justify-between items-start">
                                    <CardTitle className="text-lg font-semibold">{g.title}</CardTitle>
                                    <Badge variant={getStatusVariant(g.status) as any} className="flex items-center gap-1">
                                        {getStatusIcon(g.status)} {g.status}
                                    </Badge>
                                </div>
                                <CardDescription>
                                    Submitted on {new Date(g.CreatedAt).toLocaleDateString()}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-slate-700 whitespace-pre-wrap">{g.description}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}
