"use client"

import { useEffect, useState } from "react"
import { getAuthToken } from "@/lib/auth-token"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { fetchStudentProfile, updateStudentProfile } from "@/lib/api"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Loader2, UserCircle, Save, CheckCircle, FileText } from "lucide-react"
export default function ProfilePage() {
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null)
    // Form Stats
    const [skills, setSkills] = useState("")
    const [resumeLink, setResumeLink] = useState("")
    const [photo, setPhoto] = useState("")
    const [dob, setDob] = useState("")
    const [gender, setGender] = useState("")
    const [address, setAddress] = useState("")
    const [preferredLocations, setPreferredLocations] = useState("")
    const [phone, setPhone] = useState("")
    const [portfolioLink, setPortfolioLink] = useState("")
    const [linkedinLink, setLinkedinLink] = useState("")
    const [certifications, setCertifications] = useState("")
    // Read-only
    const [email, setEmail] = useState("")
    const [role, setRole] = useState("")
    useEffect(() => {
        const token = getAuthToken()
        if (token) {
            fetchStudentProfile(token)
                .then(user => {
                    setEmail(user.email)
                    setRole(user.role)
                    setSkills(user.skills || "")
                    setResumeLink(user.resume_link || "")
                    setPhoto(user.photo || "")
                    setDob(user.dob || "")
                    setGender(user.gender || "")
                    setAddress(user.address || "")
                    setPreferredLocations(user.preferred_locations || "")
                    setPhone(user.phone || "")
                    setPortfolioLink(user.portfolio_link || "")
                    setLinkedinLink(user.linkedin_link || "")
                    setCertifications(user.certifications || "")
                })
                .catch(console.error)
                .finally(() => setLoading(false))
        }
    }, [])
    const handleSave = async () => {
        const token = getAuthToken()
        if (!token) return
        setSubmitting(true)
        setStatus(null)
        try {
            await updateStudentProfile(token, {
                skills,
                resume_link: resumeLink,
                photo,
                dob,
                gender,
                address,
                preferred_locations: preferredLocations,
                phone,
                portfolio_link: portfolioLink,
                linkedin_link: linkedinLink,
                certifications
            })
            setStatus({ type: 'success', message: "Profile updated successfully!" })
        } catch (error: any) {
            setStatus({ type: 'error', message: "Failed to update profile. Ensure all mandatory fields are filled." })
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) return <div className="p-8 flex justify-center"><Loader2 className="animate-spin" /></div>

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold flex items-center gap-2">
                <UserCircle className="h-8 w-8 text-indigo-600" />
                My Profile
            </h1>
            {status && (
                <Alert variant={status.type === 'error' ? "destructive" : "default"} className={status.type === 'success' ? "border-green-500 text-green-700 bg-green-50" : ""}>
                    {status.type === 'success' ? <CheckCircle className="h-4 w-4" /> : null}
                    <AlertTitle>{status.type === 'success' ? "Success" : "Error"}</AlertTitle>
                    <AlertDescription>{status.message}</AlertDescription>
                </Alert>
            )}
            <div className="grid gap-6 md:grid-cols-2">
                {/* Basic Info Card */}
                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle>Account Information</CardTitle>
                        <CardDescription>Your basic account details.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label>Email Address</Label>
                                <Input value={email} disabled className="bg-slate-50" />
                            </div>
                            <div className="grid gap-2">
                                <Label>Role</Label>
                                <Input value={role} disabled className="bg-slate-50" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                {/* Personal Details */}
                <Card className="md:col-span-2 border-t-4 border-t-indigo-500 shadow-md">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <FileText className="h-5 w-5 text-indigo-500" />
                            Personal & Professional Details
                        </CardTitle>
                        <CardDescription>
                            All fields marked with <span className="text-red-500">*</span> are mandatory for applying to jobs.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="grid gap-2">
                                <Label>Full Name</Label>
                                <Input value="Student Name (Placeholder)" disabled className="bg-slate-50" />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="phone">Phone Number <span className="text-red-500">*</span></Label>
                                <Input id="phone" placeholder="+91 9876543210" value={phone} onChange={e => setPhone(e.target.value)} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="dob">Date of Birth <span className="text-red-500">*</span></Label>
                                <Input id="dob" type="date" value={dob} onChange={e => setDob(e.target.value)} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="gender">Gender</Label>
                                <Input id="gender" placeholder="Male / Female / Other" value={gender} onChange={e => setGender(e.target.value)} />
                            </div>
                        </div>
                        <div className="grid gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="photo">Profile Photo URL <span className="text-red-500">*</span></Label>
                                <Input id="photo" placeholder="https://..." value={photo} onChange={e => setPhoto(e.target.value)} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="address">Address <span className="text-red-500">*</span></Label>
                                <Textarea id="address" placeholder="Permanent Address" value={address} onChange={e => setAddress(e.target.value)} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="pref_location">Preferred Job Location(s) <span className="text-red-500">*</span></Label>
                                <Input id="pref_location" placeholder="e.g. Bangalore, Pune, Remote" value={preferredLocations} onChange={e => setPreferredLocations(e.target.value)} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="skills">Key Skills <span className="text-red-500">*</span></Label>
                                <Textarea
                                    id="skills"
                                    placeholder="e.g. Java, Python, React, Communication..."
                                    value={skills}
                                    onChange={e => setSkills(e.target.value)}
                                    className="min-h-[80px]"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="certifications">Certifications</Label>
                                <Textarea
                                    id="certifications"
                                    placeholder="List your certifications..."
                                    value={certifications}
                                    onChange={e => setCertifications(e.target.value)}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="resume">Resume Link (PDF/DOC) <span className="text-red-500">*</span></Label>
                                <Input id="resume" placeholder="https://..." value={resumeLink} onChange={e => setResumeLink(e.target.value)} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="portfolio">Portfolio / GitHub Link <span className="text-red-500">*</span></Label>
                                <Input id="portfolio" placeholder="https://github.com/..." value={portfolioLink} onChange={e => setPortfolioLink(e.target.value)} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="linkedin">LinkedIn Profile</Label>
                                <Input id="linkedin" placeholder="https://linkedin.com/in/..." value={linkedinLink} onChange={e => setLinkedinLink(e.target.value)} />
                            </div>
                            <Button onClick={handleSave} disabled={submitting} className="w-full md:w-auto mt-4">
                                {submitting ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save className="mr-2 h-4 w-4" /> Save Complete Profile
                                    </>
                                )}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
