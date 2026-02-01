
'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { supabase } from '@/lib/supabase/client'
import { Sidebar } from '@/components/admin/sidebar'
import { cn } from '@/utils/cn'

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const router = useRouter()
    const pathname = usePathname()
    const [loading, setLoading] = useState(true)
    const [authenticated, setAuthenticated] = useState(false)
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

    const isLoginPage = pathname === '/admin/login'

    useEffect(() => {
        const checkAuth = async () => {
            const { data: { session } } = await supabase.auth.getSession()

            if (!session) {
                if (!isLoginPage) {
                    router.replace('/admin/login')
                }
            } else {
                setAuthenticated(true)
                if (isLoginPage) {
                    router.replace('/admin')
                }
            }
            setLoading(false)
        }

        checkAuth()

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!session && !isLoginPage) {
                setAuthenticated(false)
                router.replace('/admin/login')
            } else if (session) {
                setAuthenticated(true)
            }
        })

        return () => subscription.unsubscribe()
    }, [router, isLoginPage])

    // Close mobile menu on path change
    useEffect(() => {
        setMobileMenuOpen(false)
    }, [pathname])

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-50">
                <div className="flex flex-col items-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
                    <p className="mt-4 text-slate-500 font-medium">Securing session...</p>
                </div>
            </div>
        )
    }

    if (isLoginPage) {
        return <>{children}</>
    }

    if (!authenticated) {
        return null
    }

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
            {/* Desktop Sidebar */}
            <Sidebar />

            {/* Mobile Sidebar Overlay */}
            {mobileMenuOpen && (
                <div
                    className="fixed inset-0 z-40 lg:hidden"
                    onClick={() => setMobileMenuOpen(false)}
                >
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm shadow-2xl transition-opacity animate-in fade-in duration-300" />
                    <div className="fixed inset-y-0 left-0 z-50 animate-in slide-in-from-left duration-300">
                        <Sidebar mobile onClose={() => setMobileMenuOpen(false)} />
                    </div>
                </div>
            )}

            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Mobile Header */}
                <header className="flex items-center justify-between h-16 px-4 bg-white border-b border-slate-200 lg:hidden flex-shrink-0 sticky top-0 z-30">
                    <button
                        onClick={() => setMobileMenuOpen(true)}
                        className="p-2 -ml-2 text-slate-600 hover:text-blue-600 transition-colors"
                    >
                        <Menu className="w-6 h-6" />
                    </button>
                    <div className="font-bold text-slate-900 tracking-tight flex items-center">
                        <span className="w-1.5 h-4 bg-blue-500 rounded-full mr-1.5"></span>
                        NEXA CRM
                    </div>
                    <div className="w-8" /> {/* Spacer */}
                </header>

                {/* Desktop Header */}
                <header className="hidden lg:flex items-center justify-between h-16 px-8 bg-white/80 backdrop-blur-sm border-b border-slate-200 flex-shrink-0">
                    <div className="flex items-center space-x-3 text-sm font-medium">
                        <span className="text-slate-400 capitalize">Admin</span>
                        <span className="text-slate-300">/</span>
                        <span className="text-slate-900 capitalize font-bold">
                            {pathname === '/admin' ? 'Dashboard' : pathname.split('/').pop()}
                        </span>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="text-right">
                            <p className="text-sm font-bold text-slate-900 leading-tight">Admin Console</p>
                            <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest leading-tight">Authorized Access</p>
                        </div>
                        <div className="h-10 w-10 rounded-xl bg-slate-900 flex items-center justify-center text-white font-black border border-slate-800 shadow-lg shadow-slate-900/10">
                            NX
                        </div>
                    </div>
                </header>

                <main className="flex-1 relative overflow-y-auto focus:outline-none">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    )
}
