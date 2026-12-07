'use client'

import { ArrowRight, ArrowUpRight, CheckCircle2, FileDown, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import { useScrollReveal } from '@/hooks/useScrollAnimations'
import { SIGNALS, bandFor } from './pmfModel'

// Sample values for the executive board report illustration.
const SAMPLE_SCORE = 68
const SAMPLE_ROWS: Record<string, { value: number | null; delta: string; source: string }> = {
  retention: { value: 74, delta: '+6', source: 'Mixpanel' },
  revenueGrowth: { value: 71, delta: '+4', source: 'Paystack' },
  nps: { value: 62, delta: '+2', source: 'Intercom' },
  engagement: { value: 66, delta: '+3', source: 'Mixpanel' },
  timeToValue: { value: 58, delta: '-1', source: 'Mixpanel' },
  expansion: { value: 70, delta: '+5', source: 'Stripe' },
  referral: { value: null, delta: '—', source: 'Not connected' },
}

const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep']
const TREND_POINTS = [
  { x: 0, y: 46, v: 52 },
  { x: 40, y: 41, v: 55 },
  { x: 80, y: 37, v: 58 },
  { x: 120, y: 27, v: 63 },
  { x: 160, y: 23, v: 65 },
  { x: 200, y: 12, v: 68 },
]

export default function ScoreDimensions() {
  const { ref: leftRef, isVisible: leftVisible } = useScrollReveal(0.15)
  const { ref: rightRef, isVisible: rightVisible } = useScrollReveal(0.15)
  const band = bandFor(SAMPLE_SCORE)

  const reveal = (visible: boolean, dx: number, delay = 0) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translateX(0)' : `translateX(${dx}px)`,
    transition: `opacity 0.9s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s, transform 0.9s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s`,
  })

  return (
    <section
      aria-labelledby="report-heading"
      className="relative bg-[#04060D] text-white py-28 md:py-36 overflow-hidden border-t border-white/5"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/2 h-[540px] w-[540px] -translate-y-1/2 rounded-full bg-[#7B61FF]/[0.07] blur-[150px]"
      />

      <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)] gap-14 lg:gap-16 items-center">
          {/* Executive Obsidian Board Dossier */}
          <div
            ref={leftRef}
            className="order-2 lg:order-1 relative motion-reduce:!opacity-100 motion-reduce:!transform-none"
            style={reveal(leftVisible, -50)}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[#7B61FF]/15 via-transparent to-[#38BDF8]/10 blur-2xl"
            />

            <figure className="relative overflow-hidden rounded-2xl border border-white/[0.12] bg-[#070912] shadow-[0_32px_90px_rgba(0,0,0,0.8)]">
              {/* Top specular hairline */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#A5B4FC]/60 to-transparent"
              />

              {/* Institutional Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-white/[0.02] px-5 py-4 sm:px-7">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-gradient-to-br from-[#7B61FF]/30 to-[#38BDF8]/20 font-orbitron text-xs font-bold text-white">
                    V
                  </div>
                  <div>
                    <div className="font-dm-mono text-[10px] uppercase tracking-[0.2em] text-white/85">
                      Quarterly Board Briefing · Q3 2026
                    </div>
                    <div className="font-dm-mono text-[10px] tracking-wider text-white/45">
                      Your Startup Inc. · Sample Report
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 font-dm-mono text-[10px] uppercase tracking-widest text-white/50">
                  <span className="inline-flex items-center gap-1.5 text-[#6EE7B7]">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    API Verified
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1 text-white/45">
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    PDF Ready
                  </span>
                </div>
              </div>

              {/* Hero KPI + Trajectory Band */}
              <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-6 border-b border-white/[0.08] px-5 py-6 sm:px-7">
                <div className="sm:border-r sm:border-white/[0.08] sm:pr-7">
                  <div className="font-dm-mono text-[10px] uppercase tracking-[0.18em] text-white/50">
                    Composite PMF Score
                  </div>
                  <div className="mt-1 flex items-baseline gap-2.5">
                    <span className="font-outfit text-6xl font-light leading-none tracking-tighter tabular-nums bg-gradient-to-r from-[#F5F4F0] via-[#C4B5FD] to-[#38BDF8] bg-clip-text text-transparent">
                      {SAMPLE_SCORE}
                    </span>
                    <span className="inline-flex items-center gap-0.5 font-dm-mono text-xs text-[#34D399]">
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      +16 pts
                    </span>
                  </div>
                  <div className="mt-2 font-dm-mono text-[11px] uppercase tracking-widest text-[#A5B4FC]">
                    {band.label} PMF · 6 of 7 signals
                  </div>
                </div>

                {/* 6-month executive trajectory chart */}
                <div className="flex flex-col justify-between">
                  <div className="mb-2 flex items-center justify-between font-dm-mono text-[10px] uppercase tracking-wider text-white/45">
                    <span>6-Month Trajectory</span>
                    <span className="text-white/70">52 → 68</span>
                  </div>
                  <svg
                    viewBox="0 0 200 56"
                    className="h-14 w-full overflow-visible"
                    role="img"
                    aria-label="Sample score trend rising from 52 in April to 68 in September"
                  >
                    <defs>
                      <linearGradient id="board-area" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#7B61FF" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#7B61FF" stopOpacity="0" />
                      </linearGradient>
                      <linearGradient id="board-line" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#7B61FF" />
                        <stop offset="100%" stopColor="#38BDF8" />
                      </linearGradient>
                    </defs>
                    <line x1="0" y1="14" x2="200" y2="14" stroke="white" strokeOpacity="0.06" strokeDasharray="2 3" />
                    <line x1="0" y1="34" x2="200" y2="34" stroke="white" strokeOpacity="0.06" strokeDasharray="2 3" />
                    <path
                      d="M0 46 L40 41 L80 37 L120 27 L160 23 L200 12 L200 56 L0 56 Z"
                      fill="url(#board-area)"
                    />
                    <path
                      d="M0 46 L40 41 L80 37 L120 27 L160 23 L200 12"
                      fill="none"
                      stroke="url(#board-line)"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    {TREND_POINTS.map((pt, idx) => (
                      <circle
                        key={pt.x}
                        cx={pt.x}
                        cy={pt.y}
                        r={idx === TREND_POINTS.length - 1 ? 3.5 : 2}
                        fill={idx === TREND_POINTS.length - 1 ? '#38BDF8' : '#0B0E1A'}
                        stroke="#7B61FF"
                        strokeWidth={idx === TREND_POINTS.length - 1 ? 0 : 1.2}
                      />
                    ))}
                  </svg>
                  <div className="mt-1.5 flex justify-between font-dm-mono text-[9px] uppercase tracking-wider text-white/35">
                    {MONTHS.map((m) => (
                      <span key={m}>{m}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* 7-Signal Attribution Table */}
              <div className="px-5 py-5 sm:px-7">
                <div className="mb-3 grid grid-cols-[minmax(0,7.5rem)_minmax(0,5.5rem)_1fr_3.5rem] items-center gap-3 font-dm-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                  <span>Signal</span>
                  <span className="hidden sm:inline">Source</span>
                  <span className="col-span-2 sm:col-span-1">Score</span>
                  <span className="text-right">QoQ</span>
                </div>
                <ul className="divide-y divide-white/[0.05]">
                  {SIGNALS.map((s) => {
                    const row = SAMPLE_ROWS[s.key]
                    const v = row?.value ?? null
                    const isPositive = row?.delta.startsWith('+')
                    return (
                      <li
                        key={s.key}
                        className="grid grid-cols-[minmax(0,7.5rem)_minmax(0,5.5rem)_1fr_3.5rem] items-center gap-3 py-2 text-xs"
                      >
                        <span className={v === null ? 'text-white/40' : 'text-white/85 font-light'}>{s.label}</span>
                        <span className="hidden sm:inline font-dm-mono text-[10px] text-white/40 truncate">
                          {row?.source}
                        </span>
                        <div className="col-span-2 sm:col-span-1 flex items-center gap-2.5">
                          <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                            {v !== null ? (
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#7B61FF] to-[#38BDF8]"
                                style={{ width: `${v}%` }}
                              />
                            ) : (
                              <div className="h-full w-full border-b border-dashed border-white/15" />
                            )}
                          </div>
                          <span className={`w-6 text-right font-dm-mono text-[11px] tabular-nums ${v === null ? 'text-white/35' : 'text-white/90'}`}>
                            {v ?? '—'}
                          </span>
                        </div>
                        <span
                          className={`text-right font-dm-mono text-[11px] tabular-nums ${
                            v === null ? 'text-white/30' : isPositive ? 'text-[#34D399]' : 'text-amber-300/80'
                          }`}
                        >
                          {row?.delta}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </div>

              {/* Executive Note Footer */}
              <figcaption className="border-t border-white/[0.08] bg-white/[0.02] px-5 py-4 sm:px-7">
                <p className="text-xs font-light leading-relaxed text-white/65">
                  <strong className="font-medium text-white/90">Executive note:</strong> Retention (+6) and Expansion (+5) drove Q3 momentum. Referral is excluded until connected—never estimated.
                </p>
              </figcaption>
            </figure>
          </div>

          {/* Right: Editorial Copy */}
          <div
            ref={rightRef}
            className="order-1 lg:order-2 motion-reduce:!opacity-100 motion-reduce:!transform-none"
            style={reveal(rightVisible, 50, 0.15)}
          >
            <div className="mb-4 inline-flex items-center gap-3 font-dm-mono text-[11px] uppercase tracking-[0.2em] text-[#8FA8F5]">
              <span className="h-px w-6 bg-white/20" aria-hidden="true" />
              05 · Board reports
            </div>
            <h2 id="report-heading" className="text-4xl md:text-5xl font-medium tracking-[-0.025em] leading-[1.08] mb-6">
              <span className="text-[#F5F4F0]">The only briefing your board</span>
              <br />
              <span className="font-instrument italic font-normal bg-gradient-to-r from-[#7B61FF] via-[#5B8DEF] to-[#38BDF8] bg-clip-text text-transparent">
                actually wants to read.
              </span>
            </h2>
            <p className="text-lg text-white/70 font-light leading-relaxed mb-8 max-w-xl">
              Export an institutional-grade PMF briefing straight from your live tools: composite score, 6-month trajectory, signal-by-signal attribution, and transparent data coverage.
            </p>

            <ul className="mb-10 space-y-3 text-sm font-light text-white/75">
              {[
                'Every metric tagged with its live API source',
                'Quarter-over-quarter deltas calculated automatically',
                'Missing signals marked clearly—never interpolated',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#38BDF8]" strokeWidth={1.75} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <Link href="/signup" className="inline-flex items-center gap-2 font-medium text-[#A9B8FF] hover:text-white transition group">
              Start free trial
              <ArrowRight size={18} aria-hidden="true" className="transform group-hover:translate-x-1 transition" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
