
'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, Users, FileText, Building2, LogOut, X } from 'lucide-react'
import { supabase } from '@/lib/supabase/client'
import { cn } from '@/utils/cn'

const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Leads', href: '/admin/leads', icon: Users },
    { name: 'Clients', href: '/admin/clients', icon: Building2 },
    { name: 'Requests', href: '/admin/requests', icon: FileText },
]

interface SidebarProps {
    mobile?: boolean
    onClose?: () => void
}

export function Sidebar({ mobile, onClose }: SidebarProps) {
    const pathname = usePathname()
    const router = useRouter()

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push('/admin/login')
        router.refresh()
    }

    return (
        <div className={cn(
            "flex flex-col h-screen bg-slate-900 border-r border-slate-800",
            mobile ? "w-72" : "w-64 hidden lg:flex"
        )}>
            <div className="flex items-center justify-between h-16 px-6 border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
                <span className="text-xl font-bold text-white tracking-tight flex items-center">
                    <span className="w-2 h-6 bg-blue-500 rounded-full mr-2"></span>
                    NEXA CRM
                </span>
                {mobile && (
                    <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white">
                        <X className="w-6 h-6" />
                    </button>
                )}
            </div>

            <div className="flex-1 flex flex-col overflow-y-auto py-6 px-4">
                <nav className="space-y-1">
                    {navigation.map((item) => {
                        const isActive = pathname === item.href
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                onClick={onClose}
                                className={cn(
                                    "group flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200",
                                    isActive
                                        ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                                        : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
                                )}
                            >
                                <item.icon
                                    className={cn(
                                        "mr-3 flex-shrink-0 h-5 w-5 transition-colors",
                                        isActive ? "text-white" : "text-slate-500 group-hover:text-white"
                                    )}
                                    aria-hidden="true"
                                />
                                {item.name}
                            </Link>
                        )
                    })}
                </nav>
            </div>

            <div className="flex-shrink-0 border-t border-slate-800 p-4">
                <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-3 text-sm font-medium text-slate-400 rounded-xl hover:bg-red-500/10 hover:text-red-400 transition-all group"
                >
                    <LogOut className="mr-3 h-5 w-5 text-slate-500 group-hover:text-red-400" />
                    Sign Out
                </button>
            </div>
        </div>
    )
}
