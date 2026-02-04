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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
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
import { Plus, Trash2 } from "lucide-react"

interface Department {
    ID: number
    name: string
    code: string
}

interface Course {
    ID: number
    name: string
    code: string
    department: Department
    type: "SEMESTER" | "YEARLY"
    duration: number
    description: string
}

export default function CoursesPage() {
    const [courses, setCourses] = useState<Course[]>([])
    const [departments, setDepartments] = useState<Department[]>([])
    const [loading, setLoading] = useState(true)
    const [open, setOpen] = useState(false)

    // Form State
    const [name, setName] = useState("")
    const [code, setCode] = useState("")
    const [deptId, setDeptId] = useState("")
    const [type, setType] = useState<"SEMESTER" | "YEARLY">("SEMESTER")
    const [duration, setDuration] = useState("")
    const [description, setDescription] = useState("")
    const [filterDept, setFilterDept] = useState("all")

    useEffect(() => {
        fetchDepartments()
        fetchCourses()
    }, [filterDept])

    const fetchDepartments = async () => {
        try {
            const token = getAuthToken()
            const res = await fetch("http://localhost:8080/api/departments/", {
                headers: { Authorization: `Bearer ${token}` },
            })
            if (res.ok) setDepartments(await res.json())
        } catch (error) {
            console.error(error)
        }
    }

    const fetchCourses = async () => {
        try {
            let url = "http://localhost:8080/api/courses/"
            if (filterDept !== "all") {
                url += `?department_id=${filterDept}`
            }
            const token = getAuthToken()
            const res = await fetch(url, {
                headers: { Authorization: `Bearer ${token}` },
            })
            if (res.ok) {
                setCourses(await res.json())
            }
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        const token = getAuthToken()
        try {
            const res = await fetch("http://localhost:8080/api/courses/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name,
                    code,
                    department_id: Number(deptId),
                    type,
                    duration: Number(duration),
                    description,
                }),
            })
            if (res.ok) {
                setOpen(false)
                resetForm()
                fetchCourses()
            } else {
                const data = await res.json()
                alert(data.error || "Failed to create course")
            }
        } catch (error) {
            console.error(error)
            alert("Failed to create course")
        }
    }

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure? This will delete all related sections.")) return
        const token = getAuthToken()
        try {
            const res = await fetch(`http://localhost:8080/api/courses/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            })
            if (res.ok) fetchCourses()
        } catch (error) {
            console.error(error)
        }
    }

    const resetForm = () => {
        setName("")
        setCode("")
        setDeptId("")
        setType("SEMESTER")
        setDuration("")
        setDescription("")
    }

    if (loading) return <div className="p-8">Loading...</div>

    return (
        <div className="p-8 space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Courses (Streams)</h1>
                    <p className="text-muted-foreground">Manage B.Tech, BCA, M.Tech, etc.</p>
                </div>
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> Add Course
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Add New Course</DialogTitle>
                            <DialogDescription>Define a new stream/program.</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleCreate}>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label>Department</Label>
                                    <Select value={deptId} onValueChange={setDeptId} required>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select Department" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {departments.map((d) => (
                                                <SelectItem key={d.ID} value={d.ID.toString()}>
                                                    {d.name} ({d.code})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label>Name</Label>
                                        <Input placeholder="B.Tech CSE" value={name} onChange={(e) => setName(e.target.value)} required />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Code</Label>
                                        <Input placeholder="BTECH-CSE" value={code} onChange={(e) => setCode(e.target.value)} required />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label>Type</Label>
                                        <Select value={type} onValueChange={(val: any) => setType(val)}>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="SEMESTER">Semester</SelectItem>
                                                <SelectItem value="YEARLY">Yearly</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Duration (Terms)</Label>
                                        <Input
                                            type="number"
                                            placeholder="e.g. 6 or 3"
                                            value={duration}
                                            onChange={(e) => setDuration(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="grid gap-2">
                                    <Label>Description</Label>
                                    <Input value={description} onChange={(e) => setDescription(e.target.value)} />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit">Create Course</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
            <div className="flex items-center gap-4">
                <Label>Filter by Department:</Label>
                <Select value={filterDept} onValueChange={setFilterDept}>
                    <SelectTrigger className="w-[250px]">
                        <SelectValue placeholder="All Departments" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Departments</SelectItem>
                        {departments.map((d) => (
                            <SelectItem key={d.ID} value={d.ID.toString()}>
                                {d.name}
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
                                <TableHead>Department</TableHead>
                                <TableHead>System</TableHead>
                                <TableHead>Duration</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {courses.map((course) => (
                                <TableRow key={course.ID}>
                                    <TableCell className="font-medium">{course.code}</TableCell>
                                    <TableCell>{course.name}</TableCell>
                                    <TableCell>{course.department?.name}</TableCell>
                                    <TableCell>
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${course.type === 'SEMESTER' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                                            {course.type}
                                        </span>
                                    </TableCell>
                                    <TableCell>{course.duration} {course.type === 'SEMESTER' ? 'Semesters' : 'Years'}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(course.ID)}>
                                            <Trash2 className="h-4 w-4 text-red-500" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {courses.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center text-muted-foreground p-8">
                                        No courses found. Select a department or create a new course.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
