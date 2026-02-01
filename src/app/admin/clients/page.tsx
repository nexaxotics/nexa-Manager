
'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { Plus, Briefcase, MessageSquare, Gem, Trash2, Search, Loader2, Mail, Phone, ExternalLink } from 'lucide-react'
import { cn } from '@/utils/cn'
import { toast } from 'sonner'
import { EmptyState } from '@/components/ui/empty-state'

type Client = {
    id: string
    name: string
    industry: string | null
    whatsapp: string | null
    plan: string | null
    created_at: string
}

export default function ClientsPage() {
    const [clients, setClients] = useState<Client[]>([])
    const [filteredClients, setFilteredClients] = useState<Client[]>([])
    const [loading, setLoading] = useState(true)
    const [showAddForm, setShowAddForm] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')

    const [newClient, setNewClient] = useState({
        name: '',
        industry: '',
        whatsapp: '',
        plan: 'Standard',
    })
    const [submitting, setSubmitting] = useState(false)

    const fetchClients = async () => {
        setLoading(true)
        const { data, error } = await supabase
            .from('clients')
            .select('*')
            .order('created_at', { ascending: false })

        if (error) {
            toast.error('Failed to load clients')
        } else {
            setClients(data || [])
            setFilteredClients(data || [])
        }
        setLoading(false)
    }

    useEffect(() => {
        fetchClients()
    }, [])

    useEffect(() => {
        const filtered = clients.filter(c =>
            c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.industry?.toLowerCase().includes(searchQuery.toLowerCase())
        )
        setFilteredClients(filtered)
    }, [searchQuery, clients])

    const handleCreateClient = async (e: React.FormEvent) => {
        e.preventDefault()
        setSubmitting(true)

        const { error } = await supabase
            .from('clients')
            .insert([newClient])

        if (error) {
            toast.error('Error creating client')
        } else {
            setNewClient({ name: '', industry: '', whatsapp: '', plan: 'Standard' })
            setShowAddForm(false)
            toast.success('Client base expanded!')
            fetchClients()
        }
        setSubmitting(false)
    }

    const handleDeleteClient = async (id: string) => {
        if (!confirm('This will permanently delete the client. Continue?')) return

        const { error } = await supabase.from('clients').delete().eq('id', id)

        if (error) {
            toast.error('Delete failed: Item might be linked to requests')
        } else {
            toast.success('Client removed')
            setClients(clients.filter(c => c.id !== id))
        }
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Client Portfolio</h1>
                    <p className="text-slate-500 mt-1">Found {filteredClients.length} active partnerships.</p>
                </div>
                <button
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="flex items-center px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition shadow-xl shadow-indigo-500/20 active:scale-95"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Onboard Client
                </button>
            </div>

            {showAddForm && (
                <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl border border-slate-100 animate-in slide-in-from-top-4 duration-300">
                    <h2 className="text-2xl font-bold text-slate-900 mb-8 flex items-center">
                        <div className="w-3 h-10 bg-indigo-500 rounded-full mr-4 shadow-lg shadow-indigo-500/20"></div>
                        Client Onboarding
                    </h2>
                    <form onSubmit={handleCreateClient} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                            <label className="text-sm font-bold text-slate-700 ml-1">Client Name / Business *</label>
                            <input
                                required
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:bg-white focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
                                value={newClient.name}
                                onChange={e => setNewClient({ ...newClient, name: e.target.value })}
                                placeholder="Enter business name"
                            />
                        </div>
                        <div className="space-y-3">
                            <label className="text-sm font-bold text-slate-700 ml-1">Industry Vertical</label>
                            <input
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:bg-white focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
                                value={newClient.industry}
                                onChange={e => setNewClient({ ...newClient, industry: e.target.value })}
                                placeholder="e.g. Fintech, E-commerce"
                            />
                        </div>
                        <div className="space-y-3">
                            <label className="text-sm font-bold text-slate-700 ml-1">Primary Contact (WhatsApp/Mail)</label>
                            <input
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:bg-white focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
                                value={newClient.whatsapp}
                                onChange={e => setNewClient({ ...newClient, whatsapp: e.target.value })}
                                placeholder="Provide contact details"
                            />
                        </div>

                        <div className="space-y-3">
                            <label className="text-sm font-bold text-slate-700 ml-1">Engagement Plan</label>
                            <select
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:bg-white focus:border-indigo-500 outline-none transition-all bg-white"
                                value={newClient.plan}
                                onChange={e => setNewClient({ ...newClient, plan: e.target.value })}
                            >
                                <option value="Standard">Standard Tier</option>
                                <option value="Premium">Premium Tier</option>
                                <option value="Enterprise">Enterprise Tier</option>
                            </select>
                        </div>

                        <div className="md:col-span-2 flex justify-end space-x-4 mt-4 pt-8 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setShowAddForm(false)}
                                className="px-8 py-3 text-slate-600 hover:bg-slate-100 font-bold rounded-2xl transition"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="flex items-center px-10 py-3 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 disabled:opacity-50 transition shadow-xl shadow-indigo-500/20"
                            >
                                {submitting ? <Loader2 className="w-5 h-5 mr-3 animate-spin" /> : null}
                                {submitting ? 'Onboarding...' : 'Confirm Onboarding'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="space-y-6">
                <div className="relative group max-w-sm">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Find a partner..."
                        className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all shadow-sm"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="bg-white shadow-2xl shadow-slate-200/40 rounded-[2.5rem] border border-slate-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100">
                            <thead className="bg-slate-50/50">
                                <tr>
                                    <th className="px-10 py-6 text-left text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Client</th>
                                    <th className="px-10 py-6 text-left text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Industry</th>
                                    <th className="px-10 py-6 text-left text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Communication</th>
                                    <th className="px-10 py-6 text-left text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Tier Status</th>
                                    <th className="px-10 py-6 text-right text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-50">
                                {loading ? (
                                    <tr><td colSpan={5} className="px-10 py-24 text-center"><Loader2 className="w-10 h-10 text-indigo-500 animate-spin mx-auto mb-4" /><p className="text-slate-500 font-bold">Synchronizing client data...</p></td></tr>
                                ) : filteredClients.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-10 py-16">
                                            <EmptyState
                                                title="No clients registered"
                                                description={searchQuery ? `No partnerships match "${searchQuery}"` : "You haven't onboarded any clients yet. Start by adding your first business partner."}
                                                action={!searchQuery ? {
                                                    label: "Onboard First Client",
                                                    onClick: () => setShowAddForm(true)
                                                } : undefined}
                                            />
                                        </td>
                                    </tr>
                                ) : (
                                    filteredClients.map((client) => (
                                        <tr key={client.id} className="hover:bg-indigo-50/20 transition-all group">
                                            <td className="px-10 py-6 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="h-14 w-14 rounded-2xl bg-slate-900 flex items-center justify-center text-white font-black text-xl shadow-lg group-hover:bg-indigo-600 transition-colors">
                                                        {client.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="ml-5 font-black text-slate-900 text-lg group-hover:text-indigo-600 transition-colors">{client.name}</div>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6 whitespace-nowrap">
                                                {client.industry ? (
                                                    <div className="flex items-center px-4 py-2 bg-slate-100 rounded-full text-xs font-bold text-slate-600 w-fit">
                                                        <Briefcase className="w-3.5 h-3.5 mr-2" />
                                                        {client.industry}
                                                    </div>
                                                ) : <span className="text-slate-300 font-bold px-4">-</span>}
                                            </td>
                                            <td className="px-10 py-6 whitespace-nowrap">
                                                {client.whatsapp ? (
                                                    <div className="flex items-center text-sm font-bold text-indigo-600 hover:underline cursor-pointer">
                                                        <MessageSquare className="w-4 h-4 mr-2" />
                                                        {client.whatsapp}
                                                    </div>
                                                ) : <span className="text-slate-300 font-bold">-</span>}
                                            </td>
                                            <td className="px-10 py-6 whitespace-nowrap">
                                                <span className={cn(
                                                    "px-4 py-2 inline-flex items-center text-[10px] font-black uppercase tracking-widest rounded-xl border-2",
                                                    client.plan === 'Enterprise' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                                                        client.plan === 'Premium' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                                            'bg-blue-50 text-blue-700 border-blue-100'
                                                )}>
                                                    {(client.plan === 'Enterprise' || client.plan === 'Premium') && <Gem className="w-3.5 h-3.5 mr-2" />}
                                                    {client.plan}
                                                </span>
                                            </td>
                                            <td className="px-10 py-6 whitespace-nowrap text-right">
                                                <div className="flex items-center justify-end space-x-3">
                                                    <button className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-2xl transition-all shadow-sm">
                                                        <ExternalLink className="w-5 h-5" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteClient(client.id)}
                                                        className="p-3 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-2xl transition-all shadow-sm"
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
