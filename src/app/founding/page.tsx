import Link from 'next/link'
import { ArrowRight, CheckCircle2, Lock, Sparkles } from 'lucide-react'
import { createAdminClient } from '@/lib/supabase/admin'
import { getFoundingCohortSlots } from '@/lib/plans'
import { FOUNDING_COHORT_CODE } from '@/lib/perks'

export const dynamic = 'force-dynamic'

export const metadata = {
    title: 'Founding Cohort (10 Free Slots) | Velodesk',
    description:
        'Join 10 founding startups getting full complimentary access to Velodesk to measure product-market fit with real telemetry.',
    robots: { index: false, follow: false },
}

export default async function FoundingCohortPage() {
    const slots = await getFoundingCohortSlots(createAdminClient())
    const open = slots.remaining > 0

    return (
        <main className="min-h-screen bg-[#04060D] text-white flex flex-col items-center justify-center px-6 py-16">
            <div className="w-full max-w-2xl space-y-8">
                {/* Brand Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-6">
                    <Link href="/" className="text-sm font-semibold tracking-[0.2em] uppercase text-white/90 hover:text-white">
                        Velodesk
                    </Link>
                    <span className="text-xs font-mono text-emerald-400">
                        {open ? `${slots.remaining} of ${slots.maxSlots} free slots left` : `0 of ${slots.maxSlots} slots left`}
                    </span>
                </div>

                {/* Main Card */}
                <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-8 sm:p-10 space-y-6 shadow-2xl">
                    <div className="space-y-3">
                        <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-emerald-400">
                            Private Founder Validation Cohort
                        </p>
                        <h1 className="text-3xl sm:text-4xl font-light tracking-tight leading-tight text-white">
                            {open
                                ? 'Get full Velodesk access free — forever in our Founding 10.'
                                : 'All 10 Founding Cohort slots have been claimed.'}
                        </h1>
                        <p className="text-base text-zinc-300 font-light leading-relaxed">
                            {open
                                ? 'We are onboarding 10 early-stage founders to use Velodesk at zero cost while we sharpen our 7-signal PMF Score, Cohort DVR, and board reporting with real startup telemetry.'
                                : 'Our first 10 complimentary founding slots are full. You can still start a free 14-day trial with no credit card required.'}
                        </p>
                    </div>

                    {/* Live Slot Bar */}
                    <div className="rounded-xl bg-[#0B0E17] border border-white/10 p-4 space-y-2.5">
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-zinc-400">Founding Cohort Availability</span>
                            <span className="font-mono text-white">
                                {slots.claimed} / {slots.maxSlots} claimed
                            </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                            <div
                                className="h-full rounded-full bg-emerald-400 transition-all"
                                style={{ width: `${Math.min(100, Math.round((slots.claimed / slots.maxSlots) * 100))}%` }}
                            />
                        </div>
                    </div>

                    {/* What You Get / What We Ask */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                        <div className="space-y-3">
                            <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-400">What you get (Free)</h2>
                            <ul className="space-y-2.5 text-sm text-zinc-200">
                                {[
                                    'Full Startup Plan — zero subscription fee',
                                    'Unlimited PMF Score runs & integrations',
                                    'Cohort DVR & automated Board Reports',
                                    'Direct WhatsApp access to the founder',
                                ].map((item) => (
                                    <li key={item} className="flex items-start gap-2.5">
                                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="space-y-3">
                            <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-400">What we ask in return</h2>
                            <ul className="space-y-2.5 text-sm text-zinc-300">
                                {[
                                    'Connect at least 1–2 real tools (e.g. Paystack, Stripe, GA4, Mixpanel)',
                                    'Tell us honestly what is confusing or missing',
                                    'One 15-minute candid feedback call after 2 weeks',
                                ].map((item) => (
                                    <li key={item} className="flex items-start gap-2.5">
                                        <Sparkles className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* CTA */}
                    <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        {open ? (
                            <a
                                href={`/api/perks/claim?code=${FOUNDING_COHORT_CODE}`}
                                className="px-7 py-3.5 rounded-full bg-white hover:bg-zinc-100 text-[#04060D] font-medium text-sm tracking-wide inline-flex items-center justify-center gap-2 transition-colors"
                            >
                                Claim Your Free Founding Slot
                                <ArrowRight className="w-4 h-4" />
                            </a>
                        ) : (
                            <Link
                                href="/signup"
                                className="px-7 py-3.5 rounded-full bg-white hover:bg-zinc-100 text-[#04060D] font-medium text-sm tracking-wide inline-flex items-center justify-center gap-2 transition-colors"
                            >
                                <Lock className="w-4 h-4" />
                                Start Standard 14-Day Free Trial
                            </Link>
                        )}
                        <Link
                            href="/login"
                            className="px-6 py-3.5 rounded-full border border-white/15 hover:bg-white/[0.06] text-zinc-200 text-sm text-center transition-colors"
                        >
                            Already have an account? Sign in
                        </Link>
                    </div>
                </div>

                <p className="text-center text-xs text-zinc-500">
                    Invite-only link · Strictly capped at {slots.maxSlots} accounts · No credit card required
                </p>
            </div>
        </main>
    )
}
