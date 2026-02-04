"use client"

import { useEffect, useState } from "react"
import { getAuthToken } from "@/lib/auth-token"
import { QRCodeSVG } from "qrcode.react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, Clock } from "lucide-react"
import { fetchLectureDetails, fetchLiveStats, API_BASE_URL } from "@/lib/api"
import { useRouter } from "next/navigation"

export default function LecturePage({ params }: { params: { id: string } }) {
    const [token, setToken] = useState<string | null>(null)
    const [stats, setStats] = useState({ present_count: 0 })
    const [timeLeft, setTimeLeft] = useState(30)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [lecture, setLecture] = useState<any>(null)
    const router = useRouter()

    // eslint-disable-next-line react-hooks/exhaustive-deps
    const fetchNewToken = async () => {
        try {
            const authToken = getAuthToken()
            const res = await fetch(`${API_BASE_URL}/teacher/qr-token?timetable_id=${params.id}`, {
                headers: { Authorization: `Bearer ${authToken}` }
            })
            const data = await res.json()
            if (data.token) {
                setToken(data.token)
            }
        } catch (err) {
            console.error(err)
        }
    }

    useEffect(() => {
        const authToken = getAuthToken()
        if (!authToken) return
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        let timer: NodeJS.Timeout
        let statsInterval: NodeJS.Timeout

        // 1. Fetch Lecture Details to get SectionID/SubjectID
        fetchLectureDetails(authToken, params.id)
            .then(data => {
                setLecture(data)
                // 2. Start polling for stats once we have IDs
                const pollStats = () => {
                    if (data.section_id && data.subject_id) {
                        fetchLiveStats(authToken, data.section_id, data.subject_id)
                            .then(setStats)
                            .catch(console.error)
                    }
                }
                pollStats()
                statsInterval = setInterval(pollStats, 5000) // Poll every 5s
            })
            .catch(console.error)

        // 3. QR Token Cycle
        fetchNewToken()

        timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    fetchNewToken()
                    return 30
                }
                return prev - 1
            })
        }, 1000)

        return () => {
            clearInterval(timer)
            clearInterval(statsInterval)
        }
    }, [params.id, fetchNewToken])

    const handleEndSession = () => {
        router.push("/dashboard")
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] p-8 bg-gradient-to-br from-background to-slate-100 dark:to-slate-900">
            <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                {/* Left Side: Info & Stats */}
                <div className="space-y-8 order-2 md:order-1">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 text-red-600 text-xs font-bold uppercase tracking-wider animate-pulse">
                            <span className="w-2 h-2 rounded-full bg-red-600"></span> Live Session
                        </div>
                        <div>
                            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-foreground mb-2">
                                {lecture ? lecture.subject?.name : "Loading Class..."}
                            </h1>
                            <p className="text-xl text-primary font-medium">
                                {lecture ? `${lecture.section?.course?.code} • ${lecture.section?.name}` : "..."}
                            </p>
                            <p className="text-muted-foreground mt-2">
                                Scan the QR code to mark attendance.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Card className="glass border-none shadow-lg">
                            <CardContent className="p-6 text-center">
                                <div className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-2">Present</div>
                                <div className="text-5xl font-black text-primary flex items-center justify-center gap-2">
                                    {stats.present_count}
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="glass border-none shadow-lg opacity-80">
                            <CardContent className="p-6 text-center">
                                <div className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-2">Total Class</div>
                                <div className="text-5xl font-black text-slate-400">?</div> {/* Total count requires knowing total students in section, not fetched yet */}
                            </CardContent>
                        </Card>
                    </div>

                    <Button size="lg" variant="destructive" className="w-full h-14 text-lg font-bold shadow-lg shadow-red-500/20 rounded-xl" onClick={handleEndSession}>
                        End Attendance Session
                    </Button>
                </div>

                {/* Right Side: QR Scanner */}
                <div className="flex flex-col items-center justify-center order-1 md:order-2">
                    <div className="relative group">
                        {/* Pulsing Rings */}
                        <div className="absolute inset-0 bg-primary/20 rounded-3xl blur-xl animate-pulse group-hover:bg-primary/30 transition-all duration-500"></div>
                        <div className="absolute -inset-4 bg-gradient-to-tr from-primary to-purple-500 rounded-[2rem] opacity-30 blur-2xl animate-spin-slow"></div>

                        <Card className="relative w-full max-w-sm aspect-square bg-white border-4 border-white shadow-2xl rounded-3xl overflow-hidden flex items-center justify-center z-10">
                            <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50"></div>
                            {token ? (
                                <QRCodeSVG value={token} size={280} level={"H"} includeMargin={true} />
                            ) : (
                                <div className="flex flex-col items-center gap-4 text-muted-foreground">
                                    <Loader2 className="w-12 h-12 animate-spin text-primary" />
                                    <span className="font-medium">Generating secure token...</span>
                                </div>
                            )}

                            {/* Refresh Timer overlay */}
                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/80 text-white px-4 py-1.5 rounded-full text-sm font-mono flex items-center gap-2 backdrop-blur-md">
                                <Clock className="w-3 h-3" />
                                <span className={timeLeft < 5 ? "text-red-400 font-bold" : "text-white"}>
                                    00:{timeLeft.toString().padStart(2, '0')}
                                </span>
                            </div>
                        </Card>

                        <p className="mt-8 text-sm text-center text-muted-foreground max-w-xs mx-auto">
                            QR code refreshes automatically for security. <br /> Do not photograph.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}
