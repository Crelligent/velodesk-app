'use client'

import React, { useState } from 'react'
import { Check, Copy, Download, ShieldCheck, Share2, X } from 'lucide-react'

interface TractionCardModalProps {
    open: boolean
    onClose: () => void
    workspaceName: string
    score: number
    stageLabel: string
    forecast90d: number
    signalsUsed: number
    signalsTotal: number
    verifiedLive: boolean
    topStrength: string
}

export function TractionCardModal({
    open,
    onClose,
    workspaceName,
    score,
    stageLabel,
    forecast90d,
    signalsUsed,
    signalsTotal,
    verifiedLive,
    topStrength,
}: TractionCardModalProps) {
    const [copied, setCopied] = useState(false)

    if (!open) return null

    const shareText = `${workspaceName} just hit a ${Math.round(score)}/100 PMF Score (${stageLabel}) on Velodesk — 90-day trajectory: ${Math.round(forecast90d)}/100. Strongest signal: ${topStrength}. Tracked via velodesk.crelligent.com`

    function copyCaption() {
        navigator.clipboard?.writeText(shareText).then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 2200)
        })
    }

    function downloadPng() {
        const canvas = document.createElement('canvas')
        canvas.width = 1200
        canvas.height = 630
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        // Background
        const grad = ctx.createLinearGradient(0, 0, 1200, 630)
        grad.addColorStop(0, '#0B1020')
        grad.addColorStop(1, '#141B34')
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, 1200, 630)

        // Subtle accent glow
        const glow = ctx.createRadialGradient(980, 120, 20, 980, 120, 420)
        glow.addColorStop(0, 'rgba(99, 102, 241, 0.35)')
        glow.addColorStop(1, 'rgba(99, 102, 241, 0)')
        ctx.fillStyle = glow
        ctx.fillRect(0, 0, 1200, 630)

        // Border frame
        ctx.strokeStyle = 'rgba(255,255,255,0.12)'
        ctx.lineWidth = 2
        ctx.strokeRect(36, 36, 1128, 558)

        // Brand header
        ctx.fillStyle = '#818CF8'
        ctx.font = '600 18px system-ui, -apple-system, sans-serif'
        ctx.fillText('VELODESK  ·  TRACTION CARD', 80, 102)

        // Verification badge
        ctx.fillStyle = verifiedLive ? '#10B981' : '#F59E0B'
        ctx.font = '600 16px system-ui, -apple-system, sans-serif'
        ctx.fillText(
            verifiedLive ? '● VERIFIED LIVE TELEMETRY' : '● BASELINE SNAPSHOT',
            860,
            102
        )

        // Workspace name
        ctx.fillStyle = '#FFFFFF'
        ctx.font = '700 44px system-ui, -apple-system, sans-serif'
        ctx.fillText(workspaceName.slice(0, 32), 80, 185)

        // Giant PMF Score
        ctx.fillStyle = '#38BDF8'
        ctx.font = '700 132px system-ui, -apple-system, sans-serif'
        ctx.fillText(`${Math.round(score)}`, 80, 350)

        ctx.fillStyle = 'rgba(255,255,255,0.55)'
        ctx.font = '500 32px system-ui, -apple-system, sans-serif'
        ctx.fillText('/ 100 PMF SCORE', 260, 342)

        // Stage & metrics
        ctx.fillStyle = '#E2E8F0'
        ctx.font = '600 26px system-ui, -apple-system, sans-serif'
        ctx.fillText(`Stage: ${stageLabel}`, 80, 420)

        ctx.fillStyle = '#94A3B8'
        ctx.font = '500 22px system-ui, -apple-system, sans-serif'
        ctx.fillText(`90-Day Forecast: ${Math.round(forecast90d)}/100`, 80, 470)
        ctx.fillText(`Top Signal: ${topStrength}`, 440, 470)
        ctx.fillText(`Signals Reporting: ${signalsUsed}/${signalsTotal}`, 820, 470)

        // Footer
        ctx.fillStyle = 'rgba(255,255,255,0.45)'
        ctx.font = '500 18px system-ui, -apple-system, sans-serif'
        ctx.fillText(
            `Generated ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}  ·  velodesk.crelligent.com`,
            80,
            552
        )

        const link = document.createElement('a')
        link.download = `velodesk-traction-${workspaceName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`
        link.href = canvas.toDataURL('image/png')
        link.click()
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Shareable Velodesk Traction Card"
        >
            <div className="vd-preserve-dark w-full max-w-xl rounded-2xl bg-[#0F1424] border border-white/15 p-6 shadow-2xl space-y-5 text-white">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-400">
                        <Share2 size={14} />
                        Shareable Traction Card
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition"
                        aria-label="Close"
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Live Visual Preview */}
                <div className="rounded-xl bg-gradient-to-br from-[#0B1020] via-[#121A33] to-[#1A1538] border border-white/15 p-6 space-y-4">
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-widest">
                        <span className="text-indigo-400 font-semibold">Velodesk · Traction Proof</span>
                        <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                                verifiedLive ? 'text-emerald-400' : 'text-amber-400'
                            }`}
                        >
                            <ShieldCheck size={12} />
                            {verifiedLive ? 'Verified Live Telemetry' : 'Baseline Snapshot'}
                        </span>
                    </div>

                    <div className="text-xl font-semibold text-white">{workspaceName}</div>

                    <div className="flex items-baseline gap-3">
                        <span className="text-6xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-sky-400 tabular-nums">
                            {Math.round(score)}
                        </span>
                        <span className="text-sm text-gray-400">/ 100 PMF Score · {stageLabel}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/10 text-xs">
                        <div>
                            <div className="text-[10px] uppercase text-gray-400">90-Day Forecast</div>
                            <div className="font-semibold text-white mt-0.5 tabular-nums">
                                {Math.round(forecast90d)}/100
                            </div>
                        </div>
                        <div>
                            <div className="text-[10px] uppercase text-gray-400">Top Signal</div>
                            <div className="font-semibold text-white mt-0.5 truncate">{topStrength}</div>
                        </div>
                        <div>
                            <div className="text-[10px] uppercase text-gray-400">Coverage</div>
                            <div className="font-semibold text-white mt-0.5 tabular-nums">
                                {signalsUsed}/{signalsTotal} signals
                            </div>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-end gap-2.5">
                    <button
                        type="button"
                        onClick={copyCaption}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/15 text-white transition"
                    >
                        {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                        {copied ? 'Caption Copied' : 'Copy Post Caption'}
                    </button>
                    <button
                        type="button"
                        onClick={downloadPng}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition"
                    >
                        <Download size={14} />
                        Download PNG (1200×630)
                    </button>
                </div>
            </div>
        </div>
    )
}
