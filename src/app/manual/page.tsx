import React from 'react'
import Link from 'next/link'
import {
    Activity,
    ArrowRight,
    CheckCircle2,
    Compass,
    Lock,
    Mail,
    Plug,
    ShieldCheck,
    Sparkles,
    Target,
    TrendingUp,
    Zap,
} from 'lucide-react'
import { PrintManualButton } from '@/components/manual/PrintManualButton'

export const metadata = {
    title: "Velodesk Founder's Manual & Welcome Brochure",
    description:
        'Your complete guide to Velodesk: 7-Signal PMF scoring, Go-to-Market channel truth, predictive analytics, Velodesk Studio, and your first 5 minutes.',
}

const PILLARS = [
    {
        Icon: Activity,
        title: '7-Signal PMF Score & Heatmap',
        body: 'Combines Retention, Revenue Growth, NPS, Engagement, Time to Value, Expansion, and Referral into one honest 0–100 score and 90-day trajectory heatmap.',
    },
    {
        Icon: Target,
        title: 'Go-to-Market (GTM) Channel Truth',
        body: 'Connects every acquisition channel (WhatsApp, Meta Ads, Google Ads, Shopify, HubSpot) to Day-60 retention — exposing which channels to Scale vs. Pause.',
    },
    {
        Icon: TrendingUp,
        title: 'Predictive Data Science & What-If Simulator',
        body: 'OLS 90-day trajectory forecasting, exponential cohort half-life, and weighted signal elasticity that ranks your #1 highest-ROI lever automatically.',
    },
    {
        Icon: Zap,
        title: 'Money Leak Radar & Weekly 3-Mission Climb',
        body: 'Quantifies exact monthly cash leaking into non-retaining channels and gives your team 3 concrete weekly missions to reach the next PMF tier.',
    },
    {
        Icon: Sparkles,
        title: 'Velodesk Studio & Verified Certificates',
        body: 'Turn live telemetry into 1-click 16:9 Board Slides, 4:5 LinkedIn/Instagram milestone cards, monthly stakeholder updates, and SHA-256 PMF Certificates.',
    },
    {
        Icon: Plug,
        title: '29 Live Read-Only Integrations',
        body: 'Native support for Paystack, Flutterwave, Stripe, WhatsApp Business, Meta Ads, Shopify, GA4, Mixpanel, PostHog, HubSpot, QuickBooks, Xero, and more.',
    },
]

const COMPARISON = [
    {
        dimension: 'Acquisition & Ad Spend',
        others: 'Celebrate cheap clicks, likes, and first-time orders.',
        velodesk: 'Measures Day-60 Retained CAC so you stop funding leaky ad channels.',
    },
    {
        dimension: 'Day-1 Setup Friction',
        others: 'Blank screen demanding complex API keys before showing anything.',
        velodesk: '60-Second Instant Diagnosis + CSV drop unlocks your score immediately.',
    },
    {
        dimension: 'Weekly Habit & Focus',
        others: 'Passive charts you forget to log into after Week 2.',
        velodesk: 'Monday 8 AM CEO Brief + 3-Mission Climb tells you the #1 move every week.',
    },
    {
        dimension: 'Executive & Social Proof',
        others: 'Hours spent taking manual screenshots and rebuilding decks in Canva.',
        velodesk: 'Velodesk Studio exports Board Slides, Milestone Cards & PDFs in 1 click.',
    },
    {
        dimension: 'Built for Emerging & Global Markets',
        others: 'US-only Stripe tooling that ignores African & global SMB stacks.',
        velodesk: 'Paystack, Flutterwave, WhatsApp Business, NGN/USD/EUR/GBP built natively.',
    },
]

const QUICKSTART = [
    {
        step: '01',
        title: 'Get your baseline in 60 seconds',
        detail: 'Answer 5 plain-English questions or drop a Paystack/Shopify/Stripe CSV right on Overview to unlock your score and Money Leak Radar immediately.',
    },
    {
        step: '02',
        title: 'Connect 1–3 live tools (Read-Only)',
        detail: 'Head to Integrations and pick a starter pack (African SMB, SaaS, or E-Commerce). Velodesk only reads metrics — it never charges, modifies, or writes data.',
    },
    {
        step: '03',
        title: 'Plug your #1 Money Leak & run the 3-Mission Climb',
        detail: 'Check your #1 Highest-ROI Lever on Overview and log your ad/referral channels in GTM Intelligence to see exact Day-60 payback.',
    },
    {
        step: '04',
        title: 'Export your first asset in Velodesk Studio',
        detail: 'Generate a 16:9 Board Slide, 4:5 Social Milestone Card (with Privacy Mode to hide raw revenue), or auto-drafted Monthly Stakeholder Update.',
    },
    {
        step: '05',
        title: 'Put growth on autopilot with the Monday CEO Brief',
        detail: 'Every Monday morning, Velodesk emails your 3-bullet executive pulse (or click "Email Brief Now" / "WhatsApp Brief" anytime).',
    },
]

