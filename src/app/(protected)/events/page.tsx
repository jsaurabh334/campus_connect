"use client"

import { useEffect, useState } from "react"
import { getAuthToken } from "@/lib/auth-token"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Calendar, MapPin, Users, Check, X, Clock } from "lucide-react"
export default function EventsPage() {
    const [events, setEvents] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    // Filters
    const [activeTab, setActiveTab] = useState("pending")
    // Create Dialog
    const [createOpen, setCreateOpen] = useState(false)
    const [newEvent, setNewEvent] = useState({ title: "", description: "", type: "Seminar", date: "", venue: "", organizer: "" })
    // Reject Dialog
    const [rejectOpen, setRejectOpen] = useState(false)
    const [selectedEventId, setSelectedEventId] = useState<string | null>(null)
    const [rejectRemarks, setRejectRemarks] = useState("")
    const fetchEvents = async () => {
        setLoading(true)
        const res = await fetch("http://localhost:8080/api/events/", {
            headers: { Authorization: `Bearer ${getAuthToken()}` }
        })
        if (res.ok) setEvents(await res.json())
        setLoading(false)
    }

    useEffect(() => {
        fetchEvents()
    }, [])
    const handleCreate = async () => {
        const res = await fetch("http://localhost:8080/api/events/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${getAuthToken()}`
            },
            body: JSON.stringify(newEvent)
        })
        if (res.ok) {
            setCreateOpen(false)
            fetchEvents()
            setNewEvent({ title: "", description: "", type: "Seminar", date: "", venue: "", organizer: "" })
        }
    }
    const handleApprove = async (id: string) => {
        const res = await fetch(`http://localhost:8080/api/events/${id}/approve`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${getAuthToken()}` }
        })
        if (res.ok) fetchEvents()
    }
    const handleReject = async () => {
        if (!selectedEventId || !rejectRemarks) return
        const res = await fetch(`http://localhost:8080/api/events/${selectedEventId}/reject`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${getAuthToken()}`
            },
            body: JSON.stringify({ remarks: rejectRemarks })
        })
        if (res.ok) {
            setRejectOpen(false)
            setRejectRemarks("")
            fetchEvents()
        }
    }
    const filteredEvents = events.filter(e => {
        if (activeTab === "pending") return e.status === "PENDING"
        if (activeTab === "approved") return e.status === "APPROVED"
        if (activeTab === "rejected") return e.status === "REJECTED"
        return true
    })
    return (
        <div className="p-8 space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold flex items-center gap-2">
                    <Calendar className="h-8 w-8 text-blue-600" />
                    Events & Activities
                </h1>
                <Button onClick={() => setCreateOpen(true)}>Propose Event</Button>
            </div>
            <Tabs defaultValue="pending" onValueChange={setActiveTab}>
                <TabsList>
                    <TabsTrigger value="pending">Pending Review ({events.filter(e => e.status === "PENDING").length})</TabsTrigger>
                    <TabsTrigger value="approved">Approved / Upcoming</TabsTrigger>
                    <TabsTrigger value="rejected">Rejected</TabsTrigger>
                </TabsList>
                <TabsContent value={activeTab} className="mt-6">
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {filteredEvents.map(e => (
                            <Card key={e.ID} className="flex flex-col">
                                <CardHeader className="pb-3">
                                    <div className="flex justify-between items-start">
                                        <div className="text-sm font-medium text-blue-600 uppercase tracking-wide">{e.type}</div>
                                        {e.status === "PENDING" && <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">Review Needed</span>}
                                        {e.status === "APPROVED" && <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Approved</span>}
                                        {e.status === "REJECTED" && <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">Rejected</span>}
                                    </div>
                                    <CardTitle className="text-lg mt-2">{e.title}</CardTitle>
                                </CardHeader>
                                <CardContent className="flex-1 space-y-3 text-sm text-slate-600">
                                    <p className="line-clamp-2">{e.description}</p>
                                    <div className="flex items-center gap-2">
                                        <Clock className="w-4 h-4" /> {new Date(e.date).toLocaleDateString()}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4" /> {e.venue || "TBD"}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Users className="w-4 h-4" /> By {e.organizer}
                                    </div>
                                    {e.status === "REJECTED" && (
                                        <div className="mt-2 p-2 bg-red-50 text-red-700 rounded text-xs">
                                            <strong>Remark:</strong> {e.remarks}
                                        </div>
                                    )}
                                </CardContent>
                                {e.status === "PENDING" && (
                                    <CardFooter className="pt-4 border-t flex gap-2">
                                        <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => handleApprove(e.ID)}>
                                            <Check className="w-4 h-4 mr-2" /> Approve
                                        </Button>
                                        <Button variant="destructive" className="flex-1" onClick={() => {
                                            setSelectedEventId(e.ID)
                                            setRejectOpen(true)
                                        }}>
                                            <X className="w-4 h-4 mr-2" /> Reject
                                        </Button>
                                    </CardFooter>
                                )}
                            </Card>
                        ))}
                        {filteredEvents.length === 0 && (
                            <div className="col-span-full text-center py-12 text-slate-400">
                                No events found in this category.
                            </div>
                        )}
                    </div>
                </TabsContent>
            </Tabs>
            {/* Create Dialog */}
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>New Event Proposal</DialogTitle></DialogHeader>
                    <div className="space-y-4 py-2">
                        <div className="grid gap-2"><Label>Event Title</Label><Input value={newEvent.title} onChange={e => setNewEvent({ ...newEvent, title: e.target.value })} /></div>
                        <div className="grid gap-2"><Label>Date</Label><Input type="date" value={newEvent.date} onChange={e => setNewEvent({ ...newEvent, date: e.target.value })} /></div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2"><Label>Type</Label><Input value={newEvent.type} onChange={e => setNewEvent({ ...newEvent, type: e.target.value })} placeholder="e.g. Workshop" /></div>
                            <div className="grid gap-2"><Label>Organizer</Label><Input value={newEvent.organizer} onChange={e => setNewEvent({ ...newEvent, organizer: e.target.value })} /></div>
                        </div>
                        <div className="grid gap-2"><Label>Venue</Label><Input value={newEvent.venue} onChange={e => setNewEvent({ ...newEvent, venue: e.target.value })} /></div>
                        <div className="grid gap-2"><Label>Description</Label><Textarea value={newEvent.description} onChange={e => setNewEvent({ ...newEvent, description: e.target.value })} /></div>
                    </div>
                    <DialogFooter><Button onClick={handleCreate}>Submit Proposal</Button></DialogFooter>
                </DialogContent>
            </Dialog>
            {/* Reject Dialog */}
            <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Reject Proposal</DialogTitle></DialogHeader>
                    <div className="space-y-4 py-2">
                        <p className="text-sm text-slate-600">Please provide a reason for rejection. This will be shared with the organizer.</p>
                        <Textarea
                            placeholder="Reason for rejection..."
                            value={rejectRemarks}
                            onChange={e => setRejectRemarks(e.target.value)}
                        />
                    </div>
                    <DialogFooter><Button variant="destructive" onClick={handleReject}>Confirm Rejection</Button></DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
