"use client"

import { useEffect, useState } from "react"
import { getAuthToken } from "@/lib/auth-token"
import { fetchResources, createResource, fetchMyClasses } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Plus, Link as LinkIcon } from "lucide-react"

export default function ResourcesPage() {
    const [resources, setResources] = useState<any[]>([])
    const [classes, setClasses] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [open, setOpen] = useState(false)
    const [newRes, setNewRes] = useState({ title: "", subject_id: "", url: "", type: "LINK" })

    useEffect(() => {
        const token = getAuthToken()
        if (!token) return
        Promise.all([fetchResources(token), fetchMyClasses(token)])
            .then(([resData, classesData]) => {
                setResources(resData)
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const subjects = Array.from(new Set(classesData.map((c: any) => JSON.stringify(c.subject)))).map((s: any) => JSON.parse(s))
                setClasses(subjects)
            })
            .catch(console.error)
            .finally(() => setLoading(false))
    }, [])

    const handleCreate = async () => {
        const token = getAuthToken()
        if (!token) return
        try {
            await createResource(token, {
                ...newRes,
                subject_id: parseInt(newRes.subject_id)
            })
            setOpen(false)
            fetchResources(token).then(setResources)
            setNewRes({ title: "", subject_id: "", url: "", type: "LINK" })
        } catch (err) {
            console.error(err)
            alert("Failed to create resource")
        }
    }

    if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin" /></div>

    return (
        <div className="p-8 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Teaching Resources</h1>
                    <p className="text-muted-foreground">Share study materials and links.</p>
                </div>
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button className="shadow-lg"><Plus className="mr-2 h-4 w-4" /> Add Resource</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add New Resource</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label>Title</Label>
                                <Input value={newRes.title} onChange={e => setNewRes({ ...newRes, title: e.target.value })} placeholder="e.g. Unit 1 Notes" />
                            </div>
                            <div className="grid gap-2">
                                <Label>Subject</Label>
                                <Select onValueChange={v => setNewRes({ ...newRes, subject_id: v })}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Subject" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {classes.map((cls: any) => (
                                            <SelectItem key={cls.ID} value={cls.ID.toString()}>{cls.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-2">
                                <Label>Resource URL</Label>
                                <Input value={newRes.url} onChange={e => setNewRes({ ...newRes, url: e.target.value })} placeholder="https://..." />
                                <Label>Type</Label>
                                <Select defaultValue="LINK" onValueChange={v => setNewRes({ ...newRes, type: v })}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="LINK">Link</SelectItem>
                                        <SelectItem value="PDF">PDF</SelectItem>
                                        <SelectItem value="VIDEO">Video</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <Button onClick={handleCreate} disabled={!newRes.title || !newRes.subject_id || !newRes.url}>Upload Resource</Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {resources.map(res => (
                    <Card key={res.ID} className="group hover:border-primary/50 transition-colors">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-lg flex items-start gap-2">
                                <div className="p-2 bg-slate-100 rounded-lg group-hover:bg-primary/10 transition-colors">
                                    <LinkIcon className="h-4 w-4 text-primary" />
                                </div>
                                <div className="flex-1">
                                    <a href={res.url} target="_blank" rel="noreferrer" className="hover:underline hover:text-primary transition-colors block leading-tight mb-1">
                                        {res.title}
                                    </a>
                                    <span className="text-xs font-normal text-muted-foreground uppercase tracking-widest">{res.subject?.name}</span>
                                </div>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-xs text-muted-foreground truncate font-mono bg-slate-50 p-1.5 rounded w-full">{res.url}</p>
                        </CardContent>
                    </Card>
                ))}
                {resources.length === 0 && <div className="col-span-full text-center py-12 text-muted-foreground border-2 border-dashed rounded-xl">No resources uploaded</div>}
            </div>
        </div>
    )
}
