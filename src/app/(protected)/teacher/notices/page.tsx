"use client"

import { useEffect, useState } from "react"
import { getAuthToken } from "@/lib/auth-token"
import { fetchNotices } from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Loader2, Bell, Calendar } from "lucide-react"

interface Notice {
    ID: number
    title: string
    content: string
    audience: string
    created_at: string
}

export default function NoticesPage() {
    const [notices, setNotices] = useState<Notice[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const token = getAuthToken()
        if (!token) return
        fetchNotices(token)
            .then(setNotices)
            .catch(console.error)
            .finally(() => setLoading(false))
    }, [])

    if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin" /></div>

    return (
        <div className="p-8 space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Announcements & Alerts</h1>
            <p className="text-muted-foreground">Important updates from the administration.</p>

            <div className="space-y-4">
                {notices.map(notice => (
                    <Card key={notice.ID} className="border-l-4 border-l-amber-500 shadow-sm hover:shadow-md transition-shadow">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-xl flex items-center justify-between">
                                <span className="flex items-center gap-2">
                                    <Bell className="h-5 w-5 text-amber-500" />
                                    {notice.title}
                                </span>
                                <span className="text-xs font-normal text-slate-400 flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-full border">
                                    <Calendar className="h-3 w-3" />
                                    {new Date(notice.created_at).toLocaleDateString()}
                                </span>
                            </CardTitle>
                            <CardDescription className="text-xs uppercase tracking-wider font-bold text-slate-400">
                                To: {notice.audience}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-slate-700 whitespace-pre-wrap">{notice.content}</p>
                        </CardContent>
                    </Card>
                ))}
                {notices.length === 0 && <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-xl">No active announcements</div>}
            </div>
        </div>
    )
}
