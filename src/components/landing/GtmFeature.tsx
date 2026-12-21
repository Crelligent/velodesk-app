'use client'

import Link from 'next/link'
import { ArrowRight, Target, TrendingUp, Users, Sparkles } from 'lucide-react'

const SAMPLE_CHANNELS = [
  { name: 'WhatsApp & Founder Referrals', cac: '₦4,200', d60: '74%', verdict: 'Scale', tone: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  { name: 'Organic Content & LinkedIn', cac: '₦11,500', d60: '58%', verdict: 'Expand', tone: 'bg-blue-50 text-blue-800 border-blue-200' },
  { name: 'Paid Social Ads (Broad)', cac: '₦38,000', d60: '19%', verdict: 'Pause / Fix', tone: 'bg-amber-50 text-amber-800 border-amber-200' },
]

export default function GtmFeature() {
  return (
    <section
      id="gtm-intelligence"
      className="relative bg-[#FAF9F6] text-[#0B0B0C] py-24 md:py-32 px-4 md:px-8 border-y border-black/[0.06] scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left: PMF <-> GTM Closed-Loop Story */}
          <div className="lg:col-span-6 space-y-6">
            <p className="font-dm-mono text-[11px] uppercase tracking-[0.22em] text-[#5B4BDB]">
              Go-to-Market Intelligence
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium tracking-[-0.025em] leading-[1.08] text-[#0B0B0C]">
              PMF proves it works.{' '}
              <span className="font-instrument italic font-normal text-[#5B4BDB]">GTM proves it scales.</span>
            </h2>
            <p className="text-base md:text-lg text-zinc-600 font-light leading-relaxed">
              Built for everyday operating continuity — not just fundraising seasons. Whether you&apos;re a bootstrapped
              business or a VC-backed startup, Velodesk links every acquisition channel directly to Day-60 retention,
              spots cash leaks early, and delivers your #1 weekly growth move every Monday morning.
            </p>

            <div className="space-y-4 pt-2">
              {[
                {
                  icon: Target,
                  title: 'Stop Ad Waste (Channel-to-Retention Matrix)',
                  body: 'See which channels bring repeat buyers vs. one-time churners — pause leaky spend and recover cash immediately.',
                },
                {
                  icon: Users,
                  title: 'Catch Churn Early & Simulate Before Spending',
                  body: 'Model 90-day PMF trajectories, customer half-life, and what-if scenarios before doubling ad budgets or hiring.',
                },
                {
                  icon: Sparkles,
                  title: 'Monday 8 AM CEO Brief & 3-Mission Climb',
                  body: 'Align founders and teams around 3 ranked weekly moves tied to your highest-ROI lever — with verified investor proof always one click away.',
                },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <div key={item.title} className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-white border border-black/10 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                      <Icon className="w-4 h-4 text-[#0B0B0C]" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[#0B0B0C]">{item.title}</h3>
                      <p className="text-sm text-zinc-600 leading-relaxed mt-0.5">{item.body}</p>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="pt-2">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0B0B0C] hover:bg-zinc-800 text-white text-sm font-medium transition-colors"
              >
                Score your PMF &amp; GTM free
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right: Crisp Daylight GTM Channel Efficiency Preview Card */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-white border border-black/10 shadow-[0_24px_70px_-20px_rgba(11,11,12,0.12)] p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-black/[0.06] pb-4">
                <div>
                  <p className="font-dm-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                    Velodesk GTM Engine
                  </p>
                  <h3 className="text-lg font-semibold text-[#0B0B0C] mt-0.5">Channel-to-Retention Matrix</h3>
                </div>
                <span className="font-dm-mono text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-md bg-zinc-100 text-zinc-600 border border-zinc-200">
                  Sample data
                </span>
              </div>

              <div className="space-y-3">
                {SAMPLE_CHANNELS.map((ch) => (
                  <div
                    key={ch.name}
                    className="rounded-2xl border border-black/[0.07] bg-[#FAF9F6] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#0B0B0C]">{ch.name}</p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-zinc-600 font-dm-mono">
                        <span>CAC: {ch.cac}</span>
                        <span>Day-60 Ret: {ch.d60}</span>
                      </div>
                    </div>
                    <span className={`self-start sm:self-center text-[11px] font-semibold px-3 py-1 rounded-full border ${ch.tone}`}>
                      {ch.verdict}
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-[#0B0B0C] text-white p-5 flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                  <TrendingUp className="w-4 h-4 text-[#A5B4FC]" />
                </div>
                <div className="text-xs leading-relaxed text-zinc-300">
                  <p className="font-semibold text-white mb-1">AI GTM Insight</p>
                  WhatsApp &amp; Founder Referrals retain <strong className="text-white">3.9× longer</strong> than broad paid
                  ads at <strong className="text-white">1/9th the CAC</strong>. Reallocating 40% of ad spend to referral
                  incentives projects a <strong className="text-emerald-400">+11 pt GTM Score lift</strong>.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
