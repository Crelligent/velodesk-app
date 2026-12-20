'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import {
    Activity,
    ArrowUpRight,
    CheckCircle2,
    Clock,
    Compass,
    Plug,
    Radio,
    RefreshCw,
    Search,
    Sparkles,
    TrendingDown,
    TrendingUp,
    Zap,
} from 'lucide-react'

export interface PulseEventItem {
    id: string
    category: 'pmf' | 'gtm' | 'integration'
    title: string
    detail: string
    source: string
    timestamp: string
    tone: 'positive' | 'neutral' | 'attention'
    metric?: string
}

export interface ConnectedSourceStatus {
    provider: string
    label: string
    lastSyncAt: string | null
    category: string
}

export interface SignalHealthItem {
    key: string
    label: string
    score: number | null
}

interface PulseStreamClientProps {
    isDemo: boolean
    events: PulseEventItem[]
    sources: ConnectedSourceStatus[]
    totalAvailableSources: number
    latestPmfScore: number | null
    pmfDelta: number | null
    latestGtmScore: number | null
    signalHealth: SignalHealthItem[]
    lastActivityIso: string | null
}

function formatRelative(iso: string | null): string {
    if (!iso) return 'Awaiting sync'
    const diffMs = Date.now() - new Date(iso).getTime()
    if (diffMs < 60_000) return 'Just now'
    const mins = Math.round(diffMs / 60_000)
    if (mins < 60) return `${mins}m ago`
    const hours = Math.round(mins / 60)
    if (hours < 48) return `${hours}h ago`
    const days = Math.round(hours / 24)
    return `${days}d ago`
}

function formatDateTime(iso: string): string {
    try {
        return new Date(iso).toLocaleString('en-GB', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
        })
    } catch {
        return iso
    }
}

