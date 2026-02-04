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
import { Check, X, Loader2 } from "lucide-react"

interface User {
    ID: number
    email: string
    role: string
    createdAt: string
}

export default function ApprovalsPage() {
    const [users, setUsers] = useState<User[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchPendingUsers()
    }, [])

    const fetchPendingUsers = async () => {
        try {
            const token = getAuthToken()
            const res = await fetch("http://localhost:8080/api/admin/pending-users", {
                headers: { Authorization: `Bearer ${token}` },
            })
            if (res.ok) setUsers(await res.json())
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const handleApprove = async (id: number) => {
        const token = getAuthToken()
        const res = await fetch(`http://localhost:8080/api/admin/approve/${id}`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) fetchPendingUsers()
    }

    const handleReject = async (id: number) => {
        if (!confirm("Reject and delete user?")) return
        const token = getAuthToken()
        const res = await fetch(`http://localhost:8080/api/admin/reject/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) fetchPendingUsers()
    }

    if (loading) return <div className="p-8"><Loader2 className="animate-spin" /></div>

    return (
        <div className="p-8 space-y-8">
            <h1 className="text-3xl font-bold">Pending Approvals</h1>
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Email</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Registered At</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.map((user) => (
                                <TableRow key={user.ID}>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell>
                                        <span className="px-2 py-1 rounded bg-yellow-100 text-yellow-800 text-xs font-bold uppercase">
                                            {user.role}
                                        </span>
                                    </TableCell>
                                    <TableCell>{new Date(user.createdAt).toLocaleDateString()}</TableCell>
                                    <TableCell className="text-right space-x-2">
                                        <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleApprove(user.ID)}>
                                            <Check className="mr-2 h-4 w-4" /> Approve
                                        </Button>
                                        <Button size="sm" variant="destructive" onClick={() => handleReject(user.ID)}>
                                            <X className="mr-2 h-4 w-4" /> Reject
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {users.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center text-muted-foreground p-8">
                                        No pending approvals.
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
