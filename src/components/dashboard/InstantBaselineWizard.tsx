'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
    ArrowRight,
    CheckCircle2,
    FileSpreadsheet,
    Loader2,
    Sparkles,
    Upload,
    Zap,
} from 'lucide-react'

interface ParsedCsvSummary {
    rows: number
    uniqueCustomers: number
    repeatRatePct: number
    revenueGrowthScore: number
    engagementScore: number
    totalRevenue: number
    fileName: string
}

function parseCsvLine(line: string): string[] {
    const out: string[] = []
    let cur = ''
    let inQuotes = false
    for (let i = 0; i < line.length; i++) {
        const ch = line[i]
        if (ch === '"') {
            inQuotes = !inQuotes
        } else if (ch === ',' && !inQuotes) {
            out.push(cur.trim())
            cur = ''
        } else {
            cur += ch
        }
    }
    out.push(cur.trim())
    return out
}

function analyzeSalesCsv(text: string, fileName: string): ParsedCsvSummary | null {
    const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
    if (lines.length < 2) return null

    const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase())
    const emailIdx = headers.findIndex((h) =>
        ['email', 'customer_email', 'customer', 'customer_id', 'phone', 'buyer', 'client'].some((k) =>
            h.includes(k)
        )
    )
    const amountIdx = headers.findIndex((h) =>
        ['amount', 'total', 'revenue', 'price', 'value', 'paid', 'gross'].some((k) => h.includes(k))
    )
    const dateIdx = headers.findIndex((h) =>
        ['date', 'created', 'paid_at', 'timestamp', 'time'].some((k) => h.includes(k))
    )

    const customerCounts = new Map<string, number>()
    const monthlyRev = new Map<string, number>()
    let totalRevenue = 0
    let validRows = 0

    for (let i = 1; i < lines.length; i++) {
        const cols = parseCsvLine(lines[i])
        if (cols.length < 2) continue
        validRows++

        const customerKey =
            emailIdx >= 0 && cols[emailIdx] ? cols[emailIdx].toLowerCase() : `row-${i}`
        customerCounts.set(customerKey, (customerCounts.get(customerKey) ?? 0) + 1)

        const rawAmt = amountIdx >= 0 ? cols[amountIdx] : ''
        const cleanedAmt = Number(rawAmt.replace(/[^0-9.-]/g, ''))
        const amt = Number.isFinite(cleanedAmt) && cleanedAmt > 0 ? cleanedAmt : 0
        totalRevenue += amt

        if (dateIdx >= 0 && cols[dateIdx]) {
            const d = new Date(cols[dateIdx])
            if (!Number.isNaN(d.getTime())) {
                const ym = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
                monthlyRev.set(ym, (monthlyRev.get(ym) ?? 0) + amt)
            }
        }
    }

    if (validRows === 0) return null

    const uniqueCustomers = customerCounts.size
    let repeatCustomers = 0
    customerCounts.forEach((count) => {
        if (count >= 2) repeatCustomers++
    })

    const repeatRatePct =
        uniqueCustomers > 0 ? Math.min(100, Math.round((repeatCustomers / uniqueCustomers) * 100)) : 35

    // Month-over-month revenue growth score (0–100)
    const sortedMonths = Array.from(monthlyRev.entries()).sort((a, b) => a[0].localeCompare(b[0]))
    let revenueGrowthScore = 58
    if (sortedMonths.length >= 2) {
        const prev = sortedMonths[sortedMonths.length - 2][1]
        const curr = sortedMonths[sortedMonths.length - 1][1]
        if (prev > 0) {
            const pct = ((curr - prev) / prev) * 100
            revenueGrowthScore = Math.max(15, Math.min(96, Math.round(50 + pct * 1.4)))
        }
    }

    const avgOrdersPerCustomer = uniqueCustomers > 0 ? validRows / uniqueCustomers : 1
    const engagementScore = Math.max(25, Math.min(95, Math.round(35 + (avgOrdersPerCustomer - 1) * 28)))

    return {
        rows: validRows,
        uniqueCustomers,
        repeatRatePct,
        revenueGrowthScore,
        engagementScore,
        totalRevenue,
        fileName,
    }
}

