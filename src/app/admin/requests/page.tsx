'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { Plus, Clock, CheckCircle, AlertCircle, FileText, Calendar, Loader2, Search, X, Flag, ArrowUpRight, Building2 } from 'lucide-react'
import { cn } from '@/utils/cn'
import { toast } from 'sonner'
import { EmptyState } from '@/components/ui/empty-state'

type Request = {
    id: string
    client_id: string
    clients: { name: string } | null
    title: string
    description: string | null
    status: string
    priority: string
    created_at: string
}

type Client = {
    id: string
    name: string
}

export default function RequestsPage() {
    const [requests, setRequests] = useState<Request[]>([])
    const [filteredRequests, setFilteredRequests] = useState<Request[]>([])
    const [clients, setClients] = useState<Client[]>([])
    const [loading, setLoading] = useState(true)
    const [showAddForm, setShowAddForm] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')

    const [newRequest, setNewRequest] = useState({
        client_id: '',
        title: '',
        description: '',
        priority: 'normal',
    })
    const [submitting, setSubmitting] = useState(false)

    const fetchRequests = async () => {
        setLoading(true)
        const { data, error } = await supabase
            .from('requests')
            .select('*, clients(name)')
            .order('created_at', { ascending: false })

        if (error) {
            toast.error('Failed to sync requests')
        } else {
            // @ts-ignore
            setRequests(data || [])
            // @ts-ignore
            setFilteredRequests(data || [])
        }
        setLoading(false)
    }

    const fetchClients = async () => {
        const { data } = await supabase.from('clients').select('id, name').order('name')
        setClients(data || [])
    }

    useEffect(() => {
        fetchRequests()
        fetchClients()
    }, [])

    useEffect(() => {
        const q = searchQuery.toLowerCase()
        const filtered = requests.filter(r =>
            r.title.toLowerCase().includes(q) ||
            r.clients?.name.toLowerCase().includes(q)
        )
        setFilteredRequests(filtered)
    }, [searchQuery, requests])

    const handleCreateRequest = async (e: React.FormEvent) => {
        e.preventDefault()
        setSubmitting(true)

        const { error } = await supabase
            .from('requests')
            .insert([newRequest])

        if (error) {
            toast.error('Submission failed')
        } else {
            setNewRequest({ client_id: '', title: '', description: '', priority: 'normal' })
            setShowAddForm(false)
            toast.success('Request tracked successfully')
            fetchRequests()
        }
        setSubmitting(false)
    }

    const handleStatusUpdate = async (id: string, newStatus: string) => {
        const oldRequests = [...requests]
        setRequests(requests.map(r => r.id === id ? { ...r, status: newStatus } : r))

        const { error } = await supabase.from('requests').update({ status: newStatus }).eq('id', id)

        if (error) {
            toast.error('Status sync error')
            setRequests(oldRequests)
        } else {
            toast.success(`Moved to ${newStatus.replace('_', ' ')}`)
        }
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Support Tickets</h1>
                    <p className="text-slate-500 mt-1">Found {filteredRequests.length} pending tasks across the network.</p>
                </div>
                <button
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="flex items-center px-6 py-3 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition shadow-xl shadow-slate-900/10 active:scale-95"
                >
                    {showAddForm ? <X className="w-5 h-5 mr-2" /> : <Plus className="w-5 h-5 mr-2" />}
                    {showAddForm ? 'Hide Form' : 'New Request'}
                </button>
            </div>

            {showAddForm && (
                <div className="bg-white p-10 rounded-[3rem] shadow-2xl border border-slate-100 animate-in slide-in-from-top-6 duration-300 overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full -mr-32 -mt-32 -z-10" />
                    <h2 className="text-2xl font-black text-slate-900 mb-8 flex items-center">
                        Task Registry
                    </h2>
                    <form onSubmit={handleCreateRequest} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="md:col-span-2 space-y-3">
                            <label className="text-sm font-bold text-slate-600">Affected Client *</label>
                            <select
                                required
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-slate-900/5 focus:bg-white focus:border-slate-900 outline-none transition-all bg-white font-medium"
                                value={newRequest.client_id}
                                onChange={e => setNewRequest({ ...newRequest, client_id: e.target.value })}
                            >
                                <option value="">Choose a partner...</option>
                                {clients.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="md:col-span-2 space-y-3">
                            <label className="text-sm font-bold text-slate-600">Ticket Headline *</label>
                            <input
                                required
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-slate-900/5 focus:bg-white focus:border-slate-900 outline-none transition-all placeholder:text-slate-400"
                                value={newRequest.title}
                                onChange={e => setNewRequest({ ...newRequest, title: e.target.value })}
                                placeholder="Brief summary of requirements"
                            />
                        </div>
                        <div className="md:col-span-2 space-y-3">
                            <label className="text-sm font-bold text-slate-600">Technical Briefing</label>
                            <textarea
                                placeholder="Detailed specifications or issue description..."
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-slate-900/5 focus:bg-white focus:border-slate-900 outline-none transition-all h-36 resize-none placeholder:text-slate-400"
                                value={newRequest.description || ''}
                                onChange={e => setNewRequest({ ...newRequest, description: e.target.value })}
                            />
                        </div>
                        <div className="space-y-3">
                            <label className="text-sm font-bold text-slate-600">Urgency Matrix</label>
                            <select
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-slate-900/5 focus:bg-white focus:border-slate-900 outline-none transition-all bg-white font-medium"
                                value={newRequest.priority}
                                onChange={e => setNewRequest({ ...newRequest, priority: e.target.value })}
                            >
                                <option value="low">Low Priority</option>
                                <option value="normal">Normal Baseline</option>
                                <option value="high">High Velocity</option>
                                <option value="urgent">CRITICAL / URGENT</option>
                            </select>
                        </div>

                        <div className="md:col-span-2 flex justify-end items-center space-x-6 mt-4 pt-10 border-t border-slate-100">
                            <p className="text-xs text-slate-400 font-medium italic">* Indicates essential telemetry</p>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="flex items-center px-12 py-4 bg-slate-900 text-white font-black rounded-[2rem] hover:bg-slate-800 disabled:opacity-50 transition shadow-2xl shadow-slate-900/20 active:scale-95"
                            >
                                {submitting ? 'Registering...' : 'Register Ticket'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="space-y-6">
                <div className="relative group max-w-sm">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-slate-900 transition-colors" />
                    <input
                        type="text"
                        placeholder="Find ticket by client or title..."
                        className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 outline-none transition-all"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="grid grid-cols-1 gap-6">
                    {loading ? (
                        <div className="text-center text-slate-500 py-32 flex flex-col items-center">
                            <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                            <p className="font-bold tracking-widest uppercase text-xs">Awaiting Server Response</p>
                        </div>
                    ) : filteredRequests.length === 0 ? (
                        <EmptyState
                            title="Zero active requests"
                            description={searchQuery ? `No deployment logs match "${searchQuery}"` : "All systems are synchronized. No pending requests or alerts detected."}
                            action={!searchQuery ? {
                                label: "Log New Task",
                                onClick: () => setShowAddForm(true)
                            } : undefined}
                        />
                    ) : (
                        filteredRequests.map(req => (
                            <div key={req.id} className="bg-white group/card relative shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 rounded-[2.5rem] p-8 border border-slate-100 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 overflow-hidden">
                                <div className="absolute top-0 right-0 w-1 h-full opacity-0 group-hover/card:opacity-100 transition-opacity bg-gradient-to-b from-blue-500 to-indigo-600" />

                                <div className="flex-1 min-w-0 space-y-4">
                                    <div className="flex flex-wrap items-center gap-3">
                                        <span className={cn("px-4 py-1.5 text-[10px] font-black rounded-full uppercase tracking-[0.15em] border-2",
                                            req.priority === 'urgent' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                                                req.priority === 'high' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                                                    req.priority === 'low' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                                        'bg-slate-50 text-slate-600 border-slate-100'
                                        )}>
                                            {req.priority}
                                        </span>
                                        <div className="flex items-center text-xs font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1.5 rounded-lg">
                                            <Building2 className="w-3 h-3 mr-2" />
                                            {req.clients?.name || 'External'}
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-black text-slate-900 leading-tight group-hover/card:text-blue-600 transition-colors">{req.title}</h3>
                                        <p className="text-slate-500 mt-2 text-sm leading-relaxed max-w-3xl line-clamp-3 font-medium">{req.description || 'No supplementary data provided for this entry.'}</p>
                                    </div>
                                    <div className="flex items-center space-x-6 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] pt-2">
                                        <div className="flex items-center">
                                            <Calendar className="w-3.5 h-3.5 mr-2" />
                                            {new Date(req.created_at).toLocaleDateString()}
                                        </div>
                                        <div className="flex items-center">
                                            <Clock className="w-3.5 h-3.5 mr-2" />
                                            Registered by System
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 w-full lg:w-48 pt-6 lg:pt-0 lg:pl-8 lg:border-l border-slate-100">
                                    <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest lg:-mr-1">Status Control</label>
                                    <select
                                        value={req.status}
                                        onChange={(e) => handleStatusUpdate(req.id, e.target.value)}
                                        className={cn(
                                            "block w-full px-5 py-3 text-xs font-black uppercase tracking-widest border-2 focus:ring-8 focus:ring-slate-900/5 rounded-2xl cursor-pointer transition-all outline-none text-center",
                                            req.status === 'pending' ? "bg-amber-100 text-amber-700 border-amber-200" :
                                                req.status === 'in_progress' ? "bg-blue-100 text-blue-700 border-blue-200" :
                                                    "bg-emerald-100 text-emerald-700 border-emerald-200"
                                        )}
                                    >
                                        <option value="pending">AWAITING</option>
                                        <option value="in_progress">PROCESSING</option>
                                        <option value="completed">RESOLVED</option>
                                    </select>
                                    <button className="flex items-center justify-center p-3 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all">
                                        <ArrowUpRight className="w-6 h-6" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    )
}
