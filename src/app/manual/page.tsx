import React from 'react'
import Link from 'next/link'
import { ArrowRight, CheckCircle2, Lock, ShieldCheck } from 'lucide-react'
import { PrintManualButton } from '@/components/manual/PrintManualButton'

export const metadata = {
    title: "Velodesk Founder's Manual & Official Brochure",
    description:
        'A 6-page executive brochure and operating manual for Velodesk by Crelligent: 7-Signal PMF scoring, GTM channel truth, predictive analytics, and Velodesk Studio.',
}

const SIGNALS = [
    { name: 'Cohort Retention', weight: 25, color: '#4F46E5', note: 'Day-60 repeat buyers & revenue durability' },
    { name: 'Revenue Growth', weight: 20, color: '#0EA5E9', note: 'Compounding monthly recurring velocity' },
    { name: 'NPS & Sentiment', weight: 15, color: '#10B981', note: 'Customer advocacy & organic love' },
    { name: 'Product Engagement', weight: 15, color: '#8B5CF6', note: 'Active usage depth & repeat cadence' },
    { name: 'Time to Value', weight: 10, color: '#F59E0B', note: 'Speed from signup to first real outcome' },
    { name: 'Net Expansion', weight: 10, color: '#06B6D4', note: 'Upgrades, bundles & repeat basket growth' },
    { name: 'Organic Referral', weight: 5, color: '#EC4899', note: 'Word-of-mouth acquisition multiplier' },
]

const SHOWCASE_LOGOS = [
    { name: 'Paystack', src: '/paystack-2.svg' },
    { name: 'Stripe', src: '/logos/stripe.svg' },
    { name: 'WhatsApp Business', src: '/logos/whatsapp.svg' },
    { name: 'Meta Ads', src: '/logos/meta-ads.svg' },
    { name: 'Shopify', src: '/logos/shopify.svg' },
    { name: 'Flutterwave', src: '/logos/flutterwave.svg' },
    { name: 'Google Analytics 4', src: '/google-analytics-4.svg' },
    { name: 'Mixpanel', src: '/mixpanel.svg' },
    { name: 'HubSpot', src: '/hubspot.svg' },
    { name: 'Mailchimp', src: '/logos/mailchimp.svg' },
    { name: 'QuickBooks', src: '/logos/quickbooks.svg' },
    { name: 'Xero', src: '/logos/xero.svg' },
]

const COMPARISON = [
    {
        num: '01',
        title: 'Day-60 Retained CAC vs. Vanity Clicks',
        legacy: 'Ad managers celebrate cheap clicks and first-time buyers who never return.',
        velodesk: 'Links every channel (WhatsApp, Meta Ads, Shopify, Search) directly to Day-60 retention with Scale / Optimize / Pause verdicts.',
    },
    {
        num: '02',
        title: '60-Second Diagnosis vs. API-Key Walls',
        legacy: 'New users face a blank screen demanding complex developer tokens on Day 1.',
        velodesk: '5 plain-English questions or a single Paystack/Shopify/Stripe CSV drop unlocks your live PMF Score & Money Leak Radar in 60 seconds.',
    },
    {
        num: '03',
        title: 'Monday 8 AM Habit vs. Forgotten Charts',
        legacy: 'Passive dashboards sit unopened after Week 2 while revenue leaks silently.',
        velodesk: 'Automated Monday CEO Brief + 3-Mission PMF Climb delivers your #1 highest-ROI move every week.',
    },
    {
        num: '04',
        title: '1-Click Velodesk Studio vs. Manual Decks',
        legacy: 'Founders waste hours screenshotting metrics into Canva and slide decks every month.',
        velodesk: 'Export 16:9 Board Slides, 4:5 Social Milestone Cards (with Privacy Mode), Monthly Updates, and SHA-256 PMF Certificates in 1 click.',
    },
    {
        num: '05',
        title: 'Emerging & Global Stack Native',
        legacy: 'US-only analytics tools that ignore Paystack, Flutterwave, and WhatsApp commerce.',
        velodesk: '29 live read-only connectors spanning African & global payments, messaging, ads, CRM, and accounting in NGN, USD, EUR & GBP.',
    },
]

