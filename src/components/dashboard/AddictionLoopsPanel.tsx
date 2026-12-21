'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
    AlertTriangle,
    ArrowUpRight,
    Check,
    CheckCircle2,
    Circle,
    Copy,
    Flame,
    Loader2,
    Mail,
    Share2,
    Sparkles,
    Target,
} from 'lucide-react'
import { computeSignalElasticity, forecastPmfTrajectory } from '@/lib/predictive'
import { TractionCardModal } from './TractionCardModal'

interface AddictionLoopsPanelProps {
    workspaceName: string
    currentScore: number
    stageLabel: string
    signals: Record<string, number | null>
    history: { score: number; calculated_at: string }[]
    signalsUsed: number
    signalsTotal: number
    verifiedLive: boolean
    isDemo: boolean
}

interface StoredChannel {
    id: string
    name: string
    monthlySpend: number
    newCustomers: number
    day60Retention: number
}

interface WeeklyMission {
    id: string
    title: string
    impact: string
    href: string
}

const MISSION_COPY: Record<string, { title: string; href: string }> = {
    retention: {
        title: 'Follow up with 10 recent buyers who have not reordered in 30 days',
        href: '/dashboard/gtm',
    },
    revenueGrowth: {
        title: 'Reallocate 20% of budget from your lowest-retention channel to your #1 channel',
        href: '/dashboard/gtm',
    },
    nps: {
        title: 'Send a 1-question "What almost stopped you from buying?" check-in to 15 customers',
        href: '/dashboard/integrations',
    },
    engagement: {
        title: 'Add a Day-3 activation nudge on WhatsApp or email for every new signup',
        href: '/dashboard/pulse',
    },
    timeToValue: {
        title: 'Trim your first-time onboarding flow so new buyers hit value within 48 hours',
        href: '/dashboard/integrations',
    },
    expansion: {
        title: 'Offer a simple bundle or annual upgrade to your top 10 repeat customers',
        href: '/dashboard/gtm',
    },
    referral: {
        title: 'Ask your 5 happiest customers for 1 warm introduction this week',
        href: '/dashboard/pulse',
    },
}

function currentIsoWeekKey(): string {
    const d = new Date()
    const start = new Date(d.getFullYear(), 0, 1)
    const days = Math.floor((d.getTime() - start.getTime()) / 86_400_000)
    const week = Math.ceil((days + start.getDay() + 1) / 7)
    return `${d.getFullYear()}-W${week}`
}

function fmtNaira(n: number): string {
    return `₦${Math.round(n).toLocaleString('en-NG')}`
}

