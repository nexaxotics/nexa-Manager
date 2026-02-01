
'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { Plus, Search, Mail, Phone, MapPin, DollarSign, Globe, Trash2, Loader2, X } from 'lucide-react'
import { cn } from '@/utils/cn'
import { toast } from 'sonner'
import { EmptyState } from '@/components/ui/empty-state'

type Lead = {
    id: string
    name: string
    phone: string | null
    city: string | null
    business_name: string | null
    budget: string | null
    source: string | null
    status: string
    created_at: string
}

const STATUS_OPTIONS = ['new', 'contacted', 'qualified', 'booked', 'closed', 'lost']

export default function LeadsPage() {
    const [leads, setLeads] = useState<Lead[]>([])
    const [filteredLeads, setFilteredLeads] = useState<Lead[]>([])
    const [loading, setLoading] = useState(true)
    const [showAddForm, setShowAddForm] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')

    const [newLead, setNewLead] = useState({
        name: '',
        phone: '',
        business_name: '',
        city: '',
        budget: '',
        source: '',
    })
    const [submitting, setSubmitting] = useState(false)

    const fetchLeads = async () => {
        setLoading(true)
        const { data, error } = await supabase
            .from('leads')
            .select('*')
            .order('created_at', { ascending: false })

        if (error) {
            toast.error('Failed to fetch leads')
        } else {
            setLeads(data || [])
            setFilteredLeads(data || [])
        }
        setLoading(false)
    }

    useEffect(() => {
        fetchLeads()
    }, [])

    // Search Logic
    useEffect(() => {
        const filtered = leads.filter(lead =>
            lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            lead.business_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            lead.city?.toLowerCase().includes(searchQuery.toLowerCase())
        )
        setFilteredLeads(filtered)
    }, [searchQuery, leads])

    const handleCreateLead = async (e: React.FormEvent) => {
        e.preventDefault()
        setSubmitting(true)

        const { error } = await supabase
            .from('leads')
            .insert([newLead])

        if (error) {
            toast.error('Failed to create lead: ' + error.message)
        } else {
            setNewLead({ name: '', phone: '', business_name: '', city: '', budget: '', source: '' })
            setShowAddForm(false)
            toast.success('Lead created successfully')
            fetchLeads()
        }
        setSubmitting(false)
    }

    const handleStatusChange = async (id: string, newStatus: string) => {
        const oldLeads = [...leads]
        setLeads(leads.map(l => l.id === id ? { ...l, status: newStatus } : l))

        const { error } = await supabase
            .from('leads')
            .update({ status: newStatus })
            .eq('id', id)

        if (error) {
            toast.error('Failed to update status')
            setLeads(oldLeads)
        } else {
            toast.success(`Status updated to ${newStatus}`)
        }
    }

    const handleDeleteLead = async (id: string) => {
        if (!confirm('Are you sure you want to delete this lead?')) return

        const { error } = await supabase
            .from('leads')
            .delete()
            .eq('id', id)

        if (error) {
            toast.error('Delete failed')
        } else {
            toast.success('Lead deleted')
            setLeads(leads.filter(l => l.id !== id))
        }
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Leads Manager</h1>
                    <p className="text-slate-500 mt-1">Found {filteredLeads.length} leads in total.</p>
                </div>
                <button
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="flex items-center px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition shadow-lg shadow-blue-500/20 active:scale-95"
                >
                    {showAddForm ? <X className="w-5 h-5 mr-2" /> : <Plus className="w-5 h-5 mr-2" />}
                    {showAddForm ? 'Close Form' : 'New Lead'}
                </button>
            </div>

            {/* Stats Bar (Quick Filter) */}
            <div className="flex flex-wrap gap-2">
                {['all', ...STATUS_OPTIONS].map((status) => (
                    <button
                        key={status}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider bg-white border border-slate-200 text-slate-600 hover:border-blue-500 transition-colors"
                        onClick={() => setSearchQuery(status === 'all' ? '' : status)}
                    >
                        {status} ({leads.filter(l => status === 'all' ? true : l.status === status).length})
                    </button>
                ))}
            </div>

            {/* Add Lead Form */}
            {showAddForm && (
                <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100 animate-in slide-in-from-top-4 duration-300">
                    <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                        <div className="w-2 h-8 bg-blue-500 rounded-full mr-3"></div>
                        Lead Information
                    </h2>
                    <form onSubmit={handleCreateLead} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700">Full Name *</label>
                            <input
                                required
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-transparent outline-none transition-all"
                                value={newLead.name}
                                onChange={e => setNewLead({ ...newLead, name: e.target.value })}
                                placeholder="John Doe"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700">Company</label>
                            <input
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-transparent outline-none transition-all"
                                value={newLead.business_name}
                                onChange={e => setNewLead({ ...newLead, business_name: e.target.value })}
                                placeholder="Acme Corp"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700">Phone Number</label>
                            <input
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-transparent outline-none transition-all"
                                value={newLead.phone}
                                onChange={e => setNewLead({ ...newLead, phone: e.target.value })}
                                placeholder="+91 00000 00000"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700">Location</label>
                            <input
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-transparent outline-none transition-all"
                                value={newLead.city}
                                onChange={e => setNewLead({ ...newLead, city: e.target.value })}
                                placeholder="City, Country"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700">Target Budget</label>
                            <input
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-transparent outline-none transition-all"
                                value={newLead.budget}
                                onChange={e => setNewLead({ ...newLead, budget: e.target.value })}
                                placeholder="e.g. ₹50,000"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700">Lead Source</label>
                            <input
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-transparent outline-none transition-all"
                                value={newLead.source}
                                onChange={e => setNewLead({ ...newLead, source: e.target.value })}
                                placeholder="e.g. Website Signup"
                            />
                        </div>

                        <div className="md:col-span-2 flex justify-end space-x-3 mt-4 pt-6 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setShowAddForm(false)}
                                className="px-6 py-2.5 text-slate-600 hover:bg-slate-100 font-semibold rounded-xl transition"
                            >
                                Discard
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="flex items-center px-8 py-2.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-50 transition shadow-lg shadow-blue-500/20"
                            >
                                {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                                {submitting ? 'Saving...' : 'Save Lead'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Main Content Area */}
            <div className="space-y-4">
                <div className="relative group max-w-md">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search leads by name, company or city..."
                        className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-sm"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="bg-white shadow-xl shadow-slate-200/50 rounded-[2rem] border border-slate-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100">
                            <thead className="bg-slate-50/50">
                                <tr>
                                    <th className="px-8 py-5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Lead Profile</th>
                                    <th className="px-8 py-5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Contact Info</th>
                                    <th className="px-8 py-5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Project & Potential</th>
                                    <th className="px-8 py-5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pipeline Status</th>
                                    <th className="px-8 py-5 text-right text-[10px] font-bold text-slate-400 uppercase tracking-widest">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-50">
                                {loading ? (
                                    <tr><td colSpan={5} className="px-8 py-20 text-center"><div className="flex flex-col items-center"><Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-2" /><p className="text-slate-500 font-medium">Loading leads...</p></div></td></tr>
                                ) : filteredLeads.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-8 py-12">
                                            <EmptyState
                                                title="No leads found"
                                                description={searchQuery ? `No results match "${searchQuery}"` : "Your pipeline is currently empty. Start by adding a new lead."}
                                                action={!searchQuery ? {
                                                    label: "Create First Lead",
                                                    onClick: () => setShowAddForm(true)
                                                } : undefined}
                                            />
                                        </td>
                                    </tr>
                                ) : (
                                    filteredLeads.map((lead) => (
                                        <tr key={lead.id} className="hover:bg-blue-50/20 transition-colors group">
                                            <td className="px-8 py-5 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-lg rotate-3 group-hover:rotate-0 transition-transform duration-300">
                                                        {lead.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{lead.name}</div>
                                                        <div className="text-xs text-slate-500 mt-0.5">{lead.business_name || 'Individual'}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5 whitespace-nowrap">
                                                <div className="space-y-1.5">
                                                    {lead.phone ? (
                                                        <div className="flex items-center text-sm text-slate-600 group/item">
                                                            <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mr-2 group-hover/item:bg-emerald-100 transition-colors"><Phone className="w-3 h-3" /></div>
                                                            {lead.phone}
                                                        </div>
                                                    ) : null}
                                                    {lead.city ? (
                                                        <div className="flex items-center text-sm text-slate-600 group/item">
                                                            <div className="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mr-2 group-hover/item:bg-amber-100 transition-colors"><MapPin className="w-3 h-3" /></div>
                                                            {lead.city}
                                                        </div>
                                                    ) : null}
                                                    {!lead.phone && !lead.city && <span className="text-sm text-slate-300">No info</span>}
                                                </div>
                                            </td>
                                            <td className="px-8 py-5 whitespace-nowrap">
                                                <div className="space-y-1.5">
                                                    <div className="flex items-center text-sm font-bold text-slate-900">
                                                        <DollarSign className="w-3.5 h-3.5 mr-1 text-emerald-500" />
                                                        {lead.budget || 'TBD'}
                                                    </div>
                                                    <div className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-tight">
                                                        <Globe className="w-2.5 h-2.5 mr-1 text-slate-400" />
                                                        {lead.source || 'Direct'}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5 whitespace-nowrap">
                                                <select
                                                    value={lead.status}
                                                    onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                                                    className={cn(
                                                        "uppercase tracking-widest text-[10px] font-black rounded-xl px-4 py-2 border-0 focus:ring-4 focus:ring-blue-500/10 cursor-pointer shadow-sm transition-all outline-none",
                                                        lead.status === 'new' ? "bg-blue-100 text-blue-700" :
                                                            lead.status === 'contacted' ? "bg-amber-100 text-amber-700" :
                                                                lead.status === 'qualified' ? "bg-purple-100 text-purple-700" :
                                                                    lead.status === 'booked' ? "bg-indigo-100 text-indigo-700" :
                                                                        lead.status === 'closed' ? "bg-emerald-100 text-emerald-700" :
                                                                            lead.status === 'lost' ? "bg-rose-100 text-rose-700" :
                                                                                "bg-slate-100 text-slate-600"
                                                    )}
                                                >
                                                    {STATUS_OPTIONS.map(opt => (
                                                        <option key={opt} value={opt} className="font-bold">{opt.toUpperCase()}</option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td className="px-8 py-5 whitespace-nowrap text-right">
                                                <div className="flex items-center justify-end space-x-2">
                                                    <button
                                                        onClick={() => handleDeleteLead(lead.id)}
                                                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                                                        title="Archive Lead"
                                                    >
                                                        <Trash2 className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    )
}