const PLAYBOOK = [
    {
        min: 'MINUTE 01',
        title: 'Unlock your 60-Second Baseline',
        copy: 'Answer 5 quick questions or drop a sales CSV right on Overview to see your composite PMF Score and Money Leak Radar immediately.',
    },
    {
        min: 'MINUTE 02',
        title: 'Connect 1–3 Read-Only Sources',
        copy: 'Pick a starter stack in Integrations (African SMB, SaaS, or E-Commerce). Velodesk never creates charges, transfers, or edits.',
    },
    {
        min: 'MINUTE 03',
        title: 'Audit Channel Payback in GTM Hub',
        copy: 'Inspect Day-60 retention, customer half-life, and M12 asymptote per channel — pause leaky spend and reallocate to winners.',
    },
    {
        min: 'MINUTE 04',
        title: 'Export a Board Slide in Velodesk Studio',
        copy: 'Generate a branded 16:9 slide or 4:5 LinkedIn/Instagram milestone card (toggle Privacy Mode to hide exact ₦/$ revenue).',
    },
    {
        min: 'MINUTE 05',
        title: 'Activate Your Monday 8 AM CEO Brief',
        copy: 'Receive your 3-bullet executive pulse every Monday morning — or share it with your team on WhatsApp in one tap.',
    },
]

const PAGE_SHELL =
    'relative bg-white border border-[#E2E8F0] rounded-[28px] overflow-hidden shadow-[0_24px_70px_-28px_rgba(15,23,42,0.16)] min-h-[820px] flex flex-col justify-between print:min-h-[97vh] print:rounded-none print:border-0 print:shadow-none print:break-after-page'

