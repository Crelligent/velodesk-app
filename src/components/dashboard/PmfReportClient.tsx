'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
    ArrowRight,
    Check,
    CheckCircle2,
    Copy,
    Download,
    FileText,
    Lock,
    Plug,
    Printer,
    ShieldCheck,
    Sparkles,
    TrendingUp,
} from 'lucide-react'

export interface ReportDimension {
    key: string
    label: string
    weightPct: number
    score: number | null
    source: string
}

export interface ReportSource {
    id: string
    name: string
    category: string
    lastSyncAt: string | null
}

interface PmfReportClientProps {
    hasData: boolean
    workspaceName?: string
    score?: number
    stage?: string
    calculatedAt?: string
    serialNumber?: string
    cryptoHash?: string
    verifiedLive?: boolean
    isDemo?: boolean
    dimensions?: ReportDimension[]
    sources?: ReportSource[]
    insights?: string[]
    gtmScore?: number | null
    forecast?: {
        projected30d: number
        projected60d: number
        projected90d: number
        rSquared: number | null
        direction: 'accelerating' | 'steady' | 'drifting'
    }
}

function formatDate(iso: string | null | undefined): string {
    if (!iso) return '—'
    try {
        return new Date(iso).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        })
    } catch {
        return iso
    }
}

export function PmfReportClient(props: PmfReportClientProps) {
    const [copied, setCopied] = useState(false)

    if (!props.hasData) {
        return (
            <div className="max-w-3xl mx-auto py-16">
                <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-10 text-center space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto">
                        <FileText size={22} className="text-indigo-500" />
                    </div>
                    <h1 className="text-2xl font-semibold text-white">
                        No PMF Certificate Generated Yet
                    </h1>
                    <p className="text-sm text-[#8A8A8A] max-w-md mx-auto leading-relaxed">
                        Your investor-grade PMF Certificate and Due Diligence Appendix are generated automatically from your real telemetry or 60-second baseline diagnosis.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <Link
                            href="/dashboard"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition"
                        >
                            <Sparkles size={14} />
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

    const {
        workspaceName = 'Workspace',
        score = 0,
        stage = 'Searching',
        calculatedAt = new Date().toISOString(),
        serialNumber = 'VD-000',
        cryptoHash = '',
        verifiedLive = false,
        isDemo = false,
        dimensions = [],
        sources = [],
        insights = [],
        gtmScore = null,
        forecast,
    } = props

    const activeDimensions = dimensions.filter((d) => d.score !== null)

    function handleCopyVerification() {
        const text = [
            `Velodesk PMF Certificate — ${workspaceName}`,
            `Score: ${score}/100 (${stage})`,
            `Verification: ${verifiedLive ? 'Verified Live Telemetry' : 'Baseline Self-Reported Snapshot'}`,
            `Serial: ${serialNumber}`,
            `Issued: ${formatDate(calculatedAt)}`,
            `SHA-256: ${cryptoHash}`,
        ].join('\n')

        navigator.clipboard?.writeText(text).then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 2400)
        })
    }

    function handlePrintPdf() {
        window.print()
    }

    function handleDownloadPng() {
        const canvas = document.createElement('canvas')
        canvas.width = 1400
        canvas.height = 900
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        // Crisp institutional ivory/white certificate background
        ctx.fillStyle = '#FFFFFF'
        ctx.fillRect(0, 0, 1400, 900)

        // Subtle outer & inner hairline borders
        ctx.strokeStyle = '#E2E8F0'
        ctx.lineWidth = 2
        ctx.strokeRect(36, 36, 1328, 828)

        ctx.strokeStyle = '#4F46E5'
        ctx.lineWidth = 1
        ctx.strokeRect(52, 52, 1296, 796)

        // Top accent bar
        const accent = ctx.createLinearGradient(52, 52, 1348, 52)
        accent.addColorStop(0, '#4F46E5')
        accent.addColorStop(0.5, '#0EA5E9')
        accent.addColorStop(1, '#10B981')
        ctx.fillStyle = accent
        ctx.fillRect(52, 52, 1296, 6)

        // Header brand
        ctx.fillStyle = '#4F46E5'
        ctx.font = '700 18px system-ui, -apple-system, sans-serif'
        ctx.fillText('VELODESK  ·  PRODUCT-MARKET FIT CERTIFICATE', 96, 126)

        // Serial & Date right
        ctx.fillStyle = '#64748B'
        ctx.font = '500 15px monospace'
        ctx.textAlign = 'right'
        ctx.fillText(`SERIAL: ${serialNumber}`, 1304, 118)
        ctx.fillText(`ISSUED: ${formatDate(calculatedAt).toUpperCase()}`, 1304, 144)
        ctx.textAlign = 'left'

        // Workspace Name
        ctx.fillStyle = '#0F172A'
        ctx.font = '700 54px system-ui, -apple-system, sans-serif'
        ctx.fillText(workspaceName.slice(0, 30), 96, 232)

        // Verification pill text
        ctx.fillStyle = verifiedLive ? '#059669' : '#D97706'
        ctx.font = '600 17px system-ui, -apple-system, sans-serif'
        ctx.fillText(
            verifiedLive ? '● VERIFIED LIVE TELEMETRY' : '● BASELINE SNAPSHOT (SELF-REPORTED)',
            96,
            274
        )

        // Giant Score Box
        ctx.fillStyle = '#F8FAFC'
        ctx.fillRect(96, 320, 420, 290)
        ctx.strokeStyle = '#E2E8F0'
        ctx.strokeRect(96, 320, 420, 290)

        ctx.fillStyle = '#4F46E5'
        ctx.font = '700 124px system-ui, -apple-system, sans-serif'
        ctx.fillText(`${score}`, 136, 468)

        ctx.fillStyle = '#64748B'
        ctx.font = '600 28px system-ui, -apple-system, sans-serif'
        ctx.fillText('/ 100', 300, 464)

        ctx.fillStyle = '#0F172A'
        ctx.font = '600 24px system-ui, -apple-system, sans-serif'
        ctx.fillText(`Stage: ${stage}`, 136, 540)

        if (forecast) {
            ctx.fillStyle = '#475569'
            ctx.font = '500 17px system-ui, -apple-system, sans-serif'
            ctx.fillText(`90-Day Forecast: ${forecast.projected90d}/100`, 136, 578)
        }

        // Right column: 7-Signal Breakdown bars
        ctx.fillStyle = '#0F172A'
        ctx.font = '700 16px system-ui, -apple-system, sans-serif'
        ctx.fillText('7-SIGNAL DIAGNOSTIC BREAKDOWN', 570, 344)

        dimensions.forEach((d, idx) => {
            const y = 382 + idx * 36
            ctx.fillStyle = '#334155'
            ctx.font = '500 16px system-ui, -apple-system, sans-serif'
            ctx.fillText(d.label, 570, y)

            // Bar bg
            ctx.fillStyle = '#E2E8F0'
            ctx.fillRect(790, y - 12, 410, 12)

            if (d.score !== null) {
                ctx.fillStyle = d.score >= 70 ? '#10B981' : d.score >= 50 ? '#4F46E5' : '#F59E0B'
                ctx.fillRect(790, y - 12, Math.round((Math.min(100, d.score) / 100) * 410), 12)
            }

            ctx.fillStyle = '#0F172A'
            ctx.font = '600 15px monospace'
            ctx.textAlign = 'right'
            ctx.fillText(d.score !== null ? `${Math.round(d.score)}` : '—', 1296, y)
            ctx.textAlign = 'left'
        })

        // Cryptographic Footer
        ctx.strokeStyle = '#E2E8F0'
        ctx.beginPath()
        ctx.moveTo(96, 710)
        ctx.lineTo(1304, 710)
        ctx.stroke()

        ctx.fillStyle = '#0F172A'
        ctx.font = '600 16px system-ui, -apple-system, sans-serif'
        ctx.fillText('Velodesk Intelligence · Crelligent', 96, 756)

        ctx.fillStyle = '#64748B'
        ctx.font = '500 14px monospace'
        ctx.fillText(`SHA-256: ${cryptoHash}`, 96, 790)

        const link = document.createElement('a')
        link.download = `velodesk-pmf-certificate-${serialNumber.toLowerCase()}.png`
        link.href = canvas.toDataURL('image/png')
        link.click()
    }

    return (
        <div className="max-w-5xl mx-auto pb-24 space-y-8">
            {/* Page Header & Real Working Actions (hidden when printing) */}
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 print:hidden">
                <div>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-indigo-500 mb-1.5">
                        <ShieldCheck size={13} />
                        Investor Proof &amp; Audit Appendix
                        {isDemo && (
                            <span className="ml-1 px-2 py-0.5 rounded bg-white/10 text-[#8A8A8A] text-[10px] normal-case tracking-normal">
                                Demo workspace
                            </span>
                        )}
                    </div>
                    <h1 className="text-3xl font-semibold tracking-tight text-white">
                        PMF Report &amp; Certificate
                    </h1>
                    <p className="text-xs md:text-sm text-[#8A8A8A] mt-1">
                        Institutional traction certificate and 7-signal due diligence breakdown generated directly from your workspace data.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={handleCopyVerification}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-white/[0.04] border border-white/10 text-white hover:bg-white/[0.08] transition"
                    >
                        {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                        {copied ? 'Copied Proof' : 'Copy Proof'}
                    </button>

                    <button
                        type="button"
                        onClick={handleDownloadPng}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-white/[0.04] border border-white/10 text-white hover:bg-white/[0.08] transition"
                    >
                        <Download size={14} />
                        Certificate PNG
                    </button>

                    <button
                        type="button"
                        onClick={handlePrintPdf}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition"
                    >
                        <Printer size={14} />
                        Export PDF
                    </button>
                </div>
            </header>

            {/* Institutional Executive Certificate */}
            <section className="relative rounded-2xl bg-white/[0.03] border border-white/15 overflow-hidden shadow-xl">
                {/* Top Spectral Brand Bar */}
                <div className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-sky-500 to-emerald-500" />

                <div className="p-6 md:p-10 space-y-8">
                    {/* Top Row: Brand + Serial/Date */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-white/10">
                        <div>
                            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-500">
                                Velodesk · Official Traction Certificate
                            </div>
                            <h2 className="text-2xl md:text-3xl font-semibold text-white mt-1.5">
                                {workspaceName}
                            </h2>
                            <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border bg-white/[0.03] border-white/10">
                                <span
                                    className={`w-2 h-2 rounded-full ${
                                        verifiedLive ? 'bg-emerald-500' : 'bg-amber-500'
                                    }`}
                                />
                                <span className={verifiedLive ? 'text-emerald-500' : 'text-amber-500'}>
                                    {verifiedLive
                                        ? 'Verified Live Telemetry'
                                        : 'Baseline Snapshot (Connect tools to verify)'}
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 sm:text-right text-xs">
                            <div>
                                <div className="text-[10px] uppercase tracking-wider text-[#8A8A8A]">
                                    Serial Number
                                </div>
                                <div className="font-mono font-semibold text-white mt-0.5">
                                    {serialNumber}
                                </div>
                            </div>
                            <div>
                                <div className="text-[10px] uppercase tracking-wider text-[#8A8A8A]">
                                    Date Issued
                                </div>
                                <div className="font-mono font-medium text-white mt-0.5">
                                    {formatDate(calculatedAt)}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Center Row: Composite Score + 7-Signal Summary */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                        <div className="lg:col-span-5 p-6 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col justify-between gap-4">
                            <div className="text-[10px] uppercase tracking-widest text-[#8A8A8A]">
                                Composite PMF Score
                            </div>
                            <div className="flex items-baseline gap-2.5">
                                <span className="text-6xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-sky-500 tabular-nums">
                                    {score}
                                </span>
                                <span className="text-base text-[#8A8A8A]">/ 100</span>
                            </div>
                            <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
                                <span className="font-semibold text-white">{stage}</span>
                                <span className="text-[#8A8A8A] tabular-nums">
                                    {activeDimensions.length} of 7 signals reporting
                                </span>
                            </div>
                            {forecast && (
                                <div className="flex items-center gap-2 text-xs text-indigo-500 font-medium">
                                    <TrendingUp size={14} />
                                    90-Day Forecast: {forecast.projected90d}/100 ({forecast.direction})
                                </div>
                            )}
                        </div>

                        <div className="lg:col-span-7 space-y-3">
                            <div className="text-[10px] uppercase tracking-widest text-[#8A8A8A] mb-1">
                                7-Signal Diagnostic Profile
                            </div>
                            {dimensions.map((dim) => {
                                const val = dim.score
                                const barClass =
                                    val === null
                                        ? 'bg-white/10'
                                        : val >= 75
                                        ? 'bg-emerald-500'
                                        : val >= 55
                                        ? 'bg-indigo-500'
                                        : 'bg-amber-500'

                                return (
                                    <div key={dim.key} className="space-y-1">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-white/90 font-medium">
                                                {dim.label}{' '}
                                                <span className="text-[10px] text-[#8A8A8A] font-normal">
                                                    ({dim.weightPct}%)
                                                </span>
                                            </span>
                                            <span className="font-mono text-xs text-white tabular-nums">
                                                {val !== null ? `${Math.round(val)}/100` : 'No data'}
                                            </span>
                                        </div>
                                        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                                            <div
                                                className={`h-full rounded-full ${barClass}`}
                                                style={{
                                                    width: `${val !== null ? Math.min(100, Math.max(3, val)) : 0}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    {/* Footer: Provenance + Real SHA-256 Fingerprint */}
                    <div className="pt-5 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                                <Lock size={16} className="text-emerald-500" />
                            </div>
                            <div>
                                <div className="text-xs font-semibold text-white">
                                    Cryptographically Fingerprinted by Velodesk
                                </div>
                                <div className="text-[11px] text-[#8A8A8A]">
                                    {sources.length > 0
                                        ? `Backed by ${sources.length} connected source${sources.length === 1 ? '' : 's'}: ${sources.map((s) => s.name).join(', ')}`
                                        : 'Baseline self-reported snapshot — connect Stripe, Paystack, or analytics to lock live verification.'}
                                </div>
                            </div>
                        </div>

                        <div className="md:text-right min-w-0">
                            <div className="text-[9px] uppercase tracking-widest text-[#8A8A8A]">
                                SHA-256 Audit Fingerprint
                            </div>
                            <div className="font-mono text-[10px] text-indigo-500 break-all">
                                {cryptoHash}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Due Diligence Appendix */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left 7 Cols: Signal Provenance Table */}
                <div className="lg:col-span-7 rounded-2xl bg-white/[0.03] border border-white/10 p-6 space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-white">
                            Due Diligence Signal Audit
                        </h3>
                        {gtmScore !== null && (
                            <span className="text-xs font-mono text-indigo-500">
                                GTM Readiness: {gtmScore}/100
                            </span>
                        )}
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-[#8A8A8A]">
                                    <th className="py-2 pr-3">Dimension</th>
                                    <th className="py-2 px-3">Weight</th>
                                    <th className="py-2 px-3">Source</th>
                                    <th className="py-2 pl-3 text-right">Score</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/10">
                                {dimensions.map((d) => (
                                    <tr key={d.key}>
                                        <td className="py-2.5 pr-3 font-medium text-white">{d.label}</td>
                                        <td className="py-2.5 px-3 text-[#8A8A8A] tabular-nums">{d.weightPct}%</td>
                                        <td className="py-2.5 px-3 text-[#8A8A8A] capitalize">{d.source}</td>
                                        <td className="py-2.5 pl-3 text-right font-mono font-semibold text-white tabular-nums">
                                            {d.score !== null ? `${Math.round(d.score)}/100` : '—'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Right 5 Cols: Connected Sources & Insights */}
                <div className="lg:col-span-5 space-y-4">
                    <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-white">Verified Data Sources</h3>
                            <Link
                                href="/dashboard/integrations"
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-500 hover:underline print:hidden"
                            >
                                Add <ArrowRight size={11} />
                            </Link>
                        </div>

                        {sources.length === 0 ? (
                            <p className="text-xs text-[#8A8A8A] leading-relaxed">
                                No live APIs connected yet. Connect Paystack, Stripe, WhatsApp Business, or GA4 to upgrade this certificate to Verified Live Telemetry.
                            </p>
                        ) : (
                            <ul className="space-y-2">
                                {sources.map((src) => (
                                    <li
                                        key={src.id}
                                        className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs"
                                    >
                                        <span className="flex items-center gap-2 font-medium text-white">
                                            <CheckCircle2 size={14} className="text-emerald-500" />
                                            {src.name}
                                        </span>
                                        <span className="text-[11px] text-[#8A8A8A]">
                                            {formatDate(src.lastSyncAt)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    {insights.length > 0 && (
                        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 space-y-3">
                            <h3 className="text-sm font-semibold text-white">Diagnostic Notes</h3>
                            <ul className="space-y-2">
                                {insights.map((note) => (
                                    <li key={note} className="text-xs text-[#8A8A8A] leading-relaxed flex gap-2">
                                        <span className="text-indigo-500 font-bold">•</span>
                                        <span>{note}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </section>
        </div>
    )
}
