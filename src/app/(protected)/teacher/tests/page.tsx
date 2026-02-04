"use client"

import { useEffect, useState } from "react"
import { getAuthToken } from "@/lib/auth-token"
import { fetchTests, createTest, fetchMyClasses } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Plus, FileText } from "lucide-react"

export default function TestsPage() {
    const [tests, setTests] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [classes, setClasses] = useState<any[]>([])
    const [open, setOpen] = useState(false)
    const [newTest, setNewTest] = useState({ title: "", subject_id: "", duration_min: 60, total_marks: 100 })

    useEffect(() => {
        const token = getAuthToken()
        if (!token) return
        Promise.all([fetchTests(token), fetchMyClasses(token)])
            .then(([testsData, classesData]) => {
                setTests(testsData)
                // Unique subjects from classes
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
            await createTest(token, {
                ...newTest,
                subject_id: parseInt(newTest.subject_id),
                duration_min: parseInt(newTest.duration_min as any),
                total_marks: parseInt(newTest.total_marks as any)
            })
            setOpen(false)
            fetchTests(token).then(setTests)
        } catch (err) {
            console.error(err)
            alert("Failed to create test")
        }
    }

    if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin" /></div>

    return (
        <div className="p-8 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Tests & Assessments</h1>
                    <p className="text-muted-foreground">Manage quizzes and internal exams.</p>
                </div>
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button className="shadow-lg"><Plus className="mr-2 h-4 w-4" /> Create Test</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create New Test</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label>Title</Label>
                                <Input value={newTest.title} onChange={e => setNewTest({ ...newTest, title: e.target.value })} placeholder="e.g. Mid-Term Physics" />
                            </div>
                            <div className="grid gap-2">
                                <Label>Subject</Label>
                                <Select onValueChange={v => setNewTest({ ...newTest, subject_id: v })}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Subject" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {classes.map((cls: any) => (
                                            <SelectItem key={cls.ID} value={cls.ID.toString()}>{cls.name} ({cls.code})</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label>Duration (mins)</Label>
                                    <Input type="number" value={newTest.duration_min} onChange={e => setNewTest({ ...newTest, duration_min: parseInt(e.target.value) })} />
                                </div>
                                <div className="grid gap-2">
                                    <Label>Total Marks</Label>
                                    <Input type="number" value={newTest.total_marks} onChange={e => setNewTest({ ...newTest, total_marks: parseInt(e.target.value) })} />
                                </div>
                            </div>
                            <Button onClick={handleCreate} disabled={!newTest.title || !newTest.subject_id}>Create Test</Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tests.map(test => (
                    <Card key={test.ID} className="hover:shadow-md transition-shadow">
                        <CardHeader className="pb-2">
                            <CardTitle className="flex justify-between items-start">
                                <span>{test.title}</span>
                                <FileText className="h-5 w-5 text-muted-foreground" />
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-sm font-medium text-muted-foreground mb-4">
                                {test.subject?.name} • {test.duration_min} mins • {test.total_marks} marks
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" className="w-full">View Results</Button>
                                <Button variant="secondary" size="sm" className="w-full">Edit</Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
                {tests.length === 0 && <div className="col-span-full text-center py-12 text-muted-foreground border-2 border-dashed rounded-xl">No tests created yet</div>}
            </div>
        </div>
    )
}