export function AddictionLoopsPanel({
    workspaceName,
    currentScore,
    stageLabel,
    signals,
    history,
    signalsUsed,
    signalsTotal,
    verifiedLive,
    isDemo,
}: AddictionLoopsPanelProps) {
    const weekKey = useMemo(() => currentIsoWeekKey(), [])
    const [completedIds, setCompletedIds] = useState<string[]>([])
    const [streakWeeks, setStreakWeeks] = useState<number>(1)
    const [storedSpend, setStoredSpend] = useState<number>(0)
    const [storedChannels, setStoredChannels] = useState<StoredChannel[]>([])
    const [cardOpen, setCardOpen] = useState(false)
    const [sendingBrief, setSendingBrief] = useState(false)
    const [briefStatus, setBriefStatus] = useState<string | null>(null)
    const [copiedWa, setCopiedWa] = useState(false)

    useEffect(() => {
        try {
            const rawMissions = localStorage.getItem(`vd_missions_${weekKey}`)
            if (rawMissions) setCompletedIds(JSON.parse(rawMissions))

            const rawStreak = Number(localStorage.getItem('vd_weekly_streak') ?? '1')
            if (Number.isFinite(rawStreak) && rawStreak >= 1) setStreakWeeks(rawStreak)

            const rawSpend = Number(localStorage.getItem('vd_baseline_monthly_spend') ?? '0')
            if (Number.isFinite(rawSpend) && rawSpend > 0) setStoredSpend(rawSpend)

            const rawCh = localStorage.getItem('vd_gtm_channels_v1')
            if (rawCh) {
                const parsed = JSON.parse(rawCh)
                if (Array.isArray(parsed)) setStoredChannels(parsed)
            }
        } catch {
            // ignore storage errors
        }
    }, [weekKey])

    const elasticity = useMemo(() => computeSignalElasticity(signals), [signals])
    const forecast = useMemo(
        () => forecastPmfTrajectory(history, currentScore),
        [history, currentScore]
    )

    // Top strength for the Traction Card
    const topStrength = useMemo(() => {
        const sorted = [...elasticity]
            .filter((e) => e.current !== null)
            .sort((a, b) => (b.current ?? 0) - (a.current ?? 0))
        return sorted[0]?.label ?? 'Retention'
    }, [elasticity])

    // Dynamic 3 Weekly Missions from top 3 highest-ROI levers
    const missions: WeeklyMission[] = useMemo(() => {
        const top3 = elasticity.slice(0, 3)
        return top3.map((item) => {
            const template = MISSION_COPY[item.key] ?? {
                title: `Improve ${item.label} by +10 pts this week`,
                href: '/dashboard',
            }
            return {
                id: `${weekKey}-${item.key}`,
                title: template.title,
                impact: `+${item.liftPer10Pts.toFixed(1)} PMF pts per +10 ${item.label}`,
                href: template.href,
            }
        })
    }, [elasticity, weekKey])

    // Real Money Leak computation (from GTM channels or baseline spend * churn)
    const leak = useMemo(() => {
        const lowRetChannels = storedChannels.filter((c) => c.day60Retention < 40 && c.monthlySpend > 0)
        if (lowRetChannels.length > 0) {
            const totalLeak = lowRetChannels.reduce(
                (sum, c) => sum + c.monthlySpend * ((100 - c.day60Retention) / 100),
                0
            )
            const worst = [...lowRetChannels].sort((a, b) => a.day60Retention - b.day60Retention)[0]
            return {
                monthlyAmount: totalLeak,
                headline: `${fmtNaira(totalLeak)}/mo leaking in low-retention channels`,
                detail: `${worst.name} retains only ${worst.day60Retention}% at Day 60. Pausing or fixing onboarding recovers budget immediately.`,
                hasBudget: true,
            }
        }

        const retentionPct = signals.retention ?? 50
        const churnFraction = Math.max(0.05, Math.min(0.85, (100 - retentionPct) / 100))
        const spend = storedSpend > 0 ? storedSpend : isDemo ? 350000 : 0

        if (spend > 0) {
            const monthlyAmount = spend * churnFraction
            return {
                monthlyAmount,
                headline: `${fmtNaira(monthlyAmount)}/mo estimated churn leakage`,
                detail: `At ${Math.round(retentionPct)}% retention, roughly ${Math.round(churnFraction * 100)}% of your ${fmtNaira(spend)}/mo acquisition spend leaks out before Day 60.`,
                hasBudget: true,
            }
        }

        return {
            monthlyAmount: 0,
            headline: 'Add monthly ad spend to quantify exact ₦ leakage',
            detail: `Your #1 lever is ${elasticity[0]?.label ?? 'Retention'} (+${(elasticity[0]?.liftPer10Pts ?? 2.5).toFixed(1)} PMF pts per +10 gain). Log a channel in GTM Hub to calculate exact cash leakage.`,
            hasBudget: false,
        }
    }, [storedChannels, storedSpend, signals.retention, isDemo, elasticity])

    function toggleMission(id: string) {
        const next = completedIds.includes(id)
            ? completedIds.filter((x) => x !== id)
            : [...completedIds, id]
        setCompletedIds(next)
        try {
            localStorage.setItem(`vd_missions_${weekKey}`, JSON.stringify(next))
            if (next.length === 3 && streakWeeks < 2) {
                const bumped = streakWeeks + 1
                setStreakWeeks(bumped)
                localStorage.setItem('vd_weekly_streak', String(bumped))
            }
        } catch {
            // ignore
        }
    }

    // Stage progress calculation
    const nextStage =
        currentScore >= 80
            ? { name: 'Strong PMF Achieved', target: 100 }
            : currentScore >= 60
            ? { name: 'Strong PMF (80+)', target: 80 }
            : currentScore >= 40
            ? { name: 'Emerging PMF (60+)', target: 60 }
            : { name: 'Searching (40+)', target: 40 }

    const ptsToNext = Math.max(0, Math.round(nextStage.target - currentScore))

    const whatsappBriefText = [
        `*${workspaceName} — Velodesk CEO Brief*`,
        `• *PMF Score:* ${Math.round(currentScore)}/100 (${stageLabel}) → 90d forecast: ${Math.round(forecast.projected90d)}/100`,
        `• *Money Leak Alert:* ${leak.headline}`,
        `• *This Week's #1 Move:* ${missions[0]?.title ?? 'Strengthen retention'} (${missions[0]?.impact ?? ''})`,
        `Open dashboard: https://velodesk.crelligent.com/dashboard`,
    ].join('\n')

    function copyWhatsappBrief() {
        navigator.clipboard?.writeText(whatsappBriefText).then(() => {
            setCopiedWa(true)
            setTimeout(() => setCopiedWa(false), 2200)
        })
    }

    async function sendEmailBriefNow() {
        setSendingBrief(true)
        setBriefStatus(null)
        try {
            const res = await fetch('/api/brief/send', { method: 'POST' })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                setBriefStatus(data.error || 'Could not send email brief.')
            } else {
                setBriefStatus('CEO Brief sent to your email!')
            }
        } catch {
            setBriefStatus('Network error sending brief.')
        } finally {
            setSendingBrief(false)
        }
    }

    return (
        <>
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4">
                {/* Left 5 Cols: Money Leak Radar + CEO Brief / Traction Card Actions */}
                <div className="lg:col-span-5 rounded-xl bg-white/[0.03] border border-white/10 p-5 flex flex-col justify-between gap-4">
                    <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-amber-500">
                                <AlertTriangle size={13} />
                                Money Leak Radar
                            </span>
                            <Link
                                href="/dashboard/gtm"
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-500 hover:underline"
                            >
                                Fix in GTM Hub
                                <ArrowUpRight size={12} />
                            </Link>
                        </div>

                        <div className="text-xl font-semibold text-white leading-snug">
                            {leak.headline}
                        </div>
                        <p className="text-xs text-[#8A8A8A] mt-1.5 leading-relaxed">
                            {leak.detail}
                        </p>
                    </div>

                    {/* Monday CEO Brief + Shareable Traction Card Controls */}
                    <div className="pt-3 border-t border-white/10 space-y-2.5">
                        <div className="text-[10px] uppercase tracking-widest text-[#8A8A8A]">
                            Weekly CEO Brief &amp; Traction Proof
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={sendEmailBriefNow}
                                disabled={sendingBrief}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-60 transition"
                            >
                                {sendingBrief ? (
                                    <Loader2 size={13} className="animate-spin" />
                                ) : (
                                    <Mail size={13} />
                                )}
                                Email Brief Now
                            </button>

                            <button
                                type="button"
                                onClick={copyWhatsappBrief}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.05] border border-white/10 text-white hover:bg-white/[0.1] transition"
                            >
                                {copiedWa ? (
                                    <Check size={13} className="text-emerald-500" />
                                ) : (
                                    <Copy size={13} />
                                )}
                                {copiedWa ? 'Copied for WhatsApp' : 'WhatsApp Brief'}
                            </button>

                            <button
                                type="button"
                                onClick={() => setCardOpen(true)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.05] border border-white/10 text-white hover:bg-white/[0.1] transition"
                            >
                                <Share2 size={13} />
                                Traction Card
                            </button>
                        </div>
                        {briefStatus && (
                            <p className="text-[11px] text-emerald-500">{briefStatus}</p>
                        )}
                    </div>
                </div>

                {/* Right 7 Cols: Weekly 3-Mission PMF Climb + Stage Progress */}
                <div className="lg:col-span-7 rounded-xl bg-white/[0.03] border border-white/10 p-5 flex flex-col justify-between gap-4">
                    <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                            <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-indigo-500">
                                    <Target size={13} />
                                    This Week&apos;s 3-Mission Climb
                                </span>
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 font-medium inline-flex items-center gap-1">
                                    <Flame size={11} />
                                    {streakWeeks}w streak
                                </span>
                            </div>
                            <span className="text-[11px] text-[#8A8A8A] tabular-nums">
                                {completedIds.length}/3 completed
                            </span>
                        </div>

                        {/* Stage Milestone Progress Bar */}
                        <div className="mb-4">
                            <div className="flex items-center justify-between text-[11px] mb-1.5">
                                <span className="font-medium text-white">
                                    {stageLabel} ({Math.round(currentScore)}/100)
                                </span>
                                <span className="text-[#8A8A8A]">
                                    {ptsToNext > 0
                                        ? `${ptsToNext} pts to ${nextStage.name}`
                                        : 'Top PMF Tier Unlocked'}
                                </span>
                            </div>
                            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 transition-all"
                                    style={{ width: `${Math.min(100, Math.max(4, currentScore))}%` }}
                                />
                            </div>
                        </div>

                        {/* 3 Concrete Missions */}
                        <ul className="space-y-2">
                            {missions.map((m) => {
                                const done = completedIds.includes(m.id)
                                return (
                                    <li
                                        key={m.id}
                                        className={`flex items-start justify-between gap-3 p-2.5 rounded-lg border transition ${
                                            done
                                                ? 'bg-emerald-500/10 border-emerald-500/20'
                                                : 'bg-white/[0.02] border-white/10 hover:bg-white/[0.04]'
                                        }`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => toggleMission(m.id)}
                                            className="flex items-start gap-2.5 text-left flex-1 min-w-0"
                                        >
                                            {done ? (
                                                <CheckCircle2
                                                    size={16}
                                                    className="text-emerald-500 shrink-0 mt-0.5"
                                                />
                                            ) : (
                                                <Circle
                                                    size={16}
                                                    className="text-[#8A8A8A] shrink-0 mt-0.5"
                                                />
                                            )}
                                            <div className="min-w-0">
                                                <div
                                                    className={`text-xs font-medium leading-snug ${
                                                        done ? 'line-through text-[#8A8A8A]' : 'text-white'
                                                    }`}
                                                >
                                                    {m.title}
                                                </div>
                                                <div className="text-[10px] text-indigo-500 mt-0.5 inline-flex items-center gap-1">
                                                    <Sparkles size={10} />
                                                    {m.impact}
                                                </div>
                                            </div>
                                        </button>
                                        <Link
                                            href={m.href}
                                            className="text-[10px] text-[#8A8A8A] hover:text-indigo-500 shrink-0 mt-1"
                                            title="Open tool"
                                        >
                                            <ArrowUpRight size={13} />
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>
                    </div>
                </div>
            </section>

            <TractionCardModal
                open={cardOpen}
                onClose={() => setCardOpen(false)}
                workspaceName={workspaceName}
                score={currentScore}
                stageLabel={stageLabel}
                forecast90d={forecast.projected90d}
                signalsUsed={signalsUsed}
                signalsTotal={signalsTotal}
                verifiedLive={verifiedLive}
                topStrength={topStrength}
            />
        </>
    )
}
