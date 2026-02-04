"use client"

import { useEffect, useState } from "react"
import { getAuthToken } from "@/lib/auth-token"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Building2, ChevronLeft, CheckCircle, AlertTriangle, ArrowRight } from "lucide-react"
import { fetchPlacementJobs, applyForJob } from "@/lib/api"
import { PlacementJob } from "@/lib/types"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function JobDetailPage() {
    const params = useParams()
    const router = useRouter()
    const jobId = params.id as string
    const [job, setJob] = useState<PlacementJob | null>(null)
    const [loading, setLoading] = useState(true)
    const [applying, setApplying] = useState(false)
    const [status, setStatus] = useState<{ type: 'success' | 'error' | 'warning', message: string, code?: string } | null>(null)

    useEffect(() => {
        const token = getAuthToken()
        if (token) {
            // Fetch all jobs and find the one matching ID (Since we don't have getJobById public API yet, or reuse fetchPlacementJobs)
            // Ideally should have a specific API, but filtering client side for now as per previous pattern
            fetchPlacementJobs(token)
                .then(data => {
                    const found = data.find((j: PlacementJob) => j.ID.toString() === jobId)
                    setJob(found || null)
                })
                .catch(console.error)
                .finally(() => setLoading(false))
        }
    }, [jobId])

    const handleApply = async () => {
        const token = getAuthToken()
        if (!token || !job) return
        setApplying(true)
        setStatus(null)
        try {
            await applyForJob(token, job.ID)
            setStatus({ type: 'success', message: 'Application submitted successfully! Good luck.' })
        } catch (error: any) {
            // Log the full error for debugging
            console.error('Application error:', error)
            // Ensure error is an object with expected properties
            const errorObj = error && typeof error === 'object' ? error : {}
            const errorCode = errorObj.code || 'UNKNOWN_ERROR'
            const errorMessage = errorObj.error || errorObj.message || 'Failed to submit application.'

            if (errorCode === 'PROFILE_INCOMPLETE') {
                setStatus({
                    type: 'warning',
                    message: errorMessage,
                    code: 'PROFILE_INCOMPLETE'
                })
            } else {
                setStatus({
                    type: 'error',
                    message: errorMessage
                })
            }
        } finally {
            setApplying(false)
        }
    }

    if (loading) return <div className="p-8">Loading job details...</div>
    if (!job) return <div className="p-8">Job not found.</div>

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-6">
            <Button variant="ghost" onClick={() => router.back()} className="mb-4">
                <ChevronLeft className="mr-2 h-4 w-4" /> Back to Placements
            </Button>

            {status && (
                <Alert variant={status.type === 'error' ? "destructive" : status.type === 'warning' ? "default" : "default"} className={status.type === 'success' ? "border-green-500 bg-green-50 text-green-700" : status.type === 'warning' ? "border-yellow-500 bg-yellow-50 text-yellow-800" : ""}>
                    {status.type === 'success' ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                    <AlertTitle>{status.type === 'success' ? "Success" : status.type === 'warning' ? "Profile Incomplete" : "Error"}</AlertTitle>
                    <AlertDescription className="flex flex-col gap-2">
                        <span>{status.message}</span>
                        {status.code === 'PROFILE_INCOMPLETE' && (
                            <Link href="/profile">
                                <Button size="sm" variant="outline" className="mt-2 bg-white hover:bg-slate-50">
                                    Update Profile Now <ArrowRight className="ml-2 h-3 w-3" />
                                </Button>
                            </Link>
                        )}
                    </AlertDescription>
                </Alert>
            )}

            <Card className="border-t-4 border-t-blue-600 shadow-lg">
                <CardHeader>
                    <div className="flex flex-col md:flex-row justify-between md:items-start gap-4">
                        <div>
                            <CardTitle className="text-3xl font-bold text-slate-900">{job.role}</CardTitle>
                            <h2 className="text-xl font-semibold text-blue-600 mt-1 flex items-center gap-2">
                                <Building2 className="h-5 w-5" /> {job.company}
                            </h2>
                        </div>
                        <div className="px-4 py-2 bg-slate-100 rounded-lg text-center min-w-[120px]">
                            <div className="text-xs text-slate-500 uppercase font-bold">Deadline</div>
                            <div className="font-mono text-lg font-semibold">{new Date(job.deadline).toLocaleDateString()}</div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-8">
                    <section>
                        <h3 className="font-semibold text-lg border-b pb-2 mb-3">Job Description</h3>
                        <div className="prose prose-slate max-w-none text-slate-700 whitespace-pre-wrap">
                            {job.description}
                        </div>
                    </section>
                    <section>
                        <h3 className="font-semibold text-lg border-b pb-2 mb-3">Eligibility & Requirements</h3>
                        <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100 text-slate-700">
                            {job.eligibility}
                        </div>
                    </section>
                </CardContent>
                <CardFooter className="pt-6 border-t bg-slate-50 flex justify-end gap-3 sticky bottom-0 z-10 p-6 md:p-8">
                    <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
                    <Button
                        size="lg"
                        onClick={handleApply}
                        disabled={applying || status?.type === 'success'}
                        className={status?.type === 'success' ? "bg-green-600 hover:bg-green-700" : "bg-blue-600 hover:bg-blue-700"}
                    >
                        {applying ? "Submitting..." : status?.type === 'success' ? "Applied Successfully" : "Apply for Position"}
                    </Button>
                </CardFooter>
            </Card>
        </div>
    )
}