export default function VelodeskManualPage() {
    return (
        <div className="min-h-screen bg-[#F7F8FA] text-[#0F172A] selection:bg-indigo-600 selection:text-white">
            {/* Top Navigation Bar (hidden on PDF print) */}
            <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#E6E8EE] print:hidden">
                <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
                    <Link href="/" className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-lg bg-[#0F172A] flex items-center justify-center p-1.5 shrink-0">
                            <img src="/velodesk (2).png" alt="Velodesk" className="w-full h-full object-contain" />
                        </span>
                        <span className="font-semibold text-sm tracking-tight text-[#0F172A]">
                            Velodesk <span className="text-indigo-600 font-normal">· Founder&apos;s Manual</span>
                        </span>
                    </Link>
                    <div className="flex items-center gap-2.5">
                        <PrintManualButton />
                        <Link
                            href="/dashboard"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition"
                        >
                            Open Dashboard
                            <ArrowRight size={13} />
                        </Link>
                    </div>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-6 py-12 space-y-12 print:py-4 print:space-y-8">
                {/* Dedicated Executive Cover Page (Page 1 in PDF) */}
                <section className="relative rounded-3xl bg-white border border-[#E6E8EE] overflow-hidden shadow-md min-h-[720px] flex flex-col justify-between print:min-h-[96vh] print:rounded-none print:border-0 print:shadow-none print:break-after-page">
                    {/* Top Spectral Brand Hairline */}
                    <div className="h-2 w-full bg-gradient-to-r from-indigo-600 via-sky-500 to-emerald-500" />

                    {/* Subtle Architectural Corner Glow */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-indigo-500/[0.06] blur-3xl"
                    />

                    {/* Top Row: Document Metadata Left · Velodesk Logo at Extreme Right */}
                    <div className="relative z-10 px-8 md:px-14 pt-10 md:pt-12 flex items-start justify-between gap-6">
                        <div className="space-y-1">
                            <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-indigo-600 font-semibold">
                                Official Welcome Brochure &amp; Manual
                            </div>
                            <div className="text-xs font-mono text-slate-400">
                                Edition 2027 · velodesk.crelligent.com
                            </div>
                        </div>

                        {/* Velodesk Logo at the Extreme Right */}
                        <div className="flex items-center gap-3 shrink-0">
                            <div className="text-right">
                                <div className="text-sm font-bold tracking-[0.18em] uppercase text-[#0F172A] leading-none">
                                    Velodesk
                                </div>
                                <div className="text-[9px] font-mono uppercase tracking-[0.22em] text-slate-400 mt-1">
                                    By Crelligent
                                </div>
                            </div>
                            <div className="w-12 h-12 rounded-2xl bg-[#090D18] border border-slate-800 flex items-center justify-center p-2.5 shadow-sm">
                                <img
                                    src="/velodesk (2).png"
                                    alt="Velodesk"
                                    className="w-full h-full object-contain"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Center Cover Statement */}
                    <div className="relative z-10 px-8 md:px-14 py-12 space-y-6 max-w-4xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-[11px] font-semibold uppercase tracking-widest text-indigo-700">
                            <Compass size={13} />
                            Product-Market Fit &amp; Go-to-Market Operating System
                        </div>

                        <h1 className="text-4xl sm:text-5xl md:text-[56px] font-semibold tracking-tight text-[#0F172A] leading-[1.05]">
                            Know what&apos;s actually growing your business —{' '}
                            <span className="text-indigo-600">every single Monday.</span>
                        </h1>

                        <p className="text-base md:text-lg text-slate-600 leading-relaxed max-w-2xl">
                            The complete founder&apos;s guide to stopping ad waste, catching churn weeks early, and turning your live revenue, product, and acquisition data into verified traction proof — whether you&apos;re bootstrapped or fundraising.
                        </p>
                    </div>

                    {/* Cover Page Footer Strip */}
                    <div className="relative z-10 px-8 md:px-14 py-8 bg-slate-50/80 border-t border-[#E6E8EE] grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="flex items-center gap-2.5 text-xs text-slate-700">
                            <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
                            <span><strong>100% Read-Only:</strong> Never modifies billing or CRM</span>
                        </div>
                        <div className="flex items-center gap-2.5 text-xs text-slate-700">
                            <Zap size={16} className="text-indigo-600 shrink-0" />
                            <span><strong>60-Second Aha:</strong> Instant baseline or CSV drop</span>
                        </div>
                        <div className="flex items-center gap-2.5 text-xs text-slate-700">
                            <Mail size={16} className="text-sky-600 shrink-0" />
                            <span><strong>Weekly Habit:</strong> Automated Monday 8 AM Brief</span>
                        </div>
                    </div>
                </section>

                {/* Section 1: What Velodesk Offers */}
                <section className="space-y-5">
                    <div>
                        <div className="text-[11px] font-semibold uppercase tracking-widest text-indigo-600 mb-1">
                            01 · Inside Your Workspace
                        </div>
                        <h2 className="text-2xl font-semibold tracking-tight text-[#0F172A]">
                            Six engines working together for compounding growth
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {PILLARS.map(({ Icon, title, body }) => (
                            <div
                                key={title}
                                className="rounded-2xl bg-white border border-[#E6E8EE] p-6 space-y-3 shadow-2xs"
                            >
                                <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                                    <Icon size={17} className="text-indigo-600" />
                                </div>
                                <h3 className="text-sm font-semibold text-[#0F172A]">{title}</h3>
                                <p className="text-xs text-slate-600 leading-relaxed">{body}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Section 2: How Velodesk Is Different */}
                <section className="rounded-3xl bg-white border border-[#E6E8EE] p-8 md:p-10 space-y-6 shadow-sm">
                    <div>
                        <div className="text-[11px] font-semibold uppercase tracking-widest text-indigo-600 mb-1">
                            02 · Why Founders Switch to Velodesk
                        </div>
                        <h2 className="text-2xl font-semibold tracking-tight text-[#0F172A]">
                            How Velodesk is fundamentally different from ordinary dashboards
                        </h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-slate-200 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                    <th className="py-3 pr-4">Capability</th>
                                    <th className="py-3 px-4">Ordinary Dashboards</th>
                                    <th className="py-3 pl-4 text-indigo-600">Velodesk by Crelligent</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {COMPARISON.map((row) => (
                                    <tr key={row.dimension}>
                                        <td className="py-4 pr-4 font-semibold text-[#0F172A] whitespace-nowrap">
                                            {row.dimension}
                                        </td>
                                        <td className="py-4 px-4 text-slate-500 leading-relaxed">
                                            {row.others}
                                        </td>
                                        <td className="py-4 pl-4 text-[#0F172A] font-medium leading-relaxed">
                                            <span className="inline-flex items-start gap-2">
                                                <CheckCircle2 size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                                                <span>{row.velodesk}</span>
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* Section 3: Your First 5 Minutes */}
                <section className="space-y-5">
                    <div>
                        <div className="text-[11px] font-semibold uppercase tracking-widest text-indigo-600 mb-1">
                            03 · Quick-Start Playbook
                        </div>
                        <h2 className="text-2xl font-semibold tracking-tight text-[#0F172A]">
                            Your first 5 minutes on Velodesk
                        </h2>
                    </div>

                    <div className="space-y-3">
                        {QUICKSTART.map((item) => (
                            <div
                                key={item.step}
                                className="rounded-2xl bg-white border border-[#E6E8EE] p-5 flex items-start gap-4 shadow-2xs"
                            >
                                <span className="w-9 h-9 rounded-xl bg-[#0F172A] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                                    {item.step}
                                </span>
                                <div>
                                    <h3 className="text-sm font-semibold text-[#0F172A]">{item.title}</h3>
                                    <p className="text-xs text-slate-600 leading-relaxed mt-1">{item.detail}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Footer CTA & Security Guarantee */}
                <section className="rounded-3xl bg-[#090D18] text-white p-8 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 print:bg-white print:text-[#0F172A] print:border print:border-slate-200">
                    <div className="space-y-2 max-w-xl">
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-indigo-300 print:text-indigo-600">
                            <Lock size={12} />
                            Data Sovereignty &amp; Support
                        </div>
                        <h3 className="text-xl font-semibold">
                            Your data stays yours — encrypted, read-only, revocable anytime.
                        </h3>
                        <p className="text-xs text-slate-400 print:text-slate-600 leading-relaxed">
                            Need help connecting Paystack, WhatsApp Business, Shopify, or Meta Ads? Reply directly to your welcome email or reach us at <strong>uche@crelligent.com</strong>.
                        </p>
                    </div>
                    <Link
                        href="/dashboard"
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition shrink-0 print:hidden"
                    >
                        Launch My Workspace
                        <ArrowRight size={14} />
                    </Link>
                </section>
            </main>
        </div>
    )
}
