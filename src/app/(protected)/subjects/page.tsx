"use client"

import { useEffect, useState } from "react"
import { getAuthToken } from "@/lib/auth-token"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Plus, Trash2, Loader2 } from "lucide-react"

interface Course {
    ID: number
    name: string
    code: string
}

interface Subject {
    ID: number
    code: string
    name: string
    credits: number
    course: Course
    term: number
    type: string
}

export default function SubjectsPage() {
    const [subjects, setSubjects] = useState<Subject[]>([])
    const [courses, setCourses] = useState<Course[]>([])
    const [loading, setLoading] = useState(true)
    const [open, setOpen] = useState(false)

    // Form State
    const [name, setName] = useState("")
    const [code, setCode] = useState("")
    const [credits, setCredits] = useState("3")
    const [courseId, setCourseId] = useState("")
    const [term, setTerm] = useState("")
    const [type, setType] = useState("Core")

    // Filter
    const [filterCourse, setFilterCourse] = useState("all")

    useEffect(() => {
        fetchCourses()
    }, [])

    useEffect(() => {
        fetchSubjects()
    }, [filterCourse])

    const fetchCourses = async () => {
        try {
            const token = getAuthToken()
            const res = await fetch("http://localhost:8080/api/courses/", {
                headers: { Authorization: `Bearer ${token}` },
            })
            if (res.ok) setCourses(await res.json())
        } catch (error) {
            console.error(error)
        }
    }

    const fetchSubjects = async () => {
        setLoading(true)
        try {
            const token = getAuthToken()
            let url = "http://localhost:8080/api/subjects/"
            if (filterCourse !== "all") {
                url += `?course_id=${filterCourse}`
            }
            const res = await fetch(url, {
                headers: { Authorization: `Bearer ${token}` },
            })
            if (res.ok) setSubjects(await res.json())
        } finally {
            setLoading(false)
        }
    }

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        const token = getAuthToken()
        const res = await fetch("http://localhost:8080/api/subjects/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
                name,
                code,
                credits: Number(credits),
                course_id: Number(courseId),
                term: Number(term),
                type,
            }),
        })
        if (res.ok) {
            setOpen(false)
            fetchSubjects()
            // Reset form
            setName("")
            setCode("")
            setCredits("3")
            setTerm("")
        } else {
            alert("Failed to create subject")
        }
    }

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure?")) return
        const token = getAuthToken()
        const res = await fetch(`http://localhost:8080/api/subjects/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) fetchSubjects()
    }

    if (loading && subjects.length === 0 && courses.length === 0) return <div className="p-8"><Loader2 className="animate-spin" /></div>

    return (
        <div className="p-8 space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Subjects</h1>
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> Add Subject
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Add New Subject</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleCreate}>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label>Course</Label>
                                    <Select value={courseId} onValueChange={setCourseId} required>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select Course" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {courses.map((c) => (
                                                <SelectItem key={c.ID} value={c.ID.toString()}>
                                                    {c.name} ({c.code})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label>Name</Label>
                                        <Input placeholder="Data Structures" value={name} onChange={(e) => setName(e.target.value)} required />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Code</Label>
                                        <Input placeholder="CS101" value={code} onChange={(e) => setCode(e.target.value)} required />
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="grid gap-2">
                                        <Label>Term</Label>
                                        <Input type="number" placeholder="1" value={term} onChange={(e) => setTerm(e.target.value)} required />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Credits</Label>
                                        <Input type="number" value={credits} onChange={(e) => setCredits(e.target.value)} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Type</Label>
                                        <Input placeholder="Core" value={type} onChange={(e) => setType(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit">Save Subject</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="flex items-center gap-4">
                <Label>Filter by Course:</Label>
                <Select value={filterCourse} onValueChange={setFilterCourse}>
                    <SelectTrigger className="w-[250px]">
                        <SelectValue placeholder="All Courses" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Courses</SelectItem>
                        {courses.map((c) => (
                            <SelectItem key={c.ID} value={c.ID.toString()}>
                                {c.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Code</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Course</TableHead>
                                <TableHead>Term</TableHead>
                                <TableHead>Credits</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {subjects.map((s) => (
                                <TableRow key={s.ID}>
                                    <TableCell className="font-medium">{s.code}</TableCell>
                                    <TableCell>{s.name}</TableCell>
                                    <TableCell>{s.course?.code}</TableCell>
                                    <TableCell>{s.term}</TableCell>
                                    <TableCell>{s.credits}</TableCell>
                                    <TableCell>{s.type}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(s.ID)}>
                                            <Trash2 className="h-4 w-4 text-red-500" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
