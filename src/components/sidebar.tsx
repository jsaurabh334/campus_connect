"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import {
    LayoutDashboard,
    Users,
    Settings,
    LogOut,
    GraduationCap,
    BookOpen,
    CalendarCheck,
    UserCircle,
    Megaphone,
    AlertCircle,
    PartyPopper,
    Activity,
    ChevronDown,
    Briefcase,
    ClipboardList,
    Bell
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"

// Types
type SidebarItem = { title: string; href: string; icon: any }
type SidebarGroup = { title: string; icon: any; items: SidebarItem[] }

// Logic: Admin gets groups, others get flat list
const adminGroups: (SidebarItem | SidebarGroup)[] = [
    { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    {
        title: "Academic Management",
        icon: BookOpen,
        items: [
            { title: "Departments", href: "/departments", icon: GraduationCap },
            { title: "Courses", href: "/courses", icon: BookOpen },
            { title: "Sections", href: "/sections", icon: Users },
            { title: "Subjects", href: "/subjects", icon: BookOpen },
            { title: "Timetable", href: "/timetable", icon: CalendarCheck },
            { title: "Builder", href: "/timetable/builder", icon: Settings },
            { title: "Assignments", href: "/assignments", icon: Users },
            { title: "Placements", href: "/placements", icon: Briefcase },
        ]
    },
    {
        title: "Analytics & Insights",
        icon: Activity,
        items: [
            { title: "Attendance", href: "/analytics/attendance", icon: Activity },
            { title: "Teacher Insights", href: "/analytics/teachers", icon: Activity },
            { title: "Compliance Reports", href: "/compliance", icon: ClipboardList },
        ]
    },
    {
        title: "People & Roles",
        icon: Users,
        items: [
            { title: "Students", href: "/students", icon: Users },
            { title: "Users", href: "/users", icon: Users },
            { title: "Approvals", href: "/approvals", icon: UserCircle },
        ]
    },
    {
        title: "Communication",
        icon: Megaphone,
        items: [
            { title: "Notices", href: "/notices", icon: Megaphone },
            { title: "Complaints", href: "/complaints", icon: AlertCircle },
            { title: "Events", href: "/events", icon: PartyPopper },
        ]
    },
    { title: "Settings", href: "/settings", icon: Settings },
]

const teacherItems: SidebarItem[] = [
    { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { title: "My Classes", href: "/classes", icon: BookOpen },
    { title: "Timetable", href: "/timetable", icon: CalendarCheck },
    { title: "Attendance", href: "/attendance", icon: CalendarCheck },
    { title: "Tests", href: "/teacher/tests", icon: ClipboardList },
    { title: "Resources", href: "/teacher/resources", icon: BookOpen },
    { title: "Notices", href: "/teacher/notices", icon: Bell },
    { title: "Analytics", href: "/teacher/analytics", icon: Activity },
    { title: "Profile", href: "/profile", icon: UserCircle },
]

const studentItems: SidebarItem[] = [
    { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { title: "Timetable", href: "/timetable", icon: CalendarCheck },
    { title: "Attendance", href: "/attendance", icon: Activity },
    { title: "Assignments", href: "/assignments", icon: BookOpen },
    { title: "Tests & Results", href: "/tests", icon: ClipboardList },
    { title: "College Events", href: "/events", icon: PartyPopper },
    { title: "Placements", href: "/placements", icon: Briefcase },
    { title: "Notices", href: "/notices", icon: Bell },
    { title: "Grievances", href: "/grievances", icon: AlertCircle },
    { title: "Profile", href: "/profile", icon: UserCircle },
]

export function Sidebar() {
    const pathname = usePathname()
    const [role, setRole] = useState<string | null>(null)

    // Check if role is admin-like
    const isAdmin = role !== "TEACHER" && role !== "STUDENT"

    useEffect(() => {
        const storedRole = localStorage.getItem("role")
        setRole(storedRole)
    }, []) // Only run once on mount

    const handleLogout = () => {
        localStorage.removeItem("token")
        localStorage.removeItem("role")
        window.location.href = "/login"
    }

    const renderLink = (item: SidebarItem) => (
        <Link key={item.href} href={item.href}>
            <div
                className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md transition-colors hover:bg-accent hover:text-accent-foreground mb-1",
                    pathname === item.href ? "bg-accent text-accent-foreground font-medium" : "text-muted-foreground"
                )}
            >
                <item.icon className="h-4 w-4" />
                <span>{item.title}</span>
            </div>
        </Link>
    )

    return (
        <div className="flex flex-col h-screen w-64 border-r bg-card text-card-foreground">
            <div className="p-6 pb-4">
                <div className="flex items-center gap-2 font-bold text-xl">
                    <GraduationCap className="h-6 w-6 text-blue-600" />
                    <span>CampusConnect</span>
                </div>
                {role && (
                    <div className="mt-2 text-xs font-medium text-muted-foreground uppercase tracking-wider pl-1">
                        {role || "Admin"} Portal
                    </div>
                )}
            </div>

            <div className="flex-1 px-4 py-2 overflow-y-auto no-scrollbar">
                {isAdmin ? (
                    <Accordion type="multiple" defaultValue={["Academic Management", "Analytics & Insights"]} className="space-y-2">
                        {adminGroups.map((group) => {
                            if ("items" in group) {
                                // It's a group - render accordion item
                                return (
                                    <AccordionItem key={group.title} value={group.title} className="border-none">
                                        <AccordionTrigger className="px-3 py-2 hover:bg-slate-50 hover:no-underline rounded-md text-sm font-medium text-slate-600 [&[data-state=open]]:text-slate-900">
                                            <div className="flex items-center gap-3">
                                                <group.icon className="h-4 w-4" />
                                                <span>{group.title}</span>
                                            </div>
                                        </AccordionTrigger>
                                        <AccordionContent className="pt-1 pb-2 pl-4">
                                            {group.items.map(renderLink)}
                                        </AccordionContent>
                                    </AccordionItem>
                                )
                            } else {
                                // Single Item - render link directly
                                return renderLink(group)
                            }
                        })}
                    </Accordion>
                ) : (
                    // Flat list for non-admins
                    <div className="space-y-1">
                        {role === "TEACHER" ? teacherItems.map(renderLink) : studentItems.map(renderLink)}
                    </div>
                )}
            </div>

            <div className="p-4 border-t bg-slate-50/50">
                <Button variant="ghost" className="w-full justify-start gap-3 text-red-500 hover:text-red-600 hover:bg-red-50" onClick={handleLogout}>
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                </Button>
            </div>
        </div>
    )
}
