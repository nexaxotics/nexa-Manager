
'use client'

import { LucideIcon, FileSearch, Sparkles } from 'lucide-react'
import { cn } from '@/utils/cn'

interface EmptyStateProps {
    icon?: LucideIcon
    title: string
    description: string
    action?: {
        label: string
        onClick: () => void
    }
}

export function EmptyState({ icon: Icon = FileSearch, title, description, action }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center p-20 text-center animate-in fade-in zoom-in duration-500 bg-white rounded-[3rem] border border-slate-100 shadow-sm">
            <div className="relative mb-8">
                <div className="absolute inset-0 bg-blue-500/10 blur-3xl rounded-full" />
                <div className="relative h-24 w-24 rounded-3xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group hover:scale-110 transition-transform duration-500">
                    <Icon className="h-10 w-10 group-hover:text-blue-500 transition-colors" />
                    <Sparkles className="absolute -top-2 -right-2 h-6 w-6 text-blue-400 animate-pulse" />
                </div>
            </div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">{title}</h3>
            <p className="mt-2 text-slate-500 font-medium max-w-sm mx-auto leading-relaxed">{description}</p>

            {action && (
                <button
                    onClick={action.onClick}
                    className="mt-10 px-8 py-3 bg-slate-900 text-white font-black rounded-3xl hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10 active:scale-95 flex items-center"
                >
                    <Sparkles className="w-4 h-4 mr-2 text-blue-400" />
                    {action.label}
                </button>
            )}
        </div>
    )
}
