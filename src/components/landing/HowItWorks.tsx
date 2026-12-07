'use client'

import { Database, GitMerge, LineChart } from 'lucide-react'
import { useScrollReveal } from '@/hooks/useScrollAnimations'
import ConnectToolsVisual from './ConnectToolsVisual'
import SignalWeightsVisual from './SignalWeightsVisual'
import ScoreGaugeVisual from './ScoreGaugeVisual'

export default function HowItWorks() {
  const { ref: sectionRef, isVisible: sectionVisible } = useScrollReveal(0.1)
  const { ref: card1Ref, isVisible: card1Visible } = useScrollReveal(0.2)
  const { ref: card2Ref, isVisible: card2Visible } = useScrollReveal(0.2)
  const { ref: card3Ref, isVisible: card3Visible } = useScrollReveal(0.2)

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="relative bg-[#FAF9F6] text-[#111318] py-24 md:py-28 overflow-hidden border-t border-[#E6E4DD]"
      style={{
        opacity: sectionVisible ? 1 : 0,
        transform: sectionVisible ? 'scale(1)' : 'scale(0.98)',
        transition: 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="mb-5 inline-flex items-center gap-3 font-dm-mono text-[11px] uppercase tracking-[0.2em] text-[#4338CA]">
            <span className="h-px w-6 bg-[#111318]/20" aria-hidden="true" />
            01 · The engine
            <span className="h-px w-6 bg-[#111318]/20" aria-hidden="true" />
          </div>
          <h2 className="text-4xl md:text-6xl font-medium tracking-[-0.025em] leading-[1.08] mb-6">
            <span className="text-[#111318]">We don&apos;t just count users.</span><br />
            <span className="font-instrument italic font-normal text-[#4338CA]">We weigh seven signals.</span>
          </h2>
          <p className="text-lg text-[#525866] font-light leading-relaxed">
            Most dashboards give you raw data and leave the maths to you. Velodesk scores seven signals, from retention to referrals, using only data you&apos;ve connected.
          </p>
        </div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Row 1 — Card 1: Connect (1 col) */}
          <div
            ref={card1Ref}
            className="p-8 rounded-3xl bg-white border border-[#E5E3DC] relative overflow-hidden group md:col-span-1 shadow-[0_12px_40px_rgba(17,19,24,0.05)] isolate z-20 flex flex-col"
            style={{
              opacity: card1Visible ? 1 : 0,
              transform: card1Visible ? 'translateY(0)' : 'translateY(40px)',
              transition: 'opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1) 0ms, transform 0.7s cubic-bezier(0.16, 1, 0.3, 1) 0ms',
            }}
          >
            <div className="w-12 h-12 rounded-xl bg-[#FAF9F6] border border-[#E5E3DC] flex items-center justify-center mb-6">
              <Database className="text-[#4338CA]" size={22} strokeWidth={1.5} />
            </div>
            <h3 className="text-2xl font-medium tracking-tight text-[#111318] mb-3">1. Connect your tools</h3>
            <p className="text-sm text-[#525866] font-light leading-relaxed mb-6">
              We read your payments, product analytics and support data from the tools you already use. No CSV uploads, no spreadsheets.
            </p>
            {/* Dark obsidian visual inset */}
            <div className="w-full md:flex-1 rounded-2xl bg-[#070912] border border-white/10 overflow-hidden flex text-white shadow-inner">
              <ConnectToolsVisual />
            </div>
          </div>

          {/* Row 1 — Card 2: PMF engine (2 cols) */}
          <div
            ref={card2Ref}
            className="p-8 rounded-3xl bg-white border border-[#E5E3DC] relative overflow-hidden group md:col-span-2 md:row-span-1 shadow-[0_12px_40px_rgba(17,19,24,0.05)] isolate z-20"
            style={{
              opacity: card2Visible ? 1 : 0,
              transform: card2Visible ? 'translateY(0)' : 'translateY(40px)',
              transition: 'opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1) 120ms, transform 0.7s cubic-bezier(0.16, 1, 0.3, 1) 120ms',
            }}
          >
            <div className="relative z-10">
              <div className="w-12 h-12 rounded-xl bg-[#EEF2FF] border border-[#C7D2FE]/60 flex items-center justify-center mb-6">
                <GitMerge className="text-[#4338CA]" size={22} strokeWidth={1.5} />
              </div>
              <h3 className="text-2xl font-medium tracking-tight mb-3 text-[#111318]">2. The PMF engine</h3>
              <p className="text-sm text-[#525866] font-light leading-relaxed mb-6 max-w-lg">
                Each signal has a fixed, published weight. Vanity metrics like page views don&apos;t count.
              </p>
              <div className="rounded-2xl bg-[#070912] border border-white/10 p-5 text-white shadow-inner">
                <SignalWeightsVisual />
              </div>
            </div>
          </div>

          {/* Row 2 — Card 3: Score (full width) */}
          <div
            ref={card3Ref}
            className="p-8 rounded-3xl bg-white border border-[#E5E3DC] relative overflow-hidden group md:col-span-3 shadow-[0_12px_40px_rgba(17,19,24,0.05)] isolate z-20"
            style={{
              opacity: card3Visible ? 1 : 0,
              transform: card3Visible ? 'translateY(0)' : 'translateY(40px)',
              transition: 'opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1) 240ms, transform 0.7s cubic-bezier(0.16, 1, 0.3, 1) 240ms',
            }}
          >
            <div className="flex flex-col md:flex-row md:items-center gap-8">
              {/* Text left */}
              <div className="md:w-1/2">
                <div className="w-12 h-12 rounded-xl bg-[#FAF9F6] border border-[#E5E3DC] flex items-center justify-center mb-6">
                  <LineChart className="text-[#4338CA]" size={22} strokeWidth={1.5} />
                </div>
                <h3 className="text-2xl font-medium tracking-tight text-[#111318] mb-3">3. Your PMF Score</h3>
                <p className="text-sm text-[#525866] font-light leading-relaxed">
                  One number from 0 to 100, with the band it falls in and the signals behind it. It updates as your connected data changes.
                </p>
              </div>
              <div className="md:w-1/2 rounded-2xl bg-[#070912] border border-white/10 p-5 text-white shadow-inner">
                <ScoreGaugeVisual />
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  )
}