export default function VelodeskManualPage() {
    return (
        <div className="min-h-screen bg-[#ECEFF4] text-[#0F172A] selection:bg-indigo-600 selection:text-white">
            {/* Floating Control Bar (Hidden in PDF Print) */}
            <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 print:hidden">
                <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
                    <Link href="/" className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-lg bg-[#090D18] flex items-center justify-center p-1.5 shrink-0">
                            <img src="/velodesk (2).png" alt="Velodesk" className="w-full h-full object-contain" />
                        </span>
                        <span className="font-semibold text-sm tracking-tight text-[#0F172A]">
                            Velodesk <span className="text-slate-400 font-normal">· Official 6-Page Brochure</span>
                        </span>
                    </Link>
                    <div className="flex items-center gap-2.5">
                        <PrintManualButton />
                        <Link
                            href="/dashboard"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition"
                        >
                            Open Workspace
                            <ArrowRight size={13} />
                        </Link>
                    </div>
                </div>
            </header>

            <main className="max-w-[920px] mx-auto px-4 sm:px-6 py-10 space-y-10 print:max-w-none print:p-0 print:space-y-0">
                {/* ============================================================
                    PAGE 01 — ARCHITECTURAL COVER PAGE (Logo at Extreme Right)
                    ============================================================ */}
                <section className="relative rounded-[28px] bg-[#070B16] text-white overflow-hidden shadow-[0_32px_90px_-24px_rgba(7,11,22,0.55)] min-h-[860px] flex flex-col justify-between print:min-h-[97vh] print:rounded-none print:shadow-none print:break-after-page">
                    {/* Top Spectral Accent */}
                    <div className="h-2 w-full bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400" />

                    {/* Architectural Grid & Atmospheric Glows */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-[0.06]"
                        style={{
                            backgroundImage:
                                'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
                            backgroundSize: '44px 44px',
                        }}
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-24 -right-20 w-[440px] h-[440px] rounded-full bg-indigo-500/25 blur-[130px]"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-12 -left-24 w-[380px] h-[380px] rounded-full bg-sky-500/15 blur-[120px]"
                    />

                    {/* Cover Header: Left Edition Tag · Velodesk Logo at Extreme Right */}
                    <div className="relative z-10 px-10 md:px-14 pt-11 flex items-start justify-between gap-6">
                        <div>
                            <div className="font-mono text-[11px] uppercase tracking-[0.26em] text-indigo-300">
                                Founder&apos;s Operating Manual
                            </div>
                            <div className="font-mono text-[11px] text-slate-400 mt-1">
                                Edition 01 · 2027 · Crelligent Ecosystem
                            </div>
                        </div>

                        {/* Velodesk Logo — Extreme Right */}
                        <div className="flex items-center gap-3.5 shrink-0">
                            <div className="text-right">
                                <div className="text-base font-bold tracking-[0.22em] uppercase text-white leading-none">
                                    Velodesk
                                </div>
                                <div className="font-mono text-[9px] uppercase tracking-[0.26em] text-slate-400 mt-1">
                                    By Crelligent
                                </div>
                            </div>
                            <div className="w-14 h-14 rounded-2xl bg-white/[0.06] border border-white/15 flex items-center justify-center p-2.5 shadow-lg">
                                <img
                                    src="/velodesk (2).png"
                                    alt="Velodesk Logo"
                                    className="w-full h-full object-contain"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Cover Centerpiece: Editorial Typography + Custom 7-Signal Orbital Graphic */}
                    <div className="relative z-10 px-10 md:px-14 py-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                        <div className="md:col-span-7 space-y-6">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/15 font-mono text-[10px] uppercase tracking-[0.22em] text-sky-300">
                                PMF Intelligence · GTM Engine · Studio
                            </div>
                            <h1 className="text-4xl sm:text-5xl md:text-[54px] font-semibold tracking-[-0.03em] leading-[1.03] text-white">
                                Know what&apos;s{' '}
                                <span className="font-instrument italic font-normal bg-gradient-to-r from-indigo-300 via-sky-300 to-emerald-300 bg-clip-text text-transparent">
                                    actually
                                </span>{' '}
                                growing your business.
                            </h1>
                            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-md font-light">
                                Stop funding leaky ad channels, catch customer churn weeks early, and turn your real payment, product, and acquisition telemetry into one unmistakable weekly scoreboard.
                            </p>
                        </div>

                        {/* Custom Editorial Orbital Vector Art */}
                        <div className="md:col-span-5 flex items-center justify-center">
                            <svg
                                viewBox="0 0 320 320"
                                className="w-64 h-64 sm:w-72 sm:h-72"
                                role="img"
                                aria-label="Velodesk 7-Signal Orbital Architecture"
                            >
                                <defs>
                                    <linearGradient id="orbRing" x1="0%" y1="0%" x2="100%" y2="100%">
                                        <stop offset="0%" stopColor="#818CF8" />
                                        <stop offset="50%" stopColor="#38BDF8" />
                                        <stop offset="100%" stopColor="#34D399" />
                                    </linearGradient>
                                    <radialGradient id="orbCore" cx="50%" cy="50%" r="50%">
                                        <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.45" />
                                        <stop offset="100%" stopColor="#070B16" stopOpacity="0" />
                                    </radialGradient>
                                </defs>
                                <circle cx="160" cy="160" r="142" fill="url(#orbCore)" />
                                <circle cx="160" cy="160" r="134" fill="none" stroke="rgba(255,255,255,0.10)" strokeDasharray="3 5" />
                                <circle cx="160" cy="160" r="102" fill="none" stroke="rgba(255,255,255,0.14)" />
                                <circle cx="160" cy="160" r="70" fill="none" stroke="url(#orbRing)" strokeWidth="2.5" strokeDasharray="310 130" />
                                {/* 7 Signal Nodes */}
                                {[
                                    { cx: 160, cy: 26, c: '#818CF8', l: 'RET' },
                                    { cx: 274, cy: 95, c: '#38BDF8', l: 'REV' },
                                    { cx: 288, cy: 205, c: '#34D399', l: 'NPS' },
                                    { cx: 215, cy: 284, c: '#A78BFA', l: 'ENG' },
                                    { cx: 105, cy: 284, c: '#FBBF24', l: 'TTV' },
                                    { cx: 32, cy: 205, c: '#22D3EE', l: 'EXP' },
                                    { cx: 46, cy: 95, c: '#F472B6', l: 'REF' },
                                ].map((n) => (
                                    <g key={n.l}>
                                        <line x1="160" y1="160" x2={n.cx} y2={n.cy} stroke="rgba(255,255,255,0.08)" />
                                        <circle cx={n.cx} cy={n.cy} r="13" fill="#0F172A" stroke={n.c} strokeWidth="2" />
                                        <text x={n.cx} y={n.cy + 3} textAnchor="middle" fill="#E2E8F0" fontSize="7.5" fontFamily="monospace" fontWeight="700">
                                            {n.l}
                                        </text>
                                    </g>
                                ))}
                                {/* Center Score Seal */}
                                <circle cx="160" cy="160" r="46" fill="#0D1326" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
                                <text x="160" y="155" textAnchor="middle" fill="#FFFFFF" fontSize="28" fontWeight="700" fontFamily="system-ui">
                                    84
                                </text>
                                <text x="160" y="174" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="monospace" letterSpacing="2">
                                    PMF SCORE
                                </text>
                            </svg>
                        </div>
                    </div>

                    {/* Cover Footer Band */}
                    <div className="relative z-10 px-10 md:px-14 py-8 bg-white/[0.03] border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                        <div className="flex flex-wrap items-center gap-6 text-slate-300">
                            <span className="inline-flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                100% Read-Only &amp; Encrypted
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-indigo-400" />
                                29 Live Connectors
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-sky-400" />
                                60-Second Instant Diagnosis
                            </span>
                        </div>
                        <div className="font-mono text-[11px] text-slate-400">
                            velodesk.crelligent.com · PAGE 01
                        </div>
                    </div>
                </section>

                {/* ============================================================
                    PAGE 02 — THE THESIS & LIVE PRODUCT PREVIEW
                    ============================================================ */}
                <section className={PAGE_SHELL}>
                    <div className="px-10 md:px-14 pt-10 flex items-center justify-between border-b border-slate-100 pb-5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-indigo-600 font-semibold">
                            01 · The Velodesk Thesis
                        </span>
                        <span className="font-mono text-[10px] text-slate-400">VELODESK FOUNDER&apos;S MANUAL · 02</span>
                    </div>

                    <div className="px-10 md:px-14 py-8 space-y-8 flex-1">
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                            <div className="md:col-span-7 space-y-4">
                                <h2 className="text-3xl font-semibold tracking-tight text-[#0F172A] leading-tight">
                                    Most businesses don&apos;t fail from lack of effort. They fail from scaling channels that leak.
                                </h2>
                                <p className="text-sm text-slate-600 leading-relaxed">
                                    Founders juggle Paystack, Stripe, Meta Ads, WhatsApp, Shopify, and spreadsheets — yet still can&apos;t answer three simple questions on a Monday morning: <strong>Are customers staying? Which ad channel is actually profitable at Day 60? What is our #1 move this week?</strong>
                                </p>
                                <p className="text-sm text-slate-600 leading-relaxed">
                                    Velodesk unifies both sides of real traction — <strong>Product-Market Fit (PMF)</strong> and <strong>Go-to-Market (GTM)</strong> — so bootstrapped businesses stop cash leaks and venture-backed startups carry unshakeable proof into every investor room.
                                </p>
                            </div>

                            {/* Pull-Quote Architecture Box */}
                            <div className="md:col-span-5 rounded-2xl bg-[#F7F8FA] border border-slate-200 p-6 space-y-4">
                                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-indigo-600 font-semibold">
                                    Closed-Loop Operating System
                                </div>
                                <div className="space-y-3 text-xs">
                                    {[
                                        { step: '1. Measure', desc: '7 weighted PMF signals + GTM channel payback from live tools or CSV.' },
                                        { step: '2. Predict', desc: 'OLS 90-day trajectory, cohort half-life, and exact cash leak radar.' },
                                        { step: '3. Act Weekly', desc: '3 ranked weekly missions + automated Monday 8 AM CEO Brief.' },
                                        { step: '4. Prove', desc: '1-click Velodesk Studio slides, social cards & SHA-256 certificates.' },
                                    ].map((item) => (
                                        <div key={item.step} className="flex items-start gap-2.5">
                                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-1.5 shrink-0" />
                                            <div>
                                                <strong className="text-[#0F172A]">{item.step}:</strong>{' '}
                                                <span className="text-slate-600">{item.desc}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Framed Product Screenshot */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
                                    Inside the Executive Command Center
                                </span>
                                <span className="text-[11px] text-slate-400">Porcelain Daylight &amp; Obsidian Modes</span>
                            </div>
                            <div className="rounded-2xl border border-slate-200 bg-[#070B16] p-2.5 shadow-lg overflow-hidden">
                                <img
                                    src="/velodesk-dashboard-sample.webp"
                                    alt="Velodesk Executive Dashboard Preview"
                                    className="w-full h-auto rounded-xl"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="px-10 md:px-14 py-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                        <span>CRELLIGENT INTELLIGENCE ECOSYSTEM</span>
                        <span>PAGE 02 / 06</span>
                    </div>
                </section>

                {/* ============================================================
                    PAGE 03 — THE 7 SIGNALS & PREDICTIVE DATA SCIENCE
                    ============================================================ */}
                <section className={PAGE_SHELL}>
                    <div className="px-10 md:px-14 pt-10 flex items-center justify-between border-b border-slate-100 pb-5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-indigo-600 font-semibold">
                            02 · The 7-Signal Architecture &amp; Predictive Engine
                        </span>
                        <span className="font-mono text-[10px] text-slate-400">VELODESK FOUNDER&apos;S MANUAL · 03</span>
                    </div>

                    <div className="px-10 md:px-14 py-8 space-y-8 flex-1">
                        <div>
                            <h2 className="text-3xl font-semibold tracking-tight text-[#0F172A]">
                                Seven weighted signals. Zero guesswork.
                            </h2>
                            <p className="text-sm text-slate-600 mt-2 max-w-2xl leading-relaxed">
                                Every signal is normalized 0–100 and weighted by its true impact on durable business survival. Missing signals are never faked — Velodesk transparently scores what is verified and flags what to connect next.
                            </p>
                        </div>

                        {/* Architectural Weighted Signal Infographic */}
                        <div className="rounded-2xl bg-[#F7F8FA] border border-slate-200 p-6 space-y-4">
                            {SIGNALS.map((sig) => (
                                <div key={sig.name} className="grid grid-cols-12 gap-3 items-center">
                                    <div className="col-span-4 sm:col-span-3">
                                        <div className="text-xs font-semibold text-[#0F172A]">{sig.name}</div>
                                        <div className="text-[10px] text-slate-500 hidden sm:block truncate">{sig.note}</div>
                                    </div>
                                    <div className="col-span-6 sm:col-span-7">
                                        <div className="h-3 rounded-full bg-slate-200/80 overflow-hidden">
                                            <div
                                                className="h-full rounded-full"
                                                style={{ width: `${sig.weight * 3.6}%`, backgroundColor: sig.color }}
                                            />
                                        </div>
                                    </div>
                                    <div className="col-span-2 text-right font-mono text-xs font-bold text-[#0F172A] tabular-nums">
                                        {sig.weight}%
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* 3 Data Science Pillars */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {[
                                {
                                    tag: 'OLS REGRESSION',
                                    title: '90-Day PMF Forecast',
                                    copy: 'Computes monthly velocity, R² fit, confidence margins, and exact months to reach Strong PMF (80+).',
                                },
                                {
                                    tag: 'EXPONENTIAL DECAY',
                                    title: 'Customer Half-Life',
                                    copy: 'Models each GTM channel’s M12 retention asymptote so you know which buyers compound vs. fade.',
                                },
                                {
                                    tag: 'SIGNAL ELASTICITY',
                                    title: '#1 Highest-ROI Lever',
                                    copy: 'Calculates exact PMF lift per +10 pt gain and powers an interactive What-If Simulator before you spend.',
                                },
                            ].map((card) => (
                                <div key={card.title} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
                                    <div className="font-mono text-[10px] font-bold tracking-widest text-indigo-600">
                                        {card.tag}
                                    </div>
                                    <h3 className="text-sm font-semibold text-[#0F172A]">{card.title}</h3>
                                    <p className="text-xs text-slate-600 leading-relaxed">{card.copy}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="px-10 md:px-14 py-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                        <span>PMF SCORING &amp; DATA SCIENCE</span>
                        <span>PAGE 03 / 06</span>
                    </div>
                </section>

                {/* ============================================================
                    PAGE 04 — HOW VELODESK IS DIFFERENT + 29 LIVE INTEGRATIONS
                    ============================================================ */}
                <section className={PAGE_SHELL}>
                    <div className="px-10 md:px-14 pt-10 flex items-center justify-between border-b border-slate-100 pb-5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-indigo-600 font-semibold">
                            03 · Differentiation &amp; Ecosystem Stack
                        </span>
                        <span className="font-mono text-[10px] text-slate-400">VELODESK FOUNDER&apos;S MANUAL · 04</span>
                    </div>

                    <div className="px-10 md:px-14 py-8 space-y-8 flex-1">
                        <div>
                            <h2 className="text-3xl font-semibold tracking-tight text-[#0F172A]">
                                Why founders switch to Velodesk
                            </h2>
                        </div>

                        {/* Swiss-Grid Comparison */}
                        <div className="divide-y divide-slate-200 border-y border-slate-200">
                            {COMPARISON.map((row) => (
                                <div key={row.num} className="py-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                                    <div className="md:col-span-4 flex items-start gap-2.5">
                                        <span className="font-mono text-[11px] font-bold text-indigo-600 mt-0.5">
                                            {row.num}
                                        </span>
                                        <span className="text-xs font-semibold text-[#0F172A]">{row.title}</span>
                                    </div>
                                    <div className="md:col-span-4 text-xs text-slate-500 leading-relaxed">
                                        <span className="block text-[9px] font-mono uppercase text-slate-400 mb-0.5">
                                            Ordinary Tools
                                        </span>
                                        {row.legacy}
                                    </div>
                                    <div className="md:col-span-4 text-xs text-[#0F172A] font-medium leading-relaxed flex items-start gap-2">
                                        <CheckCircle2 size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                                        <span>{row.velodesk}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Real Brand Logos Specimen Grid */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500 font-semibold">
                                    29 Live Read-Only Connectors (Highlights)
                                </span>
                                <span className="text-[11px] text-emerald-700 font-medium">
                                    + 17 more inside Integrations Hub
                                </span>
                            </div>
                            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                                {SHOWCASE_LOGOS.map((logo) => (
                                    <div
                                        key={logo.name}
                                        className="rounded-xl bg-[#F7F8FA] border border-slate-200 p-3 flex flex-col items-center justify-center gap-2 text-center"
                                    >
                                        <img
                                            src={logo.src}
                                            alt={logo.name}
                                            className="w-7 h-7 object-contain"
                                        />
                                        <span className="text-[10px] font-medium text-slate-700 truncate w-full">
                                            {logo.name}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="px-10 md:px-14 py-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                        <span>VELODESK VS. LEGACY ANALYTICS</span>
                        <span>PAGE 04 / 06</span>
                    </div>
                </section>

                {/* ============================================================
                    PAGE 05 — YOUR FIRST 5 MINUTES & THE MONDAY BRIEF
                    ============================================================ */}
                <section className={PAGE_SHELL}>
                    <div className="px-10 md:px-14 pt-10 flex items-center justify-between border-b border-slate-100 pb-5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-indigo-600 font-semibold">
                            04 · Quick-Start Playbook &amp; Weekly Cadence
                        </span>
                        <span className="font-mono text-[10px] text-slate-400">VELODESK FOUNDER&apos;S MANUAL · 05</span>
                    </div>

                    <div className="px-10 md:px-14 py-8 space-y-8 flex-1">
                        <div>
                            <h2 className="text-3xl font-semibold tracking-tight text-[#0F172A]">
                                Your first 5 minutes on Velodesk
                            </h2>
                            <p className="text-sm text-slate-600 mt-1.5">
                                Designed so non-technical founders and engineering teams alike hit clarity immediately.
                            </p>
                        </div>

                        {/* 5-Step Editorial Timeline */}
                        <div className="space-y-3">
                            {PLAYBOOK.map((item) => (
                                <div
                                    key={item.min}
                                    className="rounded-2xl bg-[#F7F8FA] border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5"
                                >
                                    <span className="px-3 py-1.5 rounded-lg bg-[#090D18] text-white font-mono text-[10px] font-bold tracking-widest shrink-0 self-start">
                                        {item.min}
                                    </span>
                                    <div>
                                        <h3 className="text-sm font-semibold text-[#0F172A]">{item.title}</h3>
                                        <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{item.copy}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Visual Preview of the Monday 8 AM CEO Brief */}
                        <div className="rounded-2xl bg-[#090D18] text-white p-6 space-y-3">
                            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-indigo-300">
                                <span>Sample · Automated Monday 8:00 AM CEO Brief</span>
                                <span className="text-emerald-400">Email + WhatsApp Ready</span>
                            </div>
                            <div className="text-sm font-semibold text-white">
                                Good morning Founder — here are the 3 things that matter this week:
                            </div>
                            <ul className="space-y-1.5 text-xs text-slate-300">
                                <li>• <strong className="text-white">PMF Pulse:</strong> 72/100 (+4 pts) · 90-day trajectory: 81/100 (Strong PMF).</li>
                                <li>• <strong className="text-white">Money Leak Alert:</strong> Paid Social Broad retains 22% at Day 60 — pausing saves ₦273k/mo.</li>
                                <li>• <strong className="text-white">#1 Highest-ROI Move:</strong> Follow up with 10 repeat buyers due for reorder (+2.5 PMF pts).</li>
                            </ul>
                        </div>
                    </div>

                    <div className="px-10 md:px-14 py-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                        <span>ONBOARDING &amp; WEEKLY HABIT</span>
                        <span>PAGE 05 / 06</span>
                    </div>
                </section>

                {/* ============================================================
                    PAGE 06 — ARCHITECTURAL BACK COVER & COLOPHON
                    ============================================================ */}
                <section className="relative rounded-[28px] bg-[#070B16] text-white overflow-hidden shadow-[0_32px_90px_-24px_rgba(7,11,22,0.55)] min-h-[720px] flex flex-col justify-between print:min-h-[97vh] print:rounded-none print:shadow-none">
                    <div className="px-10 md:px-14 pt-12 flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-slate-400">
                            Security · Support · Colophon
                        </span>
                        <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/15 flex items-center justify-center p-2">
                            <img src="/velodesk (2).png" alt="Velodesk" className="w-full h-full object-contain" />
                        </div>
                    </div>

                    <div className="px-10 md:px-14 py-12 space-y-8 max-w-2xl">
                        <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400">
                            <ShieldCheck size={16} />
                            Read-Only Sovereignty Guarantee
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
                            Built for founders who refuse to fly blind.
                        </h2>
                        <p className="text-sm text-slate-300 leading-relaxed">
                            Your workspace telemetry is encrypted end-to-end, read-only across every integration, and revocable in a single click. Whether you are growing a profitable local business or raising your next institutional round, Velodesk stays in your corner every Monday.
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/10 text-xs">
                            <div>
                                <div className="font-mono text-[10px] uppercase tracking-widest text-slate-500 mb-1">
                                    Direct Founder Support
                                </div>
                                <div className="text-white font-medium">uche@crelligent.com</div>
                                <div className="text-slate-400 mt-0.5">Reply to any Velodesk email for onboarding help</div>
                            </div>
                            <div>
                                <div className="font-mono text-[10px] uppercase tracking-widest text-slate-500 mb-1">
                                    Platform &amp; Ecosystem
                                </div>
                                <div className="text-white font-medium">velodesk.crelligent.com</div>
                                <div className="text-slate-400 mt-0.5">Part of Crelligent Intelligence (crelligent.com)</div>
                            </div>
                        </div>

                        <div className="pt-2 print:hidden">
                            <Link
                                href="/dashboard"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition"
                            >
                                Launch My Velodesk Workspace
                                <ArrowRight size={14} />
                            </Link>
                        </div>
                    </div>

                    <div>
                        <div className="px-10 md:px-14 py-6 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-slate-500">
                            <span className="inline-flex items-center gap-1.5">
                                <Lock size={11} /> VELODESK BY CRELLIGENT
                            </span>
                            <span>PAGE 06 / 06</span>
                        </div>
                        <div className="h-2 w-full bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400" />
                    </div>
                </section>
            </main>
        </div>
    )
}
