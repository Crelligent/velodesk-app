'use client'

import { useEffect, useMemo, useState } from 'react'
import { Target, Plus, Trash2, Sparkles, TrendingUp, AlertTriangle, CheckCircle2, FlaskConical } from 'lucide-react'
import { predictCohortDecay } from '@/lib/predictive'
import { createClient } from '@/lib/supabase/client'
import { DEMO_EMAILS } from '@/lib/demo'

interface GtmChannel {
    id: string
    name: string
    monthlySpend: number
    newCustomers: number
    day60Retention: number
}

interface GtmExperiment {
    id: string
    title: string
    channel: string
    status: 'Running' | 'Won' | 'Lost'
    impactNote: string
}

const DEFAULT_CHANNELS: GtmChannel[] = [
    { id: 'c1', name: 'WhatsApp & Founder Referrals', monthlySpend: 50000, newCustomers: 18, day60Retention: 76 },
    { id: 'c2', name: 'Instagram & Content', monthlySpend: 180000, newCustomers: 22, day60Retention: 54 },
    { id: 'c3', name: 'Paid Ads (Broad)', monthlySpend: 350000, newCustomers: 12, day60Retention: 22 },
]

const DEFAULT_EXPERIMENTS: GtmExperiment[] = [
    {
        id: 'e1',
        title: 'Founding 10 direct WhatsApp onboarding',
        channel: 'WhatsApp & Founder Referrals',
        status: 'Running',
        impactNote: 'Testing activation rate within first 48 hours',
    },
]

const STORAGE_CH = 'vd_gtm_channels_v1'
const STORAGE_EX = 'vd_gtm_experiments_v1'

function fmtNaira(n: number) {
    return `₦${Math.round(n).toLocaleString('en-NG')}`
}

