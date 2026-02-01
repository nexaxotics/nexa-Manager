
'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { Users, CheckCircle, TrendingUp, Activity, Plus, FileText, ArrowUpRight, Loader2, Sparkles, Calendar } from 'lucide-react'
import { cn } from '@/utils/cn'
import Link from 'next/link'

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        totalLeads: 0,
        closedLeads: 0,
        conversionRate: 0,
    })
    const [recentLeads, setRecentLeads] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchStats() {
            try {
                // Fetch Total Leads
                const { count: totalCount, error: totalError } = await supabase
                    .from('leads')
                    .select('*', { count: 'exact', head: true })

                if (totalError) throw totalError

                // Fetch Closed Leads
                const { count: closedCount, error: closedError } = await supabase
                    .from('leads')
                    .select('*', { count: 'exact', head: true })
                    .eq('status', 'closed')

                if (closedError) throw closedError

                // Fetch Recent Leads
                const { data: leads, error: leadsError } = await supabase
                    .from('leads')
                    .select('*')
                    .order('created_at', { ascending: false })
                    .limit(5)

                if (leadsError) throw leadsError

                setStats({
                    totalLeads: totalCount || 0,
                    closedLeads: closedCount || 0,
                    conversionRate: totalCount ? Math.round(((closedCount || 0) / totalCount) * 100) : 0,
                })
                setRecentLeads(leads || [])
            } catch (error) {
                console.error('Error fetching dashboard stats:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchStats()
    }, [])

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-96">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                <p className="text-slate-500 font-bold tracking-widest uppercase text-xs">Assembling Your Intelligence...</p>
            </div>
        )
    }

    return (
        <div className="space-y-10 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                    <div className="flex items-center space-x-2 mb-2">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 text-[10px] font-black uppercase tracking-widest rounded-full">System v1.0 Live</span>
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Command <span className="text-blue-600">Overview</span></h1>
                    <p className="text-slate-500 mt-2 font-medium">Global operations status and pipeline performance.</p>
                </div>
                <div className="flex gap-3">
                    <Link href="/admin/leads" className="flex items-center px-6 py-3 bg-white border border-slate-200 text-slate-900 rounded-2xl font-bold hover:bg-slate-50 transition shadow-sm active:scale-95">
                        <Plus className="w-4 h-4 mr-2" />
                        Quick Lead
                    </Link>
                    <Link href="/admin/requests" className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition shadow-xl shadow-blue-500/20 active:scale-95">
                        <Sparkles className="w-4 h-4 mr-2" />
                        New Task
                    </Link>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                <div className="relative overflow-hidden bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/40 p-8 border border-slate-100 group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Users className="w-32 h-32 -mr-8 -mt-8" />
                    </div>
                    <div className="flex items-center justify-between mb-6">
                        <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl">
                            <Users className="h-6 w-6" />
                        </div>
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Active Pipeline</span>
                    </div>
                    <div>
                        <h3 className="text-5xl font-black text-slate-900 tracking-tighter">{stats.totalLeads}</h3>
                        <p className="text-slate-500 mt-2 font-bold text-sm">TOTAL REGISTERED LEADS</p>
                    </div>
                </div>

                <div className="relative overflow-hidden bg-slate-900 rounded-[2.5rem] shadow-2xl shadow-slate-900/10 p-8 border border-slate-800 group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity text-white">
                        <CheckCircle className="w-32 h-32 -mr-8 -mt-8" />
                    </div>
                    <div className="flex items-center justify-between mb-6">
                        <div className="p-4 bg-emerald-500/10 text-emerald-400 rounded-2xl">
                            <CheckCircle className="h-6 w-6" />
                        </div>
                        <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Successful Deals</span>
                    </div>
                    <div>
                        <h3 className="text-5xl font-black text-white tracking-tighter">{stats.closedLeads}</h3>
                        <p className="text-slate-400 mt-2 font-bold text-sm">REVENUE-GENERATING DEALS</p>
                    </div>
                </div>

                <div className="relative overflow-hidden bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/40 border border-slate-100 p-8 group">
                    <div className="flex items-center justify-between mb-6">
                        <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
                            <TrendingUp className="h-6 w-6" />
                        </div>
                        <div className="text-right">
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Efficiency</p>
                            <p className="text-2xl font-black text-slate-900">{stats.conversionRate}%</p>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                            <span>CONVERSION VELOCITY</span>
                            <span>TARGET: 45%</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden border border-slate-200">
                            <div
                                className="bg-indigo-600 h-3 rounded-full shadow-lg shadow-indigo-600/20 transition-all duration-1000"
                                style={{ width: `${stats.conversionRate}%` }}
                            ></div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Activity */}
                <div className="lg:col-span-2 bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
                    <div className="px-10 py-8 border-b border-slate-50 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Recent Intelligence</h3>
                        </div>
                        <Link href="/admin/leads" className="text-xs font-black text-blue-600 hover:text-blue-700 uppercase tracking-widest flex items-center">
                            Full Database <ArrowUpRight className="ml-1 w-3 h-3" />
                        </Link>
                    </div>
                    <ul className="divide-y divide-slate-50">
                        {recentLeads.length === 0 ? (
                            <li className="px-10 py-20 text-center">
                                <div className="flex flex-col items-center opacity-20">
                                    <Activity className="w-12 h-12 mb-4" />
                                    <p className="font-bold">No active lead telemetry.</p>
                                </div>
                            </li>
                        ) : (
                            recentLeads.map((lead) => (
                                <li key={lead.id} className="px-10 py-6 hover:bg-slate-50 transition-colors group">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-6">
                                            <div className="h-14 w-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-900 font-black text-xl border border-slate-200 group-hover:bg-white group-hover:border-blue-200 transition-all">
                                                {lead.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="text-lg font-black text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">{lead.name}</p>
                                                <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider">{lead.business_name || 'Direct Individual'}</p>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-3 font-sans">
                                            <span className={cn(
                                                "px-4 py-1.5 text-[10px] font-black rounded-lg border uppercase tracking-widest",
                                                lead.status === 'new' ? "bg-blue-50 text-blue-700 border-blue-100" :
                                                    lead.status === 'closed' ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                                                        lead.status === 'lost' ? "bg-rose-50 text-rose-700 border-rose-100" :
                                                            "bg-slate-100 text-slate-600 border-slate-200"
                                            )}>
                                                {lead.status}
                                            </span>
                                            <div className="flex items-center text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                                                <Calendar className="w-3 h-3 mr-1" />
                                                {new Date(lead.created_at).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            ))
                        )}
                    </ul>
                </div>

                {/* System Status / Quick Tips */}
                <div className="space-y-8">
                    <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-blue-600/20 relative overflow-hidden">
                        <Sparkles className="absolute top-0 right-0 w-32 h-32 opacity-10 -mr-8 -mt-8" />
                        <h4 className="text-2xl font-black tracking-tight mb-2">Agency Health</h4>
                        <p className="text-blue-100 text-sm font-medium mb-6">Your system is optimally configured for maximum lead capture.</p>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-white/10 rounded-2xl border border-white/10">
                                <span className="text-xs font-bold">API STATUS</span>
                                <span className="text-xs font-black text-emerald-400">OPERATIONAL</span>
                            </div>
                            <div className="flex items-center justify-between p-4 bg-white/10 rounded-2xl border border-white/10">
                                <span className="text-xs font-bold">AUTH ENGINE</span>
                                <span className="text-xs font-black text-emerald-400">ENCRYPTED</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl shadow-slate-200/40">
                        <h4 className="text-lg font-black text-slate-900 mb-6 uppercase tracking-tight">Operation Tips</h4>
                        <div className="space-y-6">
                            <div className="flex gap-4">
                                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center flex-shrink-0"><ArrowUpRight className="w-5 h-5 text-slate-400" /></div>
                                <div>
                                    <p className="text-sm font-bold text-slate-900">Check Unread Requests</p>
                                    <p className="text-xs text-slate-500 mt-1">Clients have submitted 3 new tickets today.</p>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center flex-shrink-0"><FileText className="w-5 h-5 text-slate-400" /></div>
                                <div>
                                    <p className="text-sm font-bold text-slate-900">Data Export Ready</p>
                                    <p className="text-xs text-slate-500 mt-1">Monthly lead report is ready for download.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
