"use client"

import { useEffect, useState } from "react"
import { getAuthToken } from "@/lib/auth-token"
import { fetchHomework, createHomework, fetchMyClasses } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Plus, FileSignature, Calendar } from "lucide-react"

export default function AssignmentsPage() {
    const [assignments, setAssignments] = useState<any[]>([])
    const [classes, setClasses] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [open, setOpen] = useState(false)
    const [newHw, setNewHw] = useState({ title: "", description: "", subject_id: "", section_id: "", total_marks: 10, due_date: "" })

    useEffect(() => {
        const token = getAuthToken()
        if (!token) return
        Promise.all([fetchHomework(token), fetchMyClasses(token)])
            .then(([hwData, classesData]) => {
                setAssignments(hwData)
                setClasses(classesData)
            })
            .catch(console.error)
            .finally(() => setLoading(false))
    }, [])

    const handleCreate = async () => {
        const token = getAuthToken()
        if (!token) return
        // Find selected class info
        // Value is "sectionId_subjectId"
        const [sectionId, subjectId] = newHw.section_id.split("_")
        try {
            await createHomework(token, {
                title: newHw.title,
                description: newHw.description,
                subject_id: parseInt(subjectId),
                section_id: parseInt(sectionId),
                total_marks: parseInt(newHw.total_marks as any),
                due_date: new Date(newHw.due_date).toISOString()
            })
            setOpen(false)
            fetchHomework(token).then(setAssignments)
        } catch (err) {
            console.error(err)
            alert("Failed to create assignment")
        }
    }

    if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin" /></div>

    return (
        <div className="p-8 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Assignments</h1>
                    <p className="text-muted-foreground">Manage homework and submissions.</p>
                </div>
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button className="shadow-lg"><Plus className="mr-2 h-4 w-4" /> Create Assignment</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create New Assignment</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label>Title</Label>
                                <Input value={newHw.title} onChange={e => setNewHw({ ...newHw, title: e.target.value })} placeholder="e.g. Weekly Report" />
                            </div>
                            <div className="grid gap-2">
                                <Label>Description</Label>
                                <Input value={newHw.description} onChange={e => setNewHw({ ...newHw, description: e.target.value })} placeholder="Details..." />
                                <Label>Class</Label>
                                <Select onValueChange={v => setNewHw({ ...newHw, section_id: v })}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Class" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {classes.map((cls: any) => (
                                            <SelectItem key={cls.ID} value={`${cls.section_id}_${cls.subject_id}`}>
                                                {cls.section?.name} - {cls.subject?.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label>Total Marks</Label>
                                    <Input type="number" value={newHw.total_marks} onChange={e => setNewHw({ ...newHw, total_marks: parseInt(e.target.value) })} />
                                </div>
                                <div className="grid gap-2">
                                    <Label>Due Date</Label>
                                    <Input type="datetime-local" value={newHw.due_date} onChange={e => setNewHw({ ...newHw, due_date: e.target.value })} />
                                </div>
                            </div>
                            <Button onClick={handleCreate}>Create</Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {assignments.map(hw => (
                    <Card key={hw.ID} className="hover:shadow-md transition-shadow border-l-4 border-l-purple-500">
                        <CardHeader className="pb-2">
                            <CardTitle className="flex justify-between items-start text-lg">
                                <span>{hw.title}</span>
                                <FileSignature className="h-5 w-5 text-purple-500" />
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-slate-600 mb-4">{hw.description}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                                <span className="bg-slate-100 px-2 py-1 rounded">{hw.subject?.name}</span>
                                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(hw.due_date).toLocaleDateString()}</span>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" className="w-full">Submissions</Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
                {assignments.length === 0 && <div className="col-span-full text-center py-12 text-muted-foreground border-2 border-dashed rounded-xl">No active assignments</div>}
            </div>
        </div>
    )
}