export function PulseStreamClient({
    isDemo,
    events,
    sources,
    totalAvailableSources,
    latestPmfScore,
    pmfDelta,
    latestGtmScore,
    signalHealth,
    lastActivityIso,
}: PulseStreamClientProps) {
    const [filter, setFilter] = useState<'all' | 'pmf' | 'gtm' | 'integration'>('all')
    const [query, setQuery] = useState('')

    const activeSignalCount = useMemo(
        () => signalHealth.filter((s) => s.score !== null).length,
        [signalHealth]
    )

    const filteredEvents = useMemo(() => {
        const q = query.trim().toLowerCase()
        return events.filter((ev) => {
            if (filter !== 'all' && ev.category !== filter) return false
            if (!q) return true
            return (
                ev.title.toLowerCase().includes(q) ||
                ev.detail.toLowerCase().includes(q) ||
                ev.source.toLowerCase().includes(q)
            )
        })
    }, [events, filter, query])

    return (
        <div className="max-w-6xl mx-auto pb-20 space-y-6">
            {/* Clean Executive Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <div className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-widest text-indigo-600 mb-2">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                        </span>
                        Live Telemetry Stream
                        {isDemo && (
                            <span className="ml-1 px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] tracking-normal normal-case">
                                Demo workspace
                            </span>
                        )}
                    </div>
                    <h1 className="text-3xl font-semibold tracking-tight text-white">
                        Signal Pulse
                    </h1>
                    <p className="text-sm text-[#8A8A8A] mt-1 max-w-xl">
                        Real-time feed of PMF score updates, GTM channel signals, and integration sync heartbeats across your stack.
                    </p>
                </div>

                <div className="flex items-center gap-2.5">
                    <Link
                        href="/dashboard/integrations"
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-white/[0.04] border border-white/10 text-white hover:bg-white/[0.08] transition"
                    >
                        <Plug size={14} />
                        Manage Sources
                    </Link>
                    <Link
                        href="/dashboard/gtm"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-500 transition"
                    >
                        GTM Hub
                        <ArrowUpRight size={14} />
                    </Link>
                </div>
            </div>

            {/* 4 Clean KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-[#8A8A8A] mb-2">
                        <span>Connected Feeds</span>
                        <Radio size={14} className="text-emerald-500" />
                    </div>
                    <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-semibold text-white tabular-nums">{sources.length}</span>
                        <span className="text-xs text-[#8A8A8A]">/ {totalAvailableSources} available</span>
                    </div>
                    <div className="text-[11px] text-[#8A8A8A] mt-1">
                        {sources.length > 0 ? 'Automated sync active' : 'No tools connected yet'}
                    </div>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-[#8A8A8A] mb-2">
                        <span>PMF Pulse</span>
                        <Activity size={14} className="text-indigo-500" />
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-semibold text-white tabular-nums">
                            {latestPmfScore !== null ? latestPmfScore : '—'}
                        </span>
                        {pmfDelta !== null && (
                            <span
                                className={`inline-flex items-center gap-0.5 text-xs font-medium ${
                                    pmfDelta >= 0 ? 'text-emerald-500' : 'text-amber-500'
                                }`}
                            >
                                {pmfDelta >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                                {pmfDelta >= 0 ? `+${pmfDelta}` : pmfDelta}
                            </span>
                        )}
                    </div>
                    <div className="text-[11px] text-[#8A8A8A] mt-1">
                        {activeSignalCount} of 7 signals reporting
                    </div>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-[#8A8A8A] mb-2">
                        <span>GTM Readiness</span>
                        <Compass size={14} className="text-sky-500" />
                    </div>
                    <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-semibold text-white tabular-nums">
                            {latestGtmScore !== null ? latestGtmScore : '—'}
                        </span>
                        <span className="text-xs text-[#8A8A8A]">/ 100</span>
                    </div>
                    <div className="text-[11px] text-[#8A8A8A] mt-1">
                        {latestGtmScore !== null ? 'Channel telemetry live' : 'Connect ads or CRM'}
                    </div>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-[#8A8A8A] mb-2">
                        <span>Last Heartbeat</span>
                        <Clock size={14} className="text-violet-500" />
                    </div>
                    <div className="text-2xl font-semibold text-white">
                        {formatRelative(lastActivityIso)}
                    </div>
                    <div className="text-[11px] text-[#8A8A8A] mt-1">
                        {events.length} tracked signal{events.length === 1 ? '' : 's'}
                    </div>
                </div>
            </div>

            {/* Main 2-Column Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left 8 Cols: Live Signal Timeline */}
                <section className="lg:col-span-8 rounded-xl bg-white/[0.03] border border-white/10 overflow-hidden">
                    <div className="p-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-1.5 flex-wrap">
                            {(
                                [
                                    { id: 'all', label: 'All Signals' },
                                    { id: 'pmf', label: 'PMF' },
                                    { id: 'gtm', label: 'GTM' },
                                    { id: 'integration', label: 'Integrations' },
                                ] as const
                            ).map((tab) => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setFilter(tab.id)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                                        filter === tab.id
                                            ? 'bg-indigo-600 text-white'
                                            : 'text-[#8A8A8A] hover:text-white hover:bg-white/[0.05]'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <div className="relative">
                            <Search
                                size={14}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A8A8A]"
                            />
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Filter events..."
                                className="w-full sm:w-52 pl-8 pr-3 py-1.5 rounded-lg text-xs bg-white/[0.04] border border-white/10 text-white placeholder:text-[#8A8A8A] focus:outline-none focus:border-indigo-500"
                            />
                        </div>
                    </div>

                    {filteredEvents.length === 0 ? (
                        <div className="p-10 text-center">
                            <div className="w-11 h-11 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-3">
                                <Zap size={18} className="text-indigo-500" />
                            </div>
                            <h3 className="text-sm font-medium text-white mb-1">
                                {events.length === 0
                                    ? 'No live signals captured yet'
                                    : 'No signals match your filter'}
                            </h3>
                            <p className="text-xs text-[#8A8A8A] max-w-sm mx-auto mb-4">
                                {events.length === 0
                                    ? 'Connect Stripe, Paystack, GA4, Meta Ads, or Shopify to stream live product and revenue telemetry here.'
                                    : 'Try clearing your search query or switching to All Signals.'}
                            </p>
                            {events.length === 0 && (
                                <Link
                                    href="/dashboard/integrations"
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-500 transition"
                                >
                                    <Plug size={14} />
                                    Connect First Source
                                </Link>
                            )}
                        </div>
                    ) : (
                        <ul className="divide-y divide-white/10">
                            {filteredEvents.map((ev) => {
                                const dotColor =
                                    ev.tone === 'positive'
                                        ? 'bg-emerald-500'
                                        : ev.tone === 'attention'
                                        ? 'bg-amber-500'
                                        : 'bg-indigo-500'

                                const badgeStyle =
                                    ev.category === 'pmf'
                                        ? 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20'
                                        : ev.category === 'gtm'
                                        ? 'bg-sky-500/10 text-sky-500 border-sky-500/20'
                                        : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'

                                return (
                                    <li
                                        key={ev.id}
                                        className="p-4 hover:bg-white/[0.02] transition flex items-start gap-3.5"
                                    >
                                        <div className="mt-1.5 shrink-0">
                                            <span className={`block w-2.5 h-2.5 rounded-full ${dotColor}`} />
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <span className="text-sm font-medium text-white truncate">
                                                        {ev.title}
                                                    </span>
                                                    <span
                                                        className={`px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wide border ${badgeStyle}`}
                                                    >
                                                        {ev.category}
                                                    </span>
                                                </div>
                                                <span
                                                    className="text-[11px] text-[#8A8A8A] tabular-nums shrink-0"
                                                    title={formatDateTime(ev.timestamp)}
                                                >
                                                    {formatRelative(ev.timestamp)}
                                                </span>
                                            </div>
                                            <p className="text-xs text-[#8A8A8A] leading-relaxed">
                                                {ev.detail}
                                            </p>
                                            <div className="flex items-center gap-3 mt-2 text-[11px] text-[#8A8A8A]">
                                                <span className="font-medium text-white/75">{ev.source}</span>
                                                {ev.metric && (
                                                    <>
                                                        <span>·</span>
                                                        <span className="font-mono text-indigo-500">{ev.metric}</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                </section>

                {/* Right 4 Cols: Stack Heartbeat + 7-Signal Snapshot */}
                <aside className="lg:col-span-4 space-y-4">
                    {/* Integration Heartbeat Card */}
                    <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8A8A8A]">
                                Integration Heartbeat
                            </h2>
                            <Link
                                href="/dashboard/integrations"
                                className="text-[11px] font-medium text-indigo-500 hover:underline"
                            >
                                + Add
                            </Link>
                        </div>

                        {sources.length === 0 ? (
                            <p className="text-xs text-[#8A8A8A] leading-relaxed">
                                No active integrations yet. Connect your payment, analytics, or CRM stack to begin live streaming.
                            </p>
                        ) : (
                            <ul className="space-y-2.5">
                                {sources.map((src) => (
                                    <li
                                        key={src.provider}
                                        className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-white/[0.03] border border-white/5"
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
                                            <div className="min-w-0">
                                                <div className="text-xs font-medium text-white truncate">
                                                    {src.label}
                                                </div>
                                                <div className="text-[10px] text-[#8A8A8A]">
                                                    {src.category}
                                                </div>
                                            </div>
                                        </div>
                                        <span className="text-[10px] text-[#8A8A8A] tabular-nums shrink-0 inline-flex items-center gap-1">
                                            <RefreshCw size={10} />
                                            {formatRelative(src.lastSyncAt)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    {/* 7-Signal Live Snapshot */}
                    <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8A8A8A]">
                                7-Signal Health
                            </h2>
                            <Link
                                href="/dashboard"
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-500 hover:underline"
                            >
                                <Sparkles size={11} />
                                Heatmap
                            </Link>
                        </div>

                        <div className="space-y-2.5">
                            {signalHealth.map((sig) => {
                                const val = sig.score
                                const barColor =
                                    val === null
                                        ? 'bg-white/10'
                                        : val >= 75
                                        ? 'bg-emerald-500'
                                        : val >= 55
                                        ? 'bg-indigo-500'
                                        : 'bg-amber-500'

                                return (
                                    <div key={sig.key}>
                                        <div className="flex items-center justify-between text-[11px] mb-1">
                                            <span className="text-white/85">{sig.label}</span>
                                            <span className="font-mono text-[#8A8A8A] tabular-nums">
                                                {val !== null ? `${Math.round(val)}/100` : '—'}
                                            </span>
                                        </div>
                                        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all ${barColor}`}
                                                style={{ width: `${val !== null ? Math.min(100, Math.max(4, val)) : 0}%` }}
                                            />
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    )
}
