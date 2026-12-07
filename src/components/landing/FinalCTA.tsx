'use client'

import React from 'react'
import Link from 'next/link'
import WavyBackground from './WavyBackground'
import { PRIMARY_CTA, SECONDARY_CTA } from './ctaStyles'

export default function FinalCTA() {
  return (
    <section
      aria-labelledby="final-cta-heading"
      className="relative overflow-hidden border-t border-white/10 bg-[#04060D] py-28 md:py-36 text-center text-white"
    >
      {/* Subtle specular top hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#7B61FF]/50 to-transparent"
      />
      <WavyBackground opacity={0.45} offsetY="-55%" rotation={180} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7B61FF]/12 blur-[140px]"
      />

      <div className="relative z-10 mx-auto max-w-3xl px-4 md:px-6">
        <div className="mb-5 inline-flex items-center gap-3 font-dm-mono text-[11px] uppercase tracking-[0.2em] text-[#8FA8F5]">
          <span className="h-px w-6 bg-white/20" aria-hidden="true" />
          14-day free trial
          <span className="h-px w-6 bg-white/20" aria-hidden="true" />
        </div>

        <h2
          id="final-cta-heading"
          className="mb-6 text-4xl font-medium leading-[1.06] tracking-[-0.03em] md:text-6xl"
        >
          <span className="text-[#F5F4F0]">See your real </span>
          <span className="bg-gradient-to-r from-[#7B61FF] via-[#5B8DEF] to-[#38BDF8] bg-clip-text font-instrument font-normal italic text-transparent pr-1">
            PMF Score.
          </span>
        </h2>

        <p className="mx-auto mb-10 max-w-xl text-lg font-light leading-relaxed text-white/70">
          Connect Paystack, Stripe, or Mixpanel in minutes and get a live score built from your actual data—not spreadsheets.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          <Link href="/signup" className={`${PRIMARY_CTA} px-8 py-4 text-base shadow-[0_0_32px_rgba(123,97,255,0.35)]`}>
            Start free trial
          </Link>
          <Link href="/pricing" className={`${SECONDARY_CTA} px-8 py-4 text-base`}>
            See pricing
          </Link>
        </div>

        <p className="mt-6 font-dm-mono text-[11px] uppercase tracking-[0.16em] text-white/45">
          No credit card required · Disconnect any tool anytime
        </p>
      </div>
    </section>
  )
}