export function InstantBaselineWizard({ compact = false }: { compact?: boolean }) {
    const router = useRouter()
    const [mode, setMode] = useState<'questions' | 'csv'>('questions')

    // 5 plain-English baseline sliders (0–100)
    const [retention, setRetention] = useState(55)
    const [revenueGrowth, setRevenueGrowth] = useState(50)
    const [nps, setNps] = useState(65)
    const [engagement, setEngagement] = useState(60)
    const [referral, setReferral] = useState(35)
    const [monthlyAdSpend, setMonthlyAdSpend] = useState('150000')

    // CSV state
    const [csvSummary, setCsvSummary] = useState<ParsedCsvSummary | null>(null)
    const [csvError, setCsvError] = useState<string | null>(null)

    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        setCsvError(null)
        const file = e.target.files?.[0]
        if (!file) return
        try {
            const text = await file.text()
            const parsed = analyzeSalesCsv(text, file.name)
            if (!parsed) {
                setCsvError('Could not read rows from that CSV. Make sure it has a header row and at least 1 data row.')
                setCsvSummary(null)
                return
            }
            setCsvSummary(parsed)
        } catch {
            setCsvError('Failed to read file. Please upload a standard .csv export.')
            setCsvSummary(null)
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setSubmitting(true)
        setError(null)

        const metrics =
            mode === 'csv' && csvSummary
                ? {
                      retention: csvSummary.repeatRatePct,
                      revenueGrowth: csvSummary.revenueGrowthScore,
                      engagement: csvSummary.engagementScore,
                      nps: 62,
                      referral: Math.min(85, Math.round(csvSummary.repeatRatePct * 0.65)),
                  }
                : {
                      retention,
                      revenueGrowth,
                      nps,
                      engagement,
                      referral,
                  }

        try {
            // Persist optional monthly ad spend locally for Money Leak Radar
            const spendNum = Number(monthlyAdSpend.replace(/[^0-9.]/g, ''))
            if (Number.isFinite(spendNum) && spendNum >= 0) {
                try {
                    localStorage.setItem('vd_baseline_monthly_spend', String(spendNum))
                } catch {
                    // ignore storage errors
                }
            }

            const res = await fetch('/api/pmf/calculate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ metrics }),
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok || typeof data.score !== 'number') {
                setError(data.error || 'Could not compute your baseline score. Please try again.')
                setSubmitting(false)
                return
            }

            router.refresh()
        } catch {
            setError('Network error while calculating your baseline score.')
            setSubmitting(false)
        }
    }

    return (
        <section className={`rounded-2xl bg-white/[0.03] border border-white/10 ${compact ? 'p-5' : 'p-6 md:p-8'} text-left`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-indigo-500 mb-1">
                        <Zap size={13} />
                        60-Second Instant Diagnosis
                    </div>
                    <h2 className="text-xl font-semibold text-white">
                        Get your PMF Score &amp; Money Leak Radar before connecting APIs
                    </h2>
                    <p className="text-xs text-[#8A8A8A] mt-1">
                        Answer 5 quick questions or drop a Paystack/Shopify/Stripe CSV export. You can connect live integrations anytime to verify your score.
                    </p>
                </div>

                <div className="inline-flex p-1 rounded-lg bg-white/[0.04] border border-white/10 shrink-0 self-start">
                    <button
                        type="button"
                        onClick={() => setMode('questions')}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                            mode === 'questions' ? 'bg-indigo-600 text-white' : 'text-[#8A8A8A] hover:text-white'
                        }`}
                    >
                        5 Quick Questions
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode('csv')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${
                            mode === 'csv' ? 'bg-indigo-600 text-white' : 'text-[#8A8A8A] hover:text-white'
                        }`}
                    >
                        <FileSpreadsheet size={13} />
                        Drop CSV
                    </button>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                {mode === 'questions' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                            {
                                label: 'Repeat Customers (60-day retention)',
                                hint: 'Out of 100 buyers, how many come back within 60 days?',
                                value: retention,
                                set: setRetention,
                                suffix: '%',
                            },
                            {
                                label: 'Monthly Revenue Momentum',
                                hint: '0 = shrinking, 50 = flat, 75+ = strong monthly growth',
                                value: revenueGrowth,
                                set: setRevenueGrowth,
                                suffix: '/100',
                            },
                            {
                                label: 'Customer Love & Satisfaction (NPS)',
                                hint: 'How likely are customers to recommend you unprompted?',
                                value: nps,
                                set: setNps,
                                suffix: '/100',
                            },
                            {
                                label: 'Weekly Active Usage / Repeat Orders',
                                hint: 'How regularly do customers engage with your product?',
                                value: engagement,
                                set: setEngagement,
                                suffix: '%',
                            },
                            {
                                label: 'Organic Word-of-Mouth Referrals',
                                hint: 'What share of new customers come from existing customers?',
                                value: referral,
                                set: setReferral,
                                suffix: '%',
                            },
                        ].map((item) => (
                            <div key={item.label} className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10">
                                <div className="flex items-center justify-between gap-2 mb-1">
                                    <label className="text-xs font-medium text-white">{item.label}</label>
                                    <span className="text-xs font-mono font-semibold text-indigo-500 tabular-nums">
                                        {item.value}
                                        {item.suffix}
                                    </span>
                                </div>
                                <p className="text-[11px] text-[#8A8A8A] mb-2.5">{item.hint}</p>
                                <input
                                    type="range"
                                    min={5}
                                    max={98}
                                    value={item.value}
                                    onChange={(e) => item.set(Number(e.target.value))}
                                    className="w-full accent-indigo-600 cursor-pointer"
                                />
                            </div>
                        ))}

                        <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 flex flex-col justify-between">
                            <div>
                                <label className="text-xs font-medium text-white block mb-1">
                                    Monthly Marketing / Ad Spend (₦, optional)
                                </label>
                                <p className="text-[11px] text-[#8A8A8A] mb-2.5">
                                    Used to estimate how much budget is leaking to non-retaining channels.
                                </p>
                            </div>
                            <input
                                type="text"
                                inputMode="numeric"
                                value={monthlyAdSpend}
                                onChange={(e) => setMonthlyAdSpend(e.target.value)}
                                placeholder="150000"
                                className="w-full px-3 py-2 rounded-lg text-xs bg-white/[0.04] border border-white/10 text-white focus:outline-none focus:border-indigo-500"
                            />
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <label className="flex flex-col items-center justify-center p-8 rounded-xl border-2 border-dashed border-white/15 hover:border-indigo-500/50 bg-white/[0.02] cursor-pointer transition">
                            <Upload size={22} className="text-indigo-500 mb-2" />
                            <span className="text-sm font-medium text-white">
                                Click to upload Paystack, Shopify, Stripe, or Sales CSV
                            </span>
                            <span className="text-[11px] text-[#8A8A8A] mt-1">
                                Processed locally in your browser — columns auto-detected (email/customer, amount, date)
                            </span>
                            <input
                                type="file"
                                accept=".csv,text/csv"
                                onChange={handleFileChange}
                                className="hidden"
                            />
                        </label>

                        {csvError && (
                            <p className="text-xs text-amber-500">{csvError}</p>
                        )}

                        {csvSummary && (
                            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-2">
                                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-500">
                                    <CheckCircle2 size={15} />
                                    Analyzed {csvSummary.fileName} ({csvSummary.rows.toLocaleString()} transactions)
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                                    <div>
                                        <div className="text-[10px] uppercase text-[#8A8A8A]">Unique Customers</div>
                                        <div className="text-sm font-semibold text-white tabular-nums">
                                            {csvSummary.uniqueCustomers.toLocaleString()}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-[10px] uppercase text-[#8A8A8A]">Repeat Rate</div>
                                        <div className="text-sm font-semibold text-white tabular-nums">
                                            {csvSummary.repeatRatePct}%
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-[10px] uppercase text-[#8A8A8A]">Growth Score</div>
                                        <div className="text-sm font-semibold text-white tabular-nums">
                                            {csvSummary.revenueGrowthScore}/100
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-[10px] uppercase text-[#8A8A8A]">Engagement</div>
                                        <div className="text-sm font-semibold text-white tabular-nums">
                                            {csvSummary.engagementScore}/100
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {error && <p className="text-xs text-rose-500">{error}</p>}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <span className="text-[11px] text-[#8A8A8A]">
                        Tagged honestly as baseline until live integrations verify your signals.
                    </span>
                    <button
                        type="submit"
                        disabled={submitting || (mode === 'csv' && !csvSummary)}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-50 transition"
                    >
                        {submitting ? (
                            <>
                                <Loader2 size={14} className="animate-spin" />
                                Calculating PMF Score...
                            </>
                        ) : (
                            <>
                                <Sparkles size={14} />
                                Generate My Live Diagnosis
                                <ArrowRight size={14} />
                            </>
                        )}
                    </button>
                </div>
            </form>
        </section>
    )
}
