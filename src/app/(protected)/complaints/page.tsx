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
import { Badge } from "@/components/ui/badge"
interface Complaint {
    ID: number
    title: string
    description: string
    status: string
    CreatedAt: string
    student: { email: string }
}
export default function ComplaintsPage() {
    const [complaints, setComplaints] = useState<Complaint[]>([])
    const fetchComplaints = async () => {
        const token = getAuthToken()
        const res = await fetch("http://localhost:8080/api/complaints/", { headers: { Authorization: `Bearer ${token}` } })
        if (res.ok) setComplaints(await res.json())
    }

    useEffect(() => {
        fetchComplaints()
    }, [])
    const handleStatus = async (id: number, status: string) => {
        const token = getAuthToken()
        const res = await fetch(`http://localhost:8080/api/complaints/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify({ status })
        })
        if (res.ok) fetchComplaints()
    }

    return (
        <div className="p-8 space-y-8">
            <h1 className="text-3xl font-bold">Complaints & Grievances</h1>
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Student</TableHead>
                                <TableHead>Title</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {complaints.map((c) => (
                                <TableRow key={c.ID}>
                                    <TableCell className="font-medium">{c.student?.email}</TableCell>
                                    <TableCell>{c.title}</TableCell>
                                    <TableCell className="max-w-md truncate">{c.description}</TableCell>
                                    <TableCell>{new Date(c.CreatedAt).toLocaleDateString()}</TableCell>
                                    <TableCell>
                                        <Badge variant={c.status === 'RESOLVED' ? 'default' : 'destructive'}>
                                            {c.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right space-x-2">
                                        {c.status !== 'RESOLVED' && (
                                            <Button size="sm" onClick={() => handleStatus(c.ID, 'RESOLVED')}>
                                                Mark Resolved
                                            </Button>
                                        )}
                                        {c.status !== 'REJECTED' && c.status !== 'RESOLVED' && (
                                            <Button size="sm" variant="outline" onClick={() => handleStatus(c.ID, 'REJECTED')}>
                                                Reject
                                            </Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                            {complaints.length === 0 && (
                                <TableRow><TableCell colSpan={6} className="text-center p-8 text-muted-foreground">No complaints found.</TableCell></TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
