'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
    Check,
    Copy,
    Download,
    Eye,
    EyeOff,
    FileText,
    Layout,
    Mail,
    Plug,
    ShieldCheck,
    LayoutTemplate,
    Square,
    Target,
} from 'lucide-react'

interface StudioProps {
    hasData: boolean
    isDemo?: boolean
    workspaceName?: string
    score?: number
    delta?: number | null
    stage?: string
    forecast90d?: number
    retentionPct?: number | null
    revenueGrowth?: number | null
    npsScore?: number | null
    gtmScore?: number | null
    mrrLabel?: string | null
    topLever?: string
    topStrength?: string
    verifiedLive?: boolean
    connectedCount?: number
    insights?: string[]
}

interface StoredChannel {
    id: string
    name: string
    monthlySpend: number
    newCustomers: number
    day60Retention: number
}

type TemplateId = 'board-slide' | 'social-card' | 'investor-memo' | 'gtm-teardown'
type CanvasTheme = 'porcelain' | 'obsidian' | 'indigo'

const DEMO_CHANNELS: StoredChannel[] = [
    { id: 'c1', name: 'WhatsApp & Founder Referrals', monthlySpend: 50000, newCustomers: 18, day60Retention: 76 },
    { id: 'c2', name: 'Instagram & Content', monthlySpend: 180000, newCustomers: 22, day60Retention: 54 },
    { id: 'c3', name: 'Paid Ads (Broad)', monthlySpend: 350000, newCustomers: 12, day60Retention: 22 },
]