export default function GtmIntelligencePage() {
    const [channels, setChannels] = useState<GtmChannel[]>([])
    const [experiments, setExperiments] = useState<GtmExperiment[]>([])
    const [isDemo, setIsDemo] = useState(false)

    const [chName, setChName] = useState('')
    const [chSpend, setChSpend] = useState('')
    const [chCust, setChCust] = useState('')
    const [chRet, setChRet] = useState('')

    const [expTitle, setExpTitle] = useState('')
    const [expChannel, setExpChannel] = useState('')
    const [expNote, setExpNote] = useState('')

    useEffect(() => {
        let active = true
        async function hydrate() {
            let demoUser = false
            try {
                const supabase = createClient()
                const { data } = await supabase.auth.getUser()
                demoUser = DEMO_EMAILS.has((data.user?.email || '').toLowerCase())
                if (active) setIsDemo(demoUser)
            } catch {
                // ignore auth lookup errors
            }

            try {
                const c = localStorage.getItem(STORAGE_CH)
                if (c) {
                    if (active) setChannels(JSON.parse(c))
                } else if (demoUser && active) {
                    setChannels(DEFAULT_CHANNELS)
                }

                const e = localStorage.getItem(STORAGE_EX)
                if (e) {
                    if (active) setExperiments(JSON.parse(e))
                } else if (demoUser && active) {
                    setExperiments(DEFAULT_EXPERIMENTS)
                }
            } catch {
                // ignore storage errors
            }
        }
        hydrate()
        return () => {
            active = false
        }
    }, [])

    const saveChannels = (next: GtmChannel[]) => {
        setChannels(next)
        try {
            localStorage.setItem(STORAGE_CH, JSON.stringify(next))
        } catch {
            // ignore
        }
    }

    const saveExperiments = (next: GtmExperiment[]) => {
        setExperiments(next)
        try {
            localStorage.setItem(STORAGE_EX, JSON.stringify(next))
        } catch {
            // ignore
        }
    }

    const enriched = useMemo(() => {
        return channels.map((c) => {
            const cac = c.newCustomers > 0 ? c.monthlySpend / c.newCustomers : c.monthlySpend
            const retainedCustomers = Math.round((c.newCustomers * c.day60Retention) / 100)
            const retainedCac = retainedCustomers > 0 ? c.monthlySpend / retainedCustomers : cac
            const verdict: 'Scale' | 'Optimize' | 'Pause' =
                c.day60Retention >= 55 ? 'Scale' : c.day60Retention >= 35 ? 'Optimize' : 'Pause'
            return { ...c, cac, retainedCustomers, retainedCac, verdict }
        })
    }, [channels])

    const totals = useMemo(() => {
        const spend = enriched.reduce((s, c) => s + c.monthlySpend, 0)
        const customers = enriched.reduce((s, c) => s + c.newCustomers, 0)
        const retained = enriched.reduce((s, c) => s + c.retainedCustomers, 0)
        const avgRet = customers > 0 ? Math.round((retained / customers) * 100) : 0
        const blendedCac = customers > 0 ? spend / customers : 0
        const best = [...enriched].sort((a, b) => b.day60Retention - a.day60Retention)[0]
        const worst = [...enriched].sort((a, b) => a.day60Retention - b.day60Retention)[0]
        const gtmScore = Math.min(100, Math.max(0, Math.round(avgRet * 0.85 + Math.min(20, enriched.length * 6))))
        return { spend, customers, avgRet, blendedCac, best, worst, gtmScore }
    }, [enriched])

    const addChannel = (e: React.FormEvent) => {
        e.preventDefault()
        if (!chName.trim()) return
        saveChannels([
            ...channels,
            {
                id: `ch-${Date.now()}`,
                name: chName.trim(),
                monthlySpend: Math.max(0, Number(chSpend) || 0),
                newCustomers: Math.max(1, Number(chCust) || 1),
                day60Retention: Math.min(100, Math.max(0, Number(chRet) || 0)),
            },
        ])
        setChName('')
        setChSpend('')
        setChCust('')
        setChRet('')
    }

    const addExperiment = (e: React.FormEvent) => {
        e.preventDefault()
        if (!expTitle.trim()) return
        saveExperiments([
            {
                id: `exp-${Date.now()}`,
                title: expTitle.trim(),
                channel: expChannel.trim() || channels[0]?.name || 'General GTM',
                status: 'Running',
                impactNote: expNote.trim() || 'Tracking impact on activation & Day-60 retention',
            },
            ...experiments,
        ])
        setExpTitle('')
        setExpChannel('')
        setExpNote('')
    }

    const cycleExpStatus = (id: string) => {
        const order: GtmExperiment['status'][] = ['Running', 'Won', 'Lost']
        saveExperiments(
            experiments.map((ex) =>
                ex.id === id ? { ...ex, status: order[(order.indexOf(ex.status) + 1) % order.length] } : ex,
            ),
        )
    }

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-16">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
                <div>
                    <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-zinc-400">
                        Velodesk · Go-to-Market Engine
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-white mt-1">
                        GTM Intelligence &amp; Channel Matrix
                    </h1>
                    <p className="text-sm text-zinc-400 mt-1.5 max-w-2xl">
                        Enter your real acquisition channels below to link CAC directly to Day-60 retention, uncover your
                        highest-leverage scaling channel, and track weekly GTM experiments.
                    </p>
                </div>
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 px-5 py-3 text-right shrink-0">
                    <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">GTM Health Score</p>
                    <p className="text-3xl font-mono font-bold text-white">
                        {totals.gtmScore}
                        <span className="text-sm text-zinc-500 font-normal"> / 100</span>
                    </p>
                </div>
            </div>

            {/* 4 Top KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-5">
                    <p className="text-xs text-zinc-400">Monthly GTM Spend</p>
                    <p className="text-xl font-mono font-semibold text-white mt-1.5">{fmtNaira(totals.spend)}</p>
                </div>
                <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-5">
                    <p className="text-xs text-zinc-400">New Paying Customers</p>
                    <p className="text-xl font-mono font-semibold text-white mt-1.5">{totals.customers}</p>
                </div>
                <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-5">
                    <p className="text-xs text-zinc-400">Blended CAC</p>
                    <p className="text-xl font-mono font-semibold text-white mt-1.5">{fmtNaira(totals.blendedCac)}</p>
                </div>
                <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-5">
                    <p className="text-xs text-zinc-400">Weighted Day-60 Retention</p>
                    <p className="text-xl font-mono font-semibold text-emerald-400 mt-1.5">{totals.avgRet}%</p>
                </div>
            </div>

            {/* AI Monday GTM Playbook (Dynamic from User's Channels) */}
            <div className="rounded-2xl bg-white/[0.04] border border-white/12 p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                    <Sparkles className="w-4 h-4 text-white" />
                    <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
                        Weekly AI GTM Playbook (Auto-Computed)
                    </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed">
                    <div className="rounded-xl bg-[#090C14] border border-white/10 p-4 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                            <TrendingUp className="w-3.5 h-3.5" /> 1. Double Down
                        </div>
                        <p className="text-zinc-300">
                            {totals.best
                                ? `${totals.best.name} leads at ${totals.best.day60Retention}% Day-60 retention (${fmtNaira(totals.best.retainedCac)} per retained buyer). Shift +30% budget here.`
                                : 'Add at least one acquisition channel to surface your best scaling lever.'}
                        </p>
                    </div>
                    <div className="rounded-xl bg-[#090C14] border border-white/10 p-4 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-amber-400 font-semibold">
                            <AlertTriangle className="w-3.5 h-3.5" /> 2. Plug the Leak
                        </div>
                        <p className="text-zinc-300">
                            {totals.worst && totals.worst.day60Retention < 40
                                ? `${totals.worst.name} drops to ${totals.worst.day60Retention}% retention — pause broad targeting and tighten ICP messaging before spending more.`
                                : 'All tracked channels are above the 40% retention threshold — focus on increasing volume.'}
                        </p>
                    </div>
                    <div className="rounded-xl bg-[#090C14] border border-white/10 p-4 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-sky-400 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> 3. Active Experiments
                        </div>
                        <p className="text-zinc-300">
                            You have <strong className="text-white">{experiments.filter((e) => e.status === 'Running').length}</strong>{' '}
                            running GTM experiment(s). Log outcomes weekly so Velodesk links every campaign to your PMF Score.
                        </p>
                    </div>
                </div>
            </div>

            {/* Channel-to-Retention Matrix */}
            <div className="rounded-2xl bg-white/[0.03] border border-white/10 overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Target className="w-4 h-4 text-zinc-300" />
                        <h2 className="text-sm font-semibold text-white">Channel-to-Retention Matrix</h2>
                    </div>
                    <span className="text-xs text-zinc-500">Edit with your real numbers</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead>
                            <tr className="border-b border-white/10 text-zinc-400 uppercase tracking-wider text-[10px]">
                                <th className="py-3 px-6">Channel</th>
                                <th className="py-3 px-4 text-right">Monthly Spend</th>
                                <th className="py-3 px-4 text-right">New Buyers</th>
                                <th className="py-3 px-4 text-right">Raw CAC</th>
                                <th className="py-3 px-4 text-right">Day-60 Ret.</th>
                                <th className="py-3 px-4 text-right">Retained CAC</th>
                                <th className="py-3 px-4">Verdict</th>
                                <th className="py-3 px-4" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.06]">
                            {enriched.map((row) => (
                                <tr key={row.id} className="hover:bg-white/[0.02]">
                                    <td className="py-3.5 px-6 font-medium text-white">{row.name}</td>
                                    <td className="py-3.5 px-4 text-right font-mono text-zinc-300">{fmtNaira(row.monthlySpend)}</td>
                                    <td className="py-3.5 px-4 text-right font-mono text-zinc-300">{row.newCustomers}</td>
                                    <td className="py-3.5 px-4 text-right font-mono text-zinc-300">{fmtNaira(row.cac)}</td>
                                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-white">{row.day60Retention}%</td>
                                    <td className="py-3.5 px-4 text-right font-mono text-zinc-200">{fmtNaira(row.retainedCac)}</td>
                                    <td className="py-3.5 px-4">
                                        <span
                                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                                                row.verdict === 'Scale'
                                                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                                    : row.verdict === 'Optimize'
                                                        ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                                                        : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                            }`}
                                        >
                                            {row.verdict}
                                        </span>
                                    </td>
                                    <td className="py-3.5 px-4 text-right">
                                        <button
                                            type="button"
                                            onClick={() => saveChannels(channels.filter((c) => c.id !== row.id))}
                                            className="text-zinc-500 hover:text-rose-400 transition cursor-pointer"
                                            title="Remove channel"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Add Channel Form */}
                <form onSubmit={addChannel} className="p-4 border-t border-white/10 bg-white/[0.01] grid grid-cols-1 sm:grid-cols-5 gap-3">
                    <input
                        type="text"
                        placeholder="Channel (e.g. LinkedIn Outbound)"
                        value={chName}
                        onChange={(e) => setChName(e.target.value)}
                        className="rounded-lg bg-[#090C14] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/30"
                        required
                    />
                    <input
                        type="number"
                        placeholder="Spend (₦)"
                        value={chSpend}
                        onChange={(e) => setChSpend(e.target.value)}
                        className="rounded-lg bg-[#090C14] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/30"
                    />
                    <input
                        type="number"
                        placeholder="New Buyers"
                        value={chCust}
                        onChange={(e) => setChCust(e.target.value)}
                        className="rounded-lg bg-[#090C14] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/30"
                    />
                    <input
                        type="number"
                        placeholder="Day-60 Ret %"
                        value={chRet}
                        onChange={(e) => setChRet(e.target.value)}
                        className="rounded-lg bg-[#090C14] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/30"
                    />
                    <button
                        type="submit"
                        className="rounded-lg bg-white hover:bg-zinc-200 text-[#0B0B0C] font-semibold text-xs px-4 py-2 inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                        <Plus className="w-3.5 h-3.5" /> Add Channel
                    </button>
                </form>
            </div>

            {/* Cohort Retention Heatmap (Channel x Month 0 -> Month 5) */}
            <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                        <h2 className="text-sm font-semibold text-white">Channel Cohort Retention Heatmap</h2>
                        <p className="text-xs text-zinc-400 mt-0.5">
                            Visualises how each acquisition channel retains buyers from Month 0 through Month 5 (derived from your channel retention curve).
                        </p>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-400">
                        <span>Low</span>
                        <span className="w-4 h-3 rounded bg-amber-500/20 border border-amber-500/30" />
                        <span className="w-4 h-3 rounded bg-sky-500/25 border border-sky-500/30" />
                        <span className="w-4 h-3 rounded bg-emerald-500/35 border border-emerald-500/40" />
                        <span className="w-4 h-3 rounded bg-emerald-600/75 border border-emerald-500/60" />
                        <span>Strong</span>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-xs border-separate border-spacing-1.5">
                        <thead>
                            <tr className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                                <th className="text-left py-1.5 px-2">Channel</th>
                                {['M0', 'M1', 'M2 (D60)', 'M3', 'M4', 'M5', 'M12 Asymptote', 'Half-Life'].map((col) => (
                                    <th key={col} className="text-center py-1.5 px-2">
                                        {col}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {enriched.map((row) => {
                                const d60 = row.day60Retention
                                const decay = predictCohortDecay(d60)
                                const m1 = Math.min(98, Math.round(d60 + (100 - d60) * 0.42))
                                const m3 = Math.max(4, Math.round(d60 * 0.88))
                                const m4 = Math.max(3, Math.round(d60 * 0.8))
                                const m5 = Math.max(2, Math.round(d60 * 0.74))
                                const curve = [100, m1, d60, m3, m4, m5]
                                const cellTone = (pct: number) =>
                                    pct >= 75
                                        ? 'bg-emerald-600/80 text-white border-emerald-500/60'
                                        : pct >= 55
                                            ? 'bg-emerald-500/30 text-emerald-300 border-emerald-500/35'
                                            : pct >= 35
                                                ? 'bg-sky-500/20 text-sky-300 border-sky-500/30'
                                                : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                                return (
                                    <tr key={row.id}>
                                        <td className="py-2 px-2 font-medium text-white whitespace-nowrap">{row.name}</td>
                                        {curve.map((pct, i) => (
                                            <td key={i} className="p-0">
                                                <div
                                                    className={`py-2 px-2 rounded-lg border text-center font-mono font-semibold ${cellTone(pct)}`}
                                                >
                                                    {pct}%
                                                </div>
                                            </td>
                                        ))}
                                        <td className="py-2 px-2 text-center font-mono font-semibold text-white">
                                            {decay.asymptoteM12}%
                                        </td>
                                        <td className="py-2 px-2 text-center font-mono text-zinc-300 whitespace-nowrap">
                                            {decay.halfLifeMonths >= 24 ? '24+ mo' : `${decay.halfLifeMonths} mo`}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* GTM Experiment Tracker */}
            <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <FlaskConical className="w-4 h-4 text-zinc-300" />
                        <h2 className="text-sm font-semibold text-white">GTM Experiment Tracker</h2>
                    </div>
                    <span className="text-xs text-zinc-500">Click status badge to toggle Running → Won → Lost</span>
                </div>

                <div className="space-y-2.5">
                    {experiments.map((ex) => (
                        <div
                            key={ex.id}
                            className="rounded-xl bg-[#090C14] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                            <div>
                                <p className="text-sm font-medium text-white">{ex.title}</p>
                                <p className="text-xs text-zinc-400 mt-0.5">
                                    {ex.channel} · {ex.impactNote}
                                </p>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => cycleExpStatus(ex.id)}
                                    className={`px-3 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                                        ex.status === 'Won'
                                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                            : ex.status === 'Lost'
                                                ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                                                : 'bg-white/10 text-white border-white/20'
                                    }`}
                                >
                                    {ex.status}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => saveExperiments(experiments.filter((item) => item.id !== ex.id))}
                                    className="text-zinc-500 hover:text-rose-400 cursor-pointer"
                                    title="Delete experiment"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                <form onSubmit={addExperiment} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
                    <input
                        type="text"
                        placeholder="Experiment (e.g. Referral 20% off)"
                        value={expTitle}
                        onChange={(e) => setExpTitle(e.target.value)}
                        className="rounded-lg bg-[#090C14] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/30"
                        required
                    />
                    <input
                        type="text"
                        placeholder="Channel"
                        value={expChannel}
                        onChange={(e) => setExpChannel(e.target.value)}
                        className="rounded-lg bg-[#090C14] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/30"
                    />
                    <input
                        type="text"
                        placeholder="Hypothesis / expected impact"
                        value={expNote}
                        onChange={(e) => setExpNote(e.target.value)}
                        className="rounded-lg bg-[#090C14] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/30"
                    />
                    <button
                        type="submit"
                        className="rounded-lg bg-white hover:bg-zinc-200 text-[#0B0B0C] font-semibold text-xs px-4 py-2 inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                        <Plus className="w-3.5 h-3.5" /> Log Experiment
                    </button>
                </form>
            </div>
        </div>
    )
}
