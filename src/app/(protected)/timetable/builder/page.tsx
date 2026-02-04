"use client"

import { useEffect, useState } from "react"
import { getAuthToken } from "@/lib/auth-token"
import { DndProvider, useDrag, useDrop } from "react-dnd"
import { HTML5Backend } from "react-dnd-html5-backend"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, Plus, Save, Trash2 } from "lucide-react"

// Types
type Slot = {
    id: number
    day: string
    start_time: string
    end_time: string
    is_break: boolean
}
type TimetableEntry = {
    id?: number
    slot_id: number
    day: string
    subject_id?: number
    teacher_id?: number // Add Teacher support
    room?: string
}

const DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"]

export default function TimetableBuilder() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [slots, setSlots] = useState<Slot[]>([])
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [timetable, setTimetable] = useState<TimetableEntry[]>([])

    // Resources
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [sections, setSections] = useState<any[]>([])
    const [courses, setCourses] = useState<any[]>([])
    const [subjects, setSubjects] = useState<any[]>([])
    const [teachers, setTeachers] = useState<any[]>([])

    // Selection
    const [selectedCourse, setSelectedCourse] = useState("")
    const [selectedSection, setSelectedSection] = useState("")

    const fetchSlots = async () => {
        const res = await fetch("http://localhost:8080/api/timetable/slots", {
            headers: { Authorization: `Bearer ${getAuthToken()}` }
        })
        if (res.ok) setSlots(await res.json())
    }

    const fetchCourses = async () => {
        const res = await fetch("http://localhost:8080/api/courses/", {
            headers: { Authorization: `Bearer ${getAuthToken()}` }
        })
        if (res.ok) setCourses(await res.json())
    }

    const fetchTeachers = async () => {
        const res = await fetch("http://localhost:8080/api/users/?role=TEACHER", {
            headers: { Authorization: `Bearer ${getAuthToken()}` }
        })
        if (res.ok) setTeachers(await res.json())
    }

    useEffect(() => {
        fetchSlots()
        fetchCourses()
        fetchTeachers()
    }, [])

    useEffect(() => {
        if (selectedCourse) {
            // Filter sections for course
            const course = courses.find(c => c.ID === parseInt(selectedCourse))
            if (course) setSections(course.sections || [])
        }
    }, [selectedCourse, courses])

    const fetchSubjects = async (sectionId: string) => {
        const section = sections.find(s => s.ID === parseInt(sectionId))
        if (!section) return
        // Fetch subjects for this course/semester? 
        // For simplicity, fetching all subjects for the course
        const res = await fetch(`http://localhost:8080/api/subjects/?course_id=${section.course_id}&semester=${section.term}`, {
            headers: { Authorization: `Bearer ${getAuthToken()}` }
        })
        if (res.ok) setSubjects(await res.json())
    }

    const fetchTimetable = async (sectionId: string) => {
        const res = await fetch(`http://localhost:8080/api/timetable/?section_id=${sectionId}`, {
            headers: { Authorization: `Bearer ${getAuthToken()}` }
        })
        if (res.ok) setTimetable(await res.json())
    }

    useEffect(() => {
        if (selectedSection) {
            fetchSubjects(selectedSection)
            fetchTimetable(selectedSection)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedSection]) // Added suppression as we don't want to re-run on function change if they are stable

    const handleAddSlot = async () => {
        const token = getAuthToken()
        const start = prompt("Start Time (HH:MM:SS)", "09:00:00")
        const end = prompt("End Time (HH:MM:SS)", "10:00:00")
        if (start && end) {
            await fetch("http://localhost:8080/api/timetable/slots", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ start_time: start, end_time: end, is_break: false })
            })
            fetchSlots()
        }
    }

    // Drag and Drop Logic
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const DraggableSubject = ({ subject }: { subject: any }) => {
        const [{ isDragging }, drag] = useDrag(() => ({
            type: "SUBJECT",
            item: { id: subject.ID, type: 'subject' },
            collect: (monitor) => ({
                isDragging: !!monitor.isDragging()
            })
        }))
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return <div ref={drag as any} className={`p-2 bg-blue-100 rounded cursor-move ${isDragging ? "opacity-50" : ""}`}>{subject.name} ({subject.code})</div>
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const TimetableCell = ({ day, slot }: { day: string, slot: Slot }) => {
        const entry = timetable.find(t => t.day === day && t.slot_id === slot.id)

        const [{ isOver }, drop] = useDrop(() => ({
            accept: "SUBJECT",
            drop: (item: { id: number }) => handleDrop(day, slot.id, item.id),
            collect: (monitor) => ({
                isOver: !!monitor.isOver()
            })
        }))

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return <div ref={drop as any} className={`h-24 border border-dashed rounded flex flex-col items-center justify-center relative ${isOver ? "bg-green-50" : "bg-white"}`}>
            {entry ? (
                <>
                    <div className="font-bold text-sm text-center px-1">
                        {subjects.find(s => s.ID === entry.subject_id)?.name || "Unknown"}
                    </div>
                    <Button variant="ghost" size="icon" className="h-6 w-6 absolute top-1 right-1 text-red-500"
                        onClick={() => handleDeleteEntry(entry.id!)}>
                        <Trash2 className="h-3 w-3" />
                    </Button>
                </>
            ) : (
                <span className="text-xs text-muted-foreground">Empty</span>
            )}
        </div>
    }

    const handleDrop = async (day: string, slotId: number, subjectId: number) => {
        if (!selectedSection) return
        const token = getAuthToken()
        // Save to backend
        try {
            await fetch("http://localhost:8080/api/timetable/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    section_id: parseInt(selectedSection),
                    subject_id: subjectId,
                    slot_id: slotId,
                    day: day,
                    room: "101" // Default for now
                })
            })
            // Refresh
            fetchTimetable(selectedSection)
        } catch (error) {
            console.error(error)
        }
    }

    const handleDeleteEntry = async (id: number) => {
        await fetch(`http://localhost:8080/api/timetable/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${getAuthToken()}` }
        })
        fetchTimetable(selectedSection)
    }

    return (
        <DndProvider backend={HTML5Backend}>
            <div className="p-8 space-y-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold">Timetable Builder</h1>
                    <div className="flex gap-4">
                        <Select onValueChange={setSelectedCourse} value={selectedCourse}>
                            <SelectTrigger className="w-[200px]"><SelectValue placeholder="Select Course" /></SelectTrigger>
                            <SelectContent>
                                {courses.map(c => <SelectItem key={c.ID} value={c.ID.toString()}>{c.name}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <Select onValueChange={setSelectedSection} value={selectedSection} disabled={!selectedCourse}>
                            <SelectTrigger className="w-[200px]"><SelectValue placeholder="Select Section" /></SelectTrigger>
                            <SelectContent>
                                {sections.map(s => <SelectItem key={s.ID} value={s.ID.toString()}>{s.name}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <Button onClick={handleAddSlot}><Plus className="mr-2 h-4 w-4" /> Add Time Slot</Button>
                    </div>
                </div>

                <div className="grid grid-cols-4 gap-6">
                    {/* Sidebar Subjects */}
                    <Card className="col-span-1 h-[calc(100vh-200px)] overflow-y-auto">
                        <CardContent className="p-4 space-y-2">
                            <h3 className="font-semibold mb-4">Subjects</h3>
                            {subjects.map(s => (
                                <DraggableSubject key={s.ID} subject={s} />
                            ))}
                            {subjects.length === 0 && <p className="text-sm text-muted-foreground">Select a section to view subjects.</p>}
                        </CardContent>
                    </Card>

                    {/* Main Grid */}
                    <Card className="col-span-3 overflow-x-auto">
                        <CardContent className="p-4">
                            <div className="min-w-[800px]">
                                <div className="grid grid-cols-7 gap-2 mb-2 font-bold text-center">
                                    <div className="p-2">Time \ Day</div>
                                    {DAYS.map(d => <div key={d} className="p-2 bg-slate-100 rounded">{d.slice(0, 3)}</div>)}
                                </div>
                                {slots.sort((a, b) => a.start_time.localeCompare(b.start_time)).map(slot => (
                                    <div key={slot.id} className="grid grid-cols-7 gap-2 mb-2">
                                        <div className="flex items-center justify-center bg-slate-50 rounded text-xs font-mono">
                                            {slot.start_time.slice(0, 5)} - {slot.end_time.slice(0, 5)}
                                        </div>
                                        {DAYS.map(day => (
                                            <TimetableCell key={`${day}-${slot.id}`} day={day} slot={slot} />
                                        ))}
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </DndProvider>
    )
}
