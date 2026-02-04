"use client"

import { useEffect, useState } from "react"
import { getAuthToken } from "@/lib/auth-token"
import { useRouter } from "next/navigation"
import { fetchMyClasses, fetchChannel } from "@/lib/api"
import { ClassSession } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Loader2, ExternalLink, Calendar as CalendarIcon } from "lucide-react"

export default function TimetablePage() {
    const router = useRouter()
    const [classes, setClasses] = useState<ClassSession[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const token = getAuthToken()
        if (!token) return
        fetchMyClasses(token)
            .then(setClasses)
            .catch(console.error)
            .finally(() => setLoading(false))
    }, [])

    const handleOpenChannel = async (cls: ClassSession) => {
        try {
            const token = getAuthToken();
            if (!token) return;
            // Fetch/Create channel ID first
            const channel = await fetchChannel(token, cls.section_id, cls.subject_id)
            router.push(`/channels/${channel.ID}`)
        } catch (err) {
            console.error("Failed to open channel", err)
            // Ideally toast error here
        }
    }

    if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-primary" /></div>

    const days = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"]

    return (
        <div className="p-8 space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-black tracking-tight text-foreground bg-clip-text text-transparent bg-gradient-to-r from-primary to-indigo-600">
                        Weekly Timetable
                    </h1>
                    <p className="text-muted-foreground mt-2">Manage your schedule and class communications.</p>
                </div>
                <Button variant="outline" className="shadow-sm border-primary/20 hover:bg-primary/5">
                    <CalendarIcon className="mr-2 h-4 w-4 text-primary" /> Export PDF
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
                {days.map(day => {
                    const dayClasses = classes.filter(c => c.day === day)
                        .sort((a, b) => a.start_time.localeCompare(b.start_time))

                    return (
                        <div key={day} className="space-y-4">
                            <div className="bg-slate-100/50 backdrop-blur rounded-full px-4 py-2 text-center border border-slate-200">
                                <span className="text-xs font-black uppercase text-slate-500 tracking-widest">{day}</span>
                            </div>

                            <div className="space-y-4">
                                {dayClasses.length > 0 ? dayClasses.map(cls => (
                                    <div key={cls.ID} className="group relative p-4 rounded-xl bg-white/80 backdrop-filter backdrop-blur-lg border border-slate-200/60 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300">
                                        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-xl"></div>
                                        <div className="relative z-10">
                                            <div className="flex justify-between items-center mb-2">
                                                <div className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                                                    {cls.start_time.slice(0, 5)} - {cls.end_time.slice(0, 5)}
                                                </div>
                                                <div className={`w-2 h-2 rounded-full ${isLive(cls) ? "bg-green-500 animate-pulse" : "bg-slate-300"}`} />
                                            </div>
                                            <h3 className="font-bold text-lg text-foreground leading-tight mb-1 group-hover:text-primary transition-colors">
                                                {cls.subject?.name}
                                            </h3>
                                            <p className="text-sm text-slate-500 font-medium">
                                                {cls.section?.name} • <span className="text-slate-400">{cls.room_no}</span>
                                            </p>

                                            <div className="mt-4 flex items-center gap-2 pt-3 border-t border-slate-100">
                                                <Button size="sm" variant="secondary" className="w-full text-xs font-semibold h-8 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200" onClick={() => handleOpenChannel(cls)}>
                                                    Open Channel
                                                </Button>
                                                <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-400 hover:text-slate-600" onClick={() => router.push(`/attendance?section_id=${cls.section_id}&subject_id=${cls.subject_id}`)} title="Mark Attendance">
                                                    <ExternalLink className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="h-32 rounded-xl border-2 border-dashed border-slate-200 flex items-center justify-center">
                                        <span className="text-xs text-slate-400 font-medium">No classes</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

function isLive(cls: ClassSession) {
    // Simple mock logic for "Live now" visual cue
    return false
}
