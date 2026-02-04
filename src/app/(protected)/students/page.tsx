"use client"

import { useEffect, useState } from "react"
import { getAuthToken } from "@/lib/auth-token"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { ArrowRight, GraduationCap } from "lucide-react"

export default function StudentManagementPage() {
    const [students, setStudents] = useState<any[]>([])
    const [sections, setSections] = useState<any[]>([])
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [loading, setLoading] = useState(false)

    // Filters
    const [selectedSection, setSelectedSection] = useState("")

    // Reassign Dialog
    const [reassignOpen, setReassignOpen] = useState(false)
    const [targetStudent, setTargetStudent] = useState<any>(null)
    const [newSectionID, setNewSectionID] = useState("")

    // Promote Dialog
    const [promoteOpen, setPromoteOpen] = useState(false)
    const [nextSemester, setNextSemester] = useState("")

    useEffect(() => {
        fetchSections()
    }, [])

    useEffect(() => {
        if (selectedSection) fetchStudents()
        else setStudents([])
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedSection])

    const fetchSections = async () => {
        try {
            const res = await fetch("http://localhost:8080/api/sections/", {
                headers: { Authorization: `Bearer ${getAuthToken()}` }
            })
            if (res.ok) setSections(await res.json())
        } catch (error) {
            console.error(error)
        }
    }

    const fetchStudents = async () => {
        setLoading(true)
        try {
            const res = await fetch(`http://localhost:8080/api/students/?section_id=${selectedSection}`, {
                headers: { Authorization: `Bearer ${getAuthToken()}` }
            })
            if (res.ok) setStudents(await res.json())
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const handleReassign = async () => {
        if (!targetStudent || !newSectionID) return
        try {
            const res = await fetch("http://localhost:8080/api/students/reassign", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${getAuthToken()}`
                },
                body: JSON.stringify({
                    student_id: targetStudent.ID,
                    section_id: parseInt(newSectionID),
                    reason: "Administrative Reassignment"
                })
            })
            if (res.ok) {
                setReassignOpen(false)
                fetchStudents()
            }
        } catch (error) {
            console.error(error)
        }
    }

    const handlePromote = async () => {
        if (!selectedSection || !nextSemester) return
        try {
            const res = await fetch("http://localhost:8080/api/students/promote", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${getAuthToken()}`
                },
                body: JSON.stringify({
                    section_id: parseInt(selectedSection),
                    new_semester: parseInt(nextSemester)
                })
            })
            if (res.ok) {
                setPromoteOpen(false)
                alert("Students promoted successfully!")
                fetchStudents()
            }
        } catch (error) {
            console.error(error)
        }
    }

    return (
        <div className="p-8 space-y-6">
            <h1 className="text-3xl font-bold flex items-center gap-2">
                <GraduationCap className="h-8 w-8 text-blue-600" />
                Student & Class Management
            </h1>

            <Card>
                <CardContent className="pt-6 flex gap-4 items-end">
                    <div className="grid gap-2 w-[300px]">
                        <Label>Select Class / Section</Label>
                        <Select onValueChange={setSelectedSection} value={selectedSection}>
                            <SelectTrigger><SelectValue placeholder="Choose Section..." /></SelectTrigger>
                            <SelectContent>
                                {sections.map(s => (
                                    <SelectItem key={s.ID} value={s.ID.toString()}>{s.name} (Term {s.term})</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {selectedSection && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-semibold">Student List ({students.length})</h2>
                        <Button variant="default" onClick={() => setPromoteOpen(true)}>
                            <ArrowRight className="h-4 w-4 mr-2" /> Promote Batch
                        </Button>
                    </div>

                    <div className="border rounded-lg overflow-hidden bg-white">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 border-b">
                                <tr>
                                    <th className="p-3 text-left">Name</th>
                                    <th className="p-3 text-left">Email</th>
                                    <th className="p-3 text-left">Semester</th>
                                    <th className="p-3 text-left">Status</th>
                                    <th className="p-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.map(student => (
                                    <tr key={student.ID} className="border-b last:border-0 hover:bg-slate-50">
                                        <td className="p-3 font-medium">{student.name || "N/A"}</td>
                                        <td className="p-3 text-slate-500">{student.email}</td>
                                        <td className="p-3">{student.semester || 1}</td>
                                        <td className="p-3"><Badge variant="outline" className="bg-green-50 text-green-700">Active</Badge></td>
                                        <td className="p-3 text-right">
                                            <Button variant="ghost" size="sm" onClick={() => {
                                                setTargetStudent(student)
                                                setReassignOpen(true)
                                            }}>Reassign</Button>
                                        </td>
                                    </tr>
                                ))}
                                {students.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-muted-foreground">
                                            No students found in this section.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Reassign Dialog */}
            <Dialog open={reassignOpen} onOpenChange={setReassignOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Reassign Student</DialogTitle></DialogHeader>
                    <div className="space-y-4 py-4">
                        <p className="text-sm">Move <strong>{targetStudent?.email}</strong> to:</p>
                        <Select onValueChange={setNewSectionID} value={newSectionID}>
                            <SelectTrigger><SelectValue placeholder="New Section..." /></SelectTrigger>
                            <SelectContent>
                                {sections.filter(s => s.ID.toString() !== selectedSection).map(s => (
                                    <SelectItem key={s.ID} value={s.ID.toString()}>{s.name} (Term {s.term})</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <DialogFooter><Button onClick={handleReassign}>Confirm Reassignment</Button></DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Promote Dialog */}
            <Dialog open={promoteOpen} onOpenChange={setPromoteOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Promote Batch</DialogTitle></DialogHeader>
                    <div className="space-y-4 py-4">
                        <p className="text-sm">Promote all students in this section to:</p>
                        <div className="grid gap-2">
                            <Label>New Semester</Label>
                            <Input
                                type="number"
                                placeholder="e.g. 2"
                                onChange={e => setNextSemester(e.target.value)}
                            />
                        </div>
                        <p className="text-xs text-muted-foreground bg-yellow-50 p-2 rounded">
                            ⚠️ This will update the &apos;Semester&apos; field for all {students.length} students.
                        </p>
                    </div>
                    <DialogFooter><Button onClick={handlePromote}>Confirm Promotion</Button></DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
