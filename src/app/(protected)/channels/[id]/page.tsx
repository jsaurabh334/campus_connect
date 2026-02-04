"use client"

import { useEffect, useState, useRef } from "react"
import { getAuthToken } from "@/lib/auth-token"
import { fetchChannelMessages, postChannelMessage } from "@/lib/api"
import { useParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Loader2, Send, Link as LinkIcon, MoreVertical, MessageSquare } from "lucide-react"

interface Message {
    ID: number
    content: string
    type: string
    sender: { email: string, role: string }
    created_at: string
}

export default function ChannelPage() {
    const params = useParams()
    const channelId = parseInt(params.id as string)
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState("")
    const [loading, setLoading] = useState(true)
    const [sending, setSending] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const token = getAuthToken()
        if (!token || !channelId) return
        const load = () => {
            fetchChannelMessages(token, channelId)
                .then(setMessages)
                .catch(console.error)
                .finally(() => setLoading(false))
        }
        load()
        const interval = setInterval(load, 3000) // Poll every 3s
        return () => clearInterval(interval)
    }, [channelId])

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    const handleSend = async () => {
        if (!input.trim()) return
        const token = getAuthToken()
        if (!token) return
        setSending(true)
        try {
            await postChannelMessage(token, {
                channel_id: channelId,
                content: input,
                type: "TEXT"
            })
            setInput("")
            // Optimistic update or wait for poll? Wait for poll is safer for now or manual refetch
            fetchChannelMessages(token, channelId).then(setMessages)
        } catch (err) {
            console.error(err)
        } finally {
            setSending(false)
        }
    }

    if (loading) return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>

    return (
        <div className="h-[calc(100vh-4rem)] flex flex-col p-4 md:p-6 max-w-5xl mx-auto animate-in fade-in duration-300">
            <Card className="flex-1 flex flex-col shadow-2xl overflow-hidden border-0 bg-white/50 backdrop-blur-sm">
                <CardHeader className="border-b bg-white/80 backdrop-blur px-6 py-4 flex flex-row items-center justify-between sticky top-0 z-10 shadow-sm">
                    <div>
                        <CardTitle className="flex items-center gap-2 text-xl font-bold text-slate-800">
                            <span className="relative flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                            </span>
                            Class Channel #{channelId}
                        </CardTitle>
                        <p className="text-xs font-medium text-slate-500 mt-1 uppercase tracking-wide">Official Classroom Communication</p>
                    </div>
                    <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-600"><MoreVertical className="h-5 w-5" /></Button>
                </CardHeader>
                <CardContent className="flex-1 p-0 overflow-hidden relative bg-slate-50/50">
                    <div className="absolute inset-0 overflow-y-auto p-6 space-y-6" ref={scrollRef}>
                        {messages.length === 0 && (
                            <div className="flex flex-col items-center justify-center h-full text-center space-y-3 opacity-60">
                                <div className="p-4 rounded-full bg-indigo-50 text-indigo-400"><MessageSquare className="w-8 h-8" /></div>
                                <p className="text-sm font-medium text-slate-500">No messages yet. Start the conversation!</p>
                            </div>
                        )}
                        {messages.map((msg) => {
                            // Mocking "Me" logic: if sender ID matches JWT ... simplified here
                            // Assume simplified left align for now with distinctive styling
                            const roleColor = msg.sender.role === 'TEACHER' ? "bg-indigo-600 text-white" : "bg-white text-slate-700 border border-slate-200"
                            const isTeacher = msg.sender.role === 'TEACHER'
                            return (
                                <div key={msg.ID} className={`flex gap-3 max-w-[85%] ${isTeacher ? "ml-auto flex-row-reverse" : ""}`}>
                                    <Avatar className={`h-9 w-9 border-2 ${isTeacher ? "border-indigo-100" : "border-white"} shadow-sm`}>
                                        <AvatarFallback className={isTeacher ? "bg-indigo-100 text-indigo-700 font-bold" : "bg-slate-200 text-slate-600"}>
                                            {msg.sender.email[0].toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className={`space-y-1 ${isTeacher ? "items-end text-right" : ""}`}>
                                        <div className="flex items-center gap-2 px-1">
                                            <span className={`text-xs font-bold ${isTeacher ? "text-indigo-600" : "text-slate-600"}`}>
                                                {isTeacher ? "Teacher (You)" : msg.sender.email.split('@')[0]}
                                            </span>
                                            <span className="text-[10px] text-slate-400 font-medium">
                                                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                        <div className={`px-4 py-2.5 rounded-2xl shadow-sm text-sm leading-relaxed ${roleColor} ${isTeacher ? "rounded-tr-sm" : "rounded-tl-sm"}`}>
                                            {msg.content}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </CardContent>
                <div className="p-4 bg-white border-t flex gap-3 items-center shadow-[0_-5px_20px_-10px_rgba(0,0,0,0.05)] z-20">
                    <Button variant="ghost" size="icon" className="shrink-0 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"><LinkIcon className="h-5 w-5" /></Button>
                    <div className="flex-1 relative">
                        <Input
                            placeholder="Type a message..."
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleSend()}
                            className="w-full bg-slate-50 border-slate-200 focus-visible:ring-indigo-500 focus-visible:ring-offset-0 pl-4 py-6 rounded-xl"
                        />
                    </div>
                    <Button
                        onClick={handleSend}
                        disabled={sending || !input.trim()}
                        size="icon"
                        className={`shrink-0 h-10 w-10 rounded-xl transition-all ${input.trim() ? "bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200" : "bg-slate-200 text-slate-400"}`}
                    >
                        {sending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                    </Button>
                </div>
            </Card>
        </div>
    )
}