export function VelodeskStudioClient(props: StudioProps) {
    const [template, setTemplate] = useState<TemplateId>('board-slide')
    const [theme, setTheme] = useState<CanvasTheme>('porcelain')
    const [hideRevenue, setHideRevenue] = useState(false)
    const [headline, setHeadline] = useState('')
    const [copied, setCopied] = useState(false)
    const [channels, setChannels] = useState<StoredChannel[]>([])

    const workspaceName = props.workspaceName ?? 'My Workspace'
    const score = props.score ?? 0
    const delta = props.delta ?? null
    const stage = props.stage ?? 'Searching'
    const forecast90d = props.forecast90d ?? score
    const retentionPct = props.retentionPct ?? null
    const revenueGrowth = props.revenueGrowth ?? null
    const npsScore = props.npsScore ?? null
    const gtmScore = props.gtmScore ?? null
    const mrrLabel = props.mrrLabel ?? null
    const topLever = props.topLever ?? 'Retention'
    const topStrength = props.topStrength ?? 'Retention'
    const verifiedLive = props.verifiedLive ?? false

    const monthLabel = useMemo(
        () => new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
        []
    )

    useEffect(() => {
        if (!headline) {
            setHeadline(`${workspaceName} — ${monthLabel} Growth Pulse`)
        }
    }, [workspaceName, monthLabel, headline])

    useEffect(() => {
        try {
            const raw = localStorage.getItem('vd_gtm_channels_v1')
            if (raw) {
                const parsed = JSON.parse(raw)
                if (Array.isArray(parsed) && parsed.length > 0) {
                    setChannels(parsed)
                    return
                }
            }
            if (props.isDemo) setChannels(DEMO_CHANNELS)
        } catch {
            if (props.isDemo) setChannels(DEMO_CHANNELS)
        }
    }, [props.isDemo])

    if (!props.hasData) {
        return (
            <div className="max-w-3xl mx-auto py-16">
                <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-10 text-center space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto">
                        <LayoutTemplate size={22} className="text-indigo-500" />
                    </div>
                    <h1 className="text-2xl font-semibold text-white">Velodesk Studio</h1>
                    <p className="text-sm text-[#8A8A8A] max-w-md mx-auto leading-relaxed">
                        Turn your live PMF &amp; GTM telemetry into board slides, Instagram/LinkedIn milestone cards, and monthly stakeholder updates in 1 click. Complete your 60-second diagnosis or connect a source to unlock the Studio.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <Link
                            href="/dashboard"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition"
                        >
                            <LayoutTemplate size={14} />
                            Run 60-Second Diagnosis
                        </Link>
                        <Link
                            href="/dashboard/integrations"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-medium bg-white/[0.05] border border-white/10 text-white hover:bg-white/[0.1] transition"
                        >
                            <Plug size={14} />
                            Connect Live Sources
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    const memoText = [
        `Subject: ${workspaceName} — ${monthLabel} Executive Update (PMF ${score}/100)`,
        '',
        `Hi team & stakeholders,`,
        '',
        `Here is our live ${monthLabel} traction update from Velodesk:`,
        '',
        `1. HEADLINE METRICS`,
        `• PMF Score: ${score}/100 (${stage})${delta !== null ? ` [${delta >= 0 ? '+' : ''}${delta} pts vs last run]` : ''}`,
        `• 90-Day Forecast: ${forecast90d}/100`,
        ...(!hideRevenue && mrrLabel ? [`• Monthly Recurring Revenue (MRR): ${mrrLabel}`] : []),
        ...(retentionPct !== null ? [`• Cohort Retention: ${retentionPct}%`] : []),
        ...(gtmScore !== null ? [`• GTM Readiness Score: ${gtmScore}/100`] : []),
        '',
        `2. WHAT'S WORKING`,
        `• Strongest signal this period: ${topStrength}.`,
        ...(props.insights?.[0] ? [`• ${props.insights[0]}`] : []),
        '',
        `3. #1 PRIORITY THIS MONTH`,
        `• Focusing execution on ${topLever} — our highest-elasticity lever for compounding PMF over the next 90 days.`,
        '',
        `4. VERIFICATION`,
        `• Status: ${verifiedLive ? 'Verified Live Telemetry via Velodesk' : 'Baseline Snapshot via Velodesk'}`,
        `• Tracked at velodesk.crelligent.com`,
    ].join('\n')

    const socialCaption = [
        `${headline || `${workspaceName} — ${monthLabel} Update`}`,
        '',
        `PMF Score: ${score}/100 (${stage})`,
        `90-Day Trajectory: ${forecast90d}/100`,
        ...(retentionPct !== null ? [`Cohort Retention: ${retentionPct}%`] : []),
        `Top Signal: ${topStrength}`,
        '',
        `Tracked with Velodesk (velodesk.crelligent.com)`,
    ].join('\n')

    function copyText(text: string) {
        navigator.clipboard?.writeText(text).then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 2200)
        })
    }

    function paletteFor(t: CanvasTheme) {
        if (t === 'obsidian') {
            return {
                bg: '#090D1A',
                card: '#11182C',
                border: '#1E293B',
                ink: '#FFFFFF',
                muted: '#94A3B8',
                accent: '#818CF8',
                badge: '#10B981',
            }
        }
        if (t === 'indigo') {
            return {
                bg: '#312E81',
                card: '#3730A3',
                border: '#4F46E5',
                ink: '#FFFFFF',
                muted: '#C7D2FE',
                accent: '#38BDF8',
                badge: '#34D399',
            }
        }
        return {
            bg: '#F7F8FA',
            card: '#FFFFFF',
            border: '#E2E8F0',
            ink: '#0F172A',
            muted: '#64748B',
            accent: '#4F46E5',
            badge: '#059669',
        }
    }

    function downloadVisualPng() {
        const isPortrait = template === 'social-card'
        const W = isPortrait ? 1080 : 1600
        const H = isPortrait ? 1350 : 900
        const pal = paletteFor(theme)

        const canvas = document.createElement('canvas')
        canvas.width = W
        canvas.height = H
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        // Background
        ctx.fillStyle = pal.bg
        ctx.fillRect(0, 0, W, H)

        // Top spectral stripe
        const bar = ctx.createLinearGradient(0, 0, W, 0)
        bar.addColorStop(0, '#4F46E5')
        bar.addColorStop(0.5, '#0EA5E9')
        bar.addColorStop(1, '#10B981')
        ctx.fillStyle = bar
        ctx.fillRect(0, 0, W, 12)

        const pad = isPortrait ? 76 : 96

        // Brand tag
        ctx.fillStyle = pal.accent
        ctx.font = '700 22px system-ui, -apple-system, sans-serif'
        ctx.fillText(
            template === 'gtm-teardown'
                ? 'VELODESK STUDIO  ·  GTM CHANNEL TEARDOWN'
                : 'VELODESK STUDIO  ·  VERIFIED TRACTION',
            pad,
            pad + 18
        )

        // Verification status top right
        ctx.fillStyle = verifiedLive ? pal.badge : '#D97706'
        ctx.font = '600 20px system-ui, -apple-system, sans-serif'
        ctx.textAlign = 'right'
        ctx.fillText(
            verifiedLive ? '● VERIFIED LIVE' : '● BASELINE SNAPSHOT',
            W - pad,
            pad + 18
        )
        ctx.textAlign = 'left'

        // Headline
        ctx.fillStyle = pal.ink
        ctx.font = `700 ${isPortrait ? 52 : 56}px system-ui, -apple-system, sans-serif`
        ctx.fillText((headline || workspaceName).slice(0, isPortrait ? 28 : 42), pad, pad + 98)

        ctx.fillStyle = pal.muted
        ctx.font = '500 24px system-ui, -apple-system, sans-serif'
        ctx.fillText(`${workspaceName}  ·  ${monthLabel}`, pad, pad + 144)

        if (template === 'gtm-teardown') {
            const list = channels.slice(0, 4)
            let y = pad + 210
            if (list.length === 0) {
                ctx.fillStyle = pal.card
                ctx.fillRect(pad, y, W - pad * 2, 220)
                ctx.strokeStyle = pal.border
                ctx.lineWidth = 2
                ctx.strokeRect(pad, y, W - pad * 2, 220)
                ctx.fillStyle = pal.ink
                ctx.font = '600 30px system-ui, -apple-system, sans-serif'
                ctx.fillText('Add channels in GTM Hub to render your channel teardown', pad + 40, y + 120)
            } else {
                list.forEach((ch) => {
                    ctx.fillStyle = pal.card
                    ctx.fillRect(pad, y, W - pad * 2, 118)
                    ctx.strokeStyle = pal.border
                    ctx.lineWidth = 2
                    ctx.strokeRect(pad, y, W - pad * 2, 118)

                    ctx.fillStyle = pal.ink
                    ctx.font = '700 28px system-ui, -apple-system, sans-serif'
                    ctx.fillText(ch.name.slice(0, 34), pad + 32, y + 52)

                    const cac = ch.newCustomers > 0 ? Math.round(ch.monthlySpend / ch.newCustomers) : ch.monthlySpend
                    ctx.fillStyle = pal.muted
                    ctx.font = '500 22px monospace'
                    ctx.fillText(
                        hideRevenue
                            ? `New buyers: ${ch.newCustomers}   ·   Day-60 Retention: ${ch.day60Retention}%`
                            : `Spend: ₦${ch.monthlySpend.toLocaleString()}   ·   CAC: ₦${cac.toLocaleString()}   ·   Day-60 Ret: ${ch.day60Retention}%`,
                        pad + 32,
                        y + 92
                    )

                    const verdict = ch.day60Retention >= 55 ? 'SCALE' : ch.day60Retention >= 35 ? 'OPTIMIZE' : 'PAUSE'
                    ctx.fillStyle = ch.day60Retention >= 55 ? '#10B981' : ch.day60Retention >= 35 ? '#F59E0B' : '#F43F5E'
                    ctx.font = '700 24px system-ui, -apple-system, sans-serif'
                    ctx.textAlign = 'right'
                    ctx.fillText(verdict, W - pad - 32, y + 68)
                    ctx.textAlign = 'left'
                    y += 140
                })
            }
        } else {
            // Main Hero Metric Card
            const cardY = pad + 195
            const cardW = W - pad * 2
            const cardH = isPortrait ? 430 : 310
            ctx.fillStyle = pal.card
            ctx.fillRect(pad, cardY, cardW, cardH)
            ctx.strokeStyle = pal.border
            ctx.lineWidth = 2
            ctx.strokeRect(pad, cardY, cardW, cardH)

            ctx.fillStyle = pal.muted
            ctx.font = '600 20px system-ui, -apple-system, sans-serif'
            ctx.fillText('COMPOSITE PMF SCORE', pad + 44, cardY + 58)

            ctx.fillStyle = pal.accent
            ctx.font = `700 ${isPortrait ? 168 : 148}px system-ui, -apple-system, sans-serif`
            ctx.fillText(`${score}`, pad + 44, cardY + (isPortrait ? 235 : 206))

            ctx.fillStyle = pal.muted
            ctx.font = '600 38px system-ui, -apple-system, sans-serif'
            ctx.fillText('/ 100', pad + (isPortrait ? 280 : 250), cardY + (isPortrait ? 225 : 196))

            ctx.fillStyle = pal.ink
            ctx.font = '600 32px system-ui, -apple-system, sans-serif'
            ctx.fillText(`Stage: ${stage}`, pad + 44, cardY + (isPortrait ? 310 : 268))

            ctx.fillStyle = pal.badge
            ctx.font = '600 26px system-ui, -apple-system, sans-serif'
            ctx.fillText(
                `90-Day Forecast: ${forecast90d}/100`,
                isPortrait ? pad + 44 : pad + 560,
                isPortrait ? cardY + 365 : cardY + 135
            )

            ctx.fillStyle = pal.ink
            ctx.font = '500 24px system-ui, -apple-system, sans-serif'
            ctx.fillText(
                `Strongest Signal: ${topStrength}`,
                isPortrait ? pad + 44 : pad + 560,
                isPortrait ? cardY + 405 : cardY + 190
            )
            ctx.fillText(
                `Next Focus Lever: ${topLever}`,
                isPortrait ? pad + 44 : pad + 560,
                isPortrait ? cardY + 405 : cardY + 236
            )

            // Bottom 3 KPI tiles
            const tiles = [
                {
                    label: hideRevenue || !mrrLabel ? 'REVENUE MOMENTUM' : 'LIVE MRR',
                    val: hideRevenue || !mrrLabel ? `${revenueGrowth ?? '—'}/100` : mrrLabel,
                },
                {
                    label: 'COHORT RETENTION',
                    val: retentionPct !== null ? `${retentionPct}%` : '—',
                },
                {
                    label: gtmScore !== null ? 'GTM READINESS' : 'CUSTOMER LOVE (NPS)',
                    val: gtmScore !== null ? `${gtmScore}/100` : npsScore !== null ? `${npsScore}/100` : '—',
                },
            ]

            const tileY = cardY + cardH + 34
            const gap = 24
            const tileW = (cardW - gap * 2) / 3
            const tileH = isPortrait ? 190 : 165

            tiles.forEach((t, i) => {
                const tx = pad + i * (tileW + gap)
                ctx.fillStyle = pal.card
                ctx.fillRect(tx, tileY, tileW, tileH)
                ctx.strokeStyle = pal.border
                ctx.strokeRect(tx, tileY, tileW, tileH)

                ctx.fillStyle = pal.muted
                ctx.font = '600 16px system-ui, -apple-system, sans-serif'
                ctx.fillText(t.label, tx + 26, tileY + 48)

                ctx.fillStyle = pal.ink
                ctx.font = `700 ${isPortrait ? 40 : 44}px system-ui, -apple-system, sans-serif`
                ctx.fillText(t.val, tx + 26, tileY + 116)
            })
        }

        // Footer watermark
        ctx.fillStyle = pal.muted
        ctx.font = '600 20px system-ui, -apple-system, sans-serif'
        ctx.fillText('Verified by Velodesk  ·  velodesk.crelligent.com', pad, H - 48)

        const link = document.createElement('a')
        link.download = `velodesk-studio-${template}-${workspaceName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`
        link.href = canvas.toDataURL('image/png')
        link.click()
    }

    const previewClasses =
        theme === 'obsidian'
            ? 'vd-preserve-dark bg-[#090D1A] text-white border-[#1E293B]'
            : theme === 'indigo'
            ? 'vd-preserve-dark bg-[#312E81] text-white border-indigo-400/30'
            : 'bg-[#F7F8FA] text-[#0F172A] border-slate-200'

    const innerCardClasses =
        theme === 'obsidian'
            ? 'bg-[#11182C] border-[#1E293B]'
            : theme === 'indigo'
            ? 'bg-[#3730A3] border-indigo-400/30'
            : 'bg-white border-slate-200'

    return (
        <div className="max-w-6xl mx-auto pb-20 space-y-6">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-indigo-500 mb-1.5">
                        <LayoutTemplate size={13} />
                        Velodesk Studio
                    </div>
                    <h1 className="text-3xl font-semibold tracking-tight text-white">
                        Turn Live Data Into Executive Assets
                    </h1>
                    <p className="text-xs md:text-sm text-[#8A8A8A] mt-1 max-w-2xl">
                        Export board slides, LinkedIn/Instagram milestone cards, GTM channel teardowns, and monthly stakeholder memos in one click — auto-filled from your real Velodesk telemetry.
                    </p>
                </div>
            </header>

            {/* 4 Template Selector Tabs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {(
                    [
                        { id: 'board-slide', label: 'Board Slide', sub: '16:9 PNG · Pitch / Notion', Icon: Layout },
                        { id: 'social-card', label: 'Social Milestone', sub: '4:5 PNG · IG / LinkedIn', Icon: Square },
                        { id: 'investor-memo', label: 'Monthly Update', sub: 'Email & Stakeholder Memo', Icon: FileText },
                        { id: 'gtm-teardown', label: 'GTM Teardown', sub: '16:9 PNG · Channel ROI', Icon: Target },
                    ] as const
                ).map(({ id, label, sub, Icon }) => {
                    const active = template === id
                    return (
                        <button
                            key={id}
                            type="button"
                            onClick={() => setTemplate(id)}
                            className={`text-left p-4 rounded-2xl border transition flex items-start gap-3 ${
                                active
                                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                                    : 'bg-white/[0.03] border-white/10 text-white hover:border-indigo-500/40'
                            }`}
                        >
                            <Icon size={16} className={active ? 'text-white mt-0.5 shrink-0' : 'text-indigo-500 mt-0.5 shrink-0'} />
                            <div className="min-w-0">
                                <div className="text-xs font-semibold truncate">{label}</div>
                                <div className={`text-[11px] mt-0.5 truncate ${active ? 'text-indigo-100' : 'text-[#8A8A8A]'}`}>
                                    {sub}
                                </div>
                            </div>
                        </button>
                    )
                })}
            </div>

            {/* 2-Column Studio Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left 4 Cols: Controls */}
                <aside className="lg:col-span-4 rounded-2xl bg-white/[0.03] border border-white/10 p-5 space-y-5">
                    <div>
                        <label className="block text-xs font-semibold text-white mb-1.5">
                            Custom Headline
                        </label>
                        <input
                            type="text"
                            value={headline}
                            onChange={(e) => setHeadline(e.target.value)}
                            placeholder={`${workspaceName} — ${monthLabel} Update`}
                            className="w-full px-3 py-2 rounded-xl text-xs bg-white/[0.04] border border-white/10 text-white focus:outline-none focus:border-indigo-500"
                        />
                    </div>

                    {template !== 'investor-memo' && (
                        <div>
                            <div className="text-xs font-semibold text-white mb-2">Canvas Theme</div>
                            <div className="grid grid-cols-3 gap-2">
                                {(
                                    [
                                        { id: 'porcelain', label: 'Porcelain' },
                                        { id: 'obsidian', label: 'Obsidian' },
                                        { id: 'indigo', label: 'Indigo' },
                                    ] as const
                                ).map((t) => (
                                    <button
                                        key={t.id}
                                        type="button"
                                        onClick={() => setTheme(t.id)}
                                        className={`px-2.5 py-2 rounded-xl text-xs font-medium border transition ${
                                            theme === t.id
                                                ? 'bg-indigo-600 text-white border-indigo-500'
                                                : 'bg-white/[0.03] border-white/10 text-[#8A8A8A] hover:text-white'
                                        }`}
                                    >
                                        {t.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Privacy Toggle */}
                    <button
                        type="button"
                        onClick={() => setHideRevenue((v) => !v)}
                        className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/10 text-left hover:border-indigo-500/40 transition"
                    >
                        <div className="flex items-center gap-2.5">
                            {hideRevenue ? (
                                <EyeOff size={15} className="text-amber-500 shrink-0" />
                            ) : (
                                <Eye size={15} className="text-indigo-500 shrink-0" />
                            )}
                            <div>
                                <div className="text-xs font-medium text-white">Privacy Mode</div>
                                <div className="text-[10px] text-[#8A8A8A]">
                                    {hideRevenue ? 'Exact ₦/$ revenue hidden' : 'Showing exact revenue where synced'}
                                </div>
                            </div>
                        </div>
                        <span className="text-[10px] font-semibold uppercase text-indigo-500">
                            {hideRevenue ? 'ON' : 'OFF'}
                        </span>
                    </button>

                    {/* Export Actions */}
                    <div className="pt-2 border-t border-white/10 space-y-2.5">
                        {template === 'investor-memo' ? (
                            <>
                                <button
                                    type="button"
                                    onClick={() => copyText(memoText)}
                                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition"
                                >
                                    {copied ? <Check size={14} /> : <Copy size={14} />}
                                    {copied ? 'Update Copied!' : 'Copy Stakeholder Update'}
                                </button>
                                <a
                                    href={`mailto:?subject=${encodeURIComponent(`${workspaceName} — ${monthLabel} Executive Update`)}&body=${encodeURIComponent(memoText)}`}
                                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium bg-white/[0.05] border border-white/10 text-white hover:bg-white/[0.1] transition"
                                >
                                    <Mail size={14} />
                                    Open in Email Client
                                </a>
                            </>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    onClick={downloadVisualPng}
                                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition"
                                >
                                    <Download size={14} />
                                    Download High-Res PNG
                                </button>
                                <button
                                    type="button"
                                    onClick={() => copyText(socialCaption)}
                                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium bg-white/[0.05] border border-white/10 text-white hover:bg-white/[0.1] transition"
                                >
                                    {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                                    {copied ? 'Caption Copied!' : 'Copy Post Caption'}
                                </button>
                            </>
                        )}
                    </div>
                </aside>

                {/* Right 8 Cols: Live Preview Stage */}
                <section className="lg:col-span-8">
                    {template === 'investor-memo' ? (
                        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 space-y-4">
                            <div className="flex items-center justify-between border-b border-white/10 pb-3">
                                <span className="text-xs font-semibold uppercase tracking-widest text-indigo-500">
                                    Auto-Drafted Monthly Stakeholder Update
                                </span>
                                <span className="text-[11px] text-[#8A8A8A]">Ready to send</span>
                            </div>
                            <pre className="whitespace-pre-wrap font-sans text-xs md:text-sm text-white/90 leading-relaxed">
                                {memoText}
                            </pre>
                        </div>
                    ) : (
                        <div
                            className={`rounded-2xl border overflow-hidden shadow-lg ${previewClasses} ${
                                template === 'social-card' ? 'max-w-md mx-auto' : 'w-full'
                            }`}
                        >
                            <div className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-sky-500 to-emerald-500" />
                            <div className="p-6 md:p-8 space-y-6">
                                <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-widest">
                                    <span className="text-indigo-500">Velodesk Studio</span>
                                    <span className={`inline-flex items-center gap-1 ${verifiedLive ? 'text-emerald-500' : 'text-amber-500'}`}>
                                        <ShieldCheck size={12} />
                                        {verifiedLive ? 'Verified Live' : 'Baseline'}
                                    </span>
                                </div>

                                <div>
                                    <h2 className="text-xl md:text-2xl font-bold tracking-tight">
                                        {headline || workspaceName}
                                    </h2>
                                    <p className="text-xs opacity-70 mt-1">
                                        {workspaceName} · {monthLabel}
                                    </p>
                                </div>

                                {template === 'gtm-teardown' ? (
                                    <div className="space-y-2.5">
                                        {channels.length === 0 ? (
                                            <div className={`p-5 rounded-xl border text-xs opacity-80 ${innerCardClasses}`}>
                                                Add channels in GTM Hub to populate your Channel-to-Retention teardown visual.
                                            </div>
                                        ) : (
                                            channels.slice(0, 4).map((ch) => {
                                                const cac = ch.newCustomers > 0 ? Math.round(ch.monthlySpend / ch.newCustomers) : ch.monthlySpend
                                                const verdict = ch.day60Retention >= 55 ? 'SCALE' : ch.day60Retention >= 35 ? 'OPTIMIZE' : 'PAUSE'
                                                const vColor = ch.day60Retention >= 55 ? 'text-emerald-500' : ch.day60Retention >= 35 ? 'text-amber-500' : 'text-rose-500'
                                                return (
                                                    <div key={ch.id} className={`p-4 rounded-xl border flex items-center justify-between gap-3 ${innerCardClasses}`}>
                                                        <div>
                                                            <div className="text-sm font-semibold">{ch.name}</div>
                                                            <div className="text-[11px] opacity-70 font-mono mt-0.5">
                                                                {hideRevenue
                                                                    ? `${ch.newCustomers} buyers · Day-60 Ret: ${ch.day60Retention}%`
                                                                    : `CAC ₦${cac.toLocaleString()} · Day-60 Ret: ${ch.day60Retention}%`}
                                                            </div>
                                                        </div>
                                                        <span className={`text-xs font-bold ${vColor}`}>{verdict}</span>
                                                    </div>
                                                )
                                            })
                                        )}
                                    </div>
                                ) : (
                                    <>
                                        <div className={`p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${innerCardClasses}`}>
                                            <div>
                                                <div className="text-[10px] font-semibold uppercase tracking-widest opacity-65">
                                                    Composite PMF Score
                                                </div>
                                                <div className="flex items-baseline gap-2 mt-1">
                                                    <span className="text-5xl font-bold tabular-nums text-indigo-500">
                                                        {score}
                                                    </span>
                                                    <span className="text-sm opacity-65">/ 100 · {stage}</span>
                                                </div>
                                            </div>
                                            <div className="space-y-1 text-xs">
                                                <div className="font-semibold text-emerald-500">
                                                    90-Day Forecast: {forecast90d}/100
                                                </div>
                                                <div className="opacity-80">Top Signal: {topStrength}</div>
                                                <div className="opacity-80">Next Lever: {topLever}</div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-3 gap-3">
                                            <div className={`p-3.5 rounded-xl border ${innerCardClasses}`}>
                                                <div className="text-[10px] uppercase opacity-65">
                                                    {hideRevenue || !mrrLabel ? 'Growth' : 'Live MRR'}
                                                </div>
                                                <div className="text-lg font-bold tabular-nums mt-1">
                                                    {hideRevenue || !mrrLabel ? `${revenueGrowth ?? '—'}/100` : mrrLabel}
                                                </div>
                                            </div>
                                            <div className={`p-3.5 rounded-xl border ${innerCardClasses}`}>
                                                <div className="text-[10px] uppercase opacity-65">Retention</div>
                                                <div className="text-lg font-bold tabular-nums mt-1">
                                                    {retentionPct !== null ? `${retentionPct}%` : '—'}
                                                </div>
                                            </div>
                                            <div className={`p-3.5 rounded-xl border ${innerCardClasses}`}>
                                                <div className="text-[10px] uppercase opacity-65">
                                                    {gtmScore !== null ? 'GTM Score' : 'NPS'}
                                                </div>
                                                <div className="text-lg font-bold tabular-nums mt-1">
                                                    {gtmScore !== null ? `${gtmScore}/100` : npsScore !== null ? `${npsScore}/100` : '—'}
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}

                                <div className="pt-3 border-t border-current/10 text-[10px] font-medium opacity-60 flex items-center justify-between">
                                    <span>Verified by Velodesk</span>
                                    <span>velodesk.crelligent.com</span>
                                </div>
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </div>
    )
}
