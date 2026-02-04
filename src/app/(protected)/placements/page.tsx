"use client"

import { useEffect, useState } from "react"
import { getAuthToken } from "@/lib/auth-token"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Briefcase, Calendar, Building2, ChevronRight, AlertCircle } from "lucide-react"
import { fetchPlacementJobs } from "@/lib/api"
import { PlacementJob } from "@/lib/types"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function PlacementsPage() {
    const [jobs, setJobs] = useState<PlacementJob[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const token = getAuthToken()
        if (token) {
            fetchPlacementJobs(token)
                .then(data => setJobs(data))
                .catch(err => {
                    console.error(err)
                    setError("Failed to load placement drives.")
                })
                .finally(() => setLoading(false))
        }
    }, [])

    if (loading) return <div className="p-8">Loading placements...</div>

    return (
        <div className="p-8 max-w-6xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold flex items-center gap-2">
                <Briefcase className="h-8 w-8 text-blue-600" />
                Placement Coordination
            </h1>

            {error && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {jobs.map((job) => (
                    <Card key={job.ID} className="hover:shadow-lg transition-all border-t-4 border-t-blue-500 flex flex-col">
                        <CardHeader className="pb-2">
                            <div className="flex justify-between items-start">
                                <CardTitle className="text-xl font-bold">{job.role}</CardTitle>
                                <div className="p-2 bg-blue-50 rounded-full">
                                    <Building2 className="h-5 w-5 text-blue-600" />
                                </div>
                            </div>
                            <div className="text-sm font-medium text-slate-500 uppercase tracking-wide">{job.company}</div>
                        </CardHeader>
                        <CardContent className="flex-1 space-y-4">
                            <div className="space-y-2 text-sm text-slate-600">
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4 text-slate-400" />
                                    <span>Deadline: {new Date(job.deadline).toLocaleDateString()}</span>
                                </div>
                                <p className="text-sm text-slate-600 line-clamp-3">
                                    {job.description}
                                </p>
                                <div className="text-xs font-semibold bg-slate-100 text-slate-600 px-2 py-1 rounded w-fit">
                                    {job.eligibility}
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter className="pt-2 border-t bg-slate-50/50">
                            <Link href={`/placements/${job.ID}`} className="w-full">
                                <Button className="w-full group">
                                    View Details & Apply
                                    <ChevronRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                                </Button>
                            </Link>
                        </CardFooter>
                    </Card>
                ))}
            </div>

            {jobs.length === 0 && !loading && !error && (
                <div className="text-center py-16 bg-slate-50 rounded-xl border-dashed border-2">
                    <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-lg font-medium text-slate-500">No Active Placement Drives</h3>
                    <p className="text-sm text-slate-400">Check back later for new opportunities.</p>
                </div>
            )}
        </div>
    )
}
