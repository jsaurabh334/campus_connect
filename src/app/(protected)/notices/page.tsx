"use client"

import { useEffect, useState } from "react"
import { getAuthToken } from "@/lib/auth-token"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Megaphone, Trash2, AlertTriangle, Calendar, Users } from "lucide-react"
import { Notice } from "@/lib/types"
import { fetchNotices, fetchStudentNotices, createNotice, deleteNotice } from "@/lib/api"

export default function NoticesPage() {
    const [notices, setNotices] = useState<Notice[]>([])
    const [loading, setLoading] = useState(true)
    const [role, setRole] = useState<string | null>(null)
    const [title, setTitle] = useState("")
    const [content, setContent] = useState("")
    const [audience, setAudience] = useState("ALL")
    const [isEmergency, setIsEmergency] = useState(false)

    useEffect(() => {
        const userStr = localStorage.getItem("user")
        if (userStr) {
            const user = JSON.parse(userStr)
            setRole(user.role)
        }
        loadNotices()
    }, [])

    const loadNotices = async () => {
        const token = getAuthToken()
        if (!token) return

        try {
            const userStr = localStorage.getItem("user")
            const user = userStr ? JSON.parse(userStr) : null

            if (user?.role === "STUDENT") {
                const data = await fetchStudentNotices(token)
                setNotices(data)
            } else {
                const data = await fetchNotices(token)
                setNotices(data)
            }
        } catch (error) {
            console.error("Failed to load notices:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleCreate = async () => {
        if (!title || !content) return
        const token = getAuthToken()
        if (!token) return

        try {
            await createNotice(token, { title, content, audience, is_emergency: isEmergency })
            setTitle("")
            setContent("")
            setAudience("ALL")
            setIsEmergency(false)
            loadNotices()
        } catch (error) {
            console.error("Failed to create notice:", error)
            alert("Failed to create notice")
        }
    }

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this notice?")) return
        const token = getAuthToken()
        if (!token) return

        try {
            await deleteNotice(token, id)
            loadNotices()
        } catch (error) {
            console.error("Failed to delete notice:", error)
        }
    }

    const isStudent = role === "STUDENT"
    const canCreateNotice = role === "ADMIN" || role === "TEACHER" || role === "SUPER_ADMIN"

    return (
        <div className={`p-8 grid gap-8 ${isStudent ? "grid-cols-1" : "md:grid-cols-[350px_1fr]"}`}>
            {/* Create Form - Hidden for Students */}
            {canCreateNotice && (
                <div className="space-y-6">
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <Megaphone className="h-6 w-6 text-blue-600" />
                        Announcements
                    </h1>
                    <Card className={isEmergency ? "border-red-500 bg-red-50" : ""}>
                        <CardHeader>
                            <CardTitle>Create New Notice</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label>Title</Label>
                                <Input placeholder="Notice Subject" value={title} onChange={e => setTitle(e.target.value)} />
                            </div>
                            <Label>Message</Label>
                            <Textarea placeholder="Type your message here..." className="h-32" value={content} onChange={e => setContent(e.target.value)} />
                            <Label>Target Audience</Label>
                            <Select value={audience} onValueChange={setAudience}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL">All Users</SelectItem>
                                    <SelectItem value="STUDENT">Students Only</SelectItem>
                                    <SelectItem value="TEACHER">Teachers Only</SelectItem>
                                    <SelectItem value="ADMIN">Admins Only</SelectItem>
                                </SelectContent>
                            </Select>
                            <div className="flex items-center space-x-2 pt-2">
                                <Switch id="emergency-mode" checked={isEmergency} onCheckedChange={setIsEmergency} />
                                <Label htmlFor="emergency-mode" className={isEmergency ? "text-red-600 font-bold" : ""}>
                                    Emergency Broadcast
                                </Label>
                            </div>
                            {isEmergency && (
                                <p className="text-xs text-red-600">
                                    This will override silent mode and send high-priority alerts to all users.
                                </p>
                            )}
                            <Button className={`w-full ${isEmergency ? "bg-red-600 hover:bg-red-700" : ""}`} onClick={handleCreate}>
                                {isEmergency ? "Broadcast Alert" : "Publish Notice"}
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            )}
            {/* Notice List */}
            <div className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center justify-between">
                    <span>Notice Board</span>
                    {loading && <span className="text-sm text-muted-foreground">Loading...</span>}
                </h2>
                {notices.map(notice => (
                    <Card key={notice.ID} className={`relative ${notice.is_emergency ? "border-red-400 bg-red-50" : ""}`}>
                        <CardHeader>
                            <div className="flex items-start justify-between">
                                <div className="space-y-1">
                                    <CardTitle className="text-lg">{notice.title}</CardTitle>
                                    <div className="flex items-center gap-2 text-xs text-slate-500">
                                        <Calendar className="h-3 w-3" />
                                        {new Date(notice.CreatedAt).toLocaleDateString()}
                                        <span>•</span>
                                        <span className="flex items-center gap-1 font-medium text-slate-700">
                                            <Users className="h-3 w-3" />
                                            Target: {notice.audience}
                                        </span>
                                        <span className="flex items-center gap-1 font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                                            Posted by: {notice.user?.role || "Admin"}
                                        </span>
                                    </div>
                                </div>
                                {!isStudent && (
                                    <Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-500" onClick={() => handleDelete(notice.ID)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="whitespace-pre-wrap text-sm text-slate-700">{notice.content}</p>
                        </CardContent>
                        {notice.is_emergency && (
                            <div className="absolute top-2 right-2 opacity-10 pointer-events-none">
                                <AlertTriangle className="h-24 w-24 text-red-500" />
                            </div>
                        )}
                    </Card>
                ))}
                {notices.length === 0 && !loading && (
                    <div className="text-center py-12 bg-slate-50 rounded-lg text-slate-400">
                        No active notices.
                    </div>
                )}
            </div>
        </div>
    )
}
