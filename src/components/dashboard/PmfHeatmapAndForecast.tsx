'use client'

import { useMemo, useState } from 'react'
import { Activity, BrainCircuit, Sparkles, TrendingUp, AlertTriangle } from 'lucide-react'
import {
    computeSignalElasticity,
    forecastPmfTrajectory,
    SIGNAL_WEIGHTS,
    type PmfHistoryPoint,
} from '@/lib/predictive'

interface PmfHeatmapAndForecastProps {
    currentScore: number
    signals: Record<string, number | null>
    history: PmfHistoryPoint[]
}

export function PmfHeatmapAndForecast({ currentScore, signals, history }: PmfHeatmapAndForecastProps) {
    const forecast = useMemo(() => forecastPmfTrajectory(history, currentScore), [history, currentScore])
    const elasticity = useMemo(() => computeSignalElasticity(signals), [signals])
    const topLever = elasticity[0]

    const [selectedSignal, setSelectedSignal] = useState<string>(topLever?.key || 'retention')
    const [deltaPts, setDeltaPts] = useState<number>(15)

    const activeLever = elasticity.find((e) => e.key === selectedSignal) ?? topLever
    const simulatedLift = activeLever ? Math.round((activeLever.liftPer10Pts / 10) * deltaPts * 10) / 10 : 0
    const simulatedScore90d = Math.min(100, Math.round(forecast.projected90d + simulatedLift))

    const cellTone = (pct: number | null) => {
        if (pct === null) return 'bg-white/[0.03] text-zinc-500 border-white/10'
        if (pct >= 80) return 'bg-emerald-600/80 text-white border-emerald-500/60'
        if (pct >= 65) return 'bg-emerald-500/30 text-emerald-300 border-emerald-500/40'
        if (pct >= 45) return 'bg-sky-500/20 text-sky-300 border-sky-500/30'
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30'
    }

    return (
        <div className="space-y-4 mb-4">
            {/* 1. PMF 7-Signal Health & Trajectory Heatmap */}
            <section className="rounded-xl bg-white/[0.02] border border-white/5 p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-zinc-400" />
                        <div>
                            <h2 className="text-[11px] uppercase tracking-widest text-[#8A8A8A]">
                                PMF 7-Signal Health &amp; Predictive Heatmap
                            </h2>
                            <p className="text-xs text-zinc-400 mt-0.5">
                                Each weighted signal mapped from current score through projected +30d, +60d, and +90d trajectory.
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-400">
                        <span>Risk &lt;45</span>
                        <span className="w-3.5 h-3 rounded bg-amber-500/25 border border-amber-500/35" />
                        <span className="w-3.5 h-3 rounded bg-sky-500/25 border border-sky-500/35" />
                        <span className="w-3.5 h-3 rounded bg-emerald-500/35 border border-emerald-500/45" />
                        <span className="w-3.5 h-3 rounded bg-emerald-600/80 border border-emerald-500/60" />
                        <span>Strong 80+</span>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-xs border-separate border-spacing-1.5">
                        <thead>
                            <tr className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                                <th className="text-left py-1 px-2">Signal</th>
                                <th className="text-center py-1 px-2">Weight</th>
                                <th className="text-center py-1 px-2">Current</th>
                                <th className="text-center py-1 px-2">+30d Pred.</th>
                                <th className="text-center py-1 px-2">+60d Pred.</th>
                                <th className="text-center py-1 px-2">+90d Pred.</th>
                            </tr>
                        </thead>
                        <tbody>
                            {Object.entries(SIGNAL_WEIGHTS).map(([key, meta]) => {
                                const cur = signals[key] ?? null
                                const boost = key === selectedSignal ? deltaPts : 0
                                const p30 = cur !== null ? Math.min(100, Math.max(0, Math.round(cur + forecast.slopePerMonth + boost * 0.35))) : null
                                const p60 = cur !== null ? Math.min(100, Math.max(0, Math.round(cur + forecast.slopePerMonth * 2 + boost * 0.7))) : null
                                const p90 = cur !== null ? Math.min(100, Math.max(0, Math.round(cur + forecast.slopePerMonth * 3 + boost))) : null
                                const isTop = key === topLever?.key
                                return (
                                    <tr key={key}>
                                        <td className="py-1.5 px-2 font-medium text-white whitespace-nowrap">
                                            {meta.label}
                                            {isTop && (
                                                <span className="ml-2 text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-white/10 text-zinc-300">
                                                    #1 Lever
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-1.5 px-2 text-center font-mono text-zinc-400">
                                            {Math.round(meta.weight * 100)}%
                                        </td>
                                        {[cur, p30, p60, p90].map((val, i) => (
                                            <td key={i} className="p-0">
                                                <div
                                                    className={`py-1.5 px-2 rounded-lg border text-center font-mono font-semibold ${cellTone(val)}`}
                                                >
                                                    {val !== null ? val : '—'}
                                                </div>
                                            </td>
                                        ))}
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* 2. Data Science & Predictive Analytics Panel */}
            <section className="rounded-xl bg-white/[0.02] border border-white/5 p-5 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <BrainCircuit className="w-4 h-4 text-zinc-400" />
                        <h2 className="text-[11px] uppercase tracking-widest text-[#8A8A8A]">
                            Predictive Data Science &amp; Sensitivity Model (OLS + Weighted Elasticity)
                        </h2>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-400">
                        {forecast.rSquared !== null ? `OLS Fit R² = ${forecast.rSquared}` : 'Baseline Elasticity Model'} · ±{forecast.confidenceMargin} pts CI
                    </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-1">
                        <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">90-Day Forecast</p>
                        <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-mono font-bold text-white">{forecast.projected90d}</span>
                            <span className="text-xs font-mono text-zinc-400">± {forecast.confidenceMargin} pts</span>
                        </div>
                        <p className="text-xs text-zinc-400 flex items-center gap-1">
                            {forecast.direction === 'drifting' ? (
                                <>
                                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> Velocity {forecast.slopePerMonth} pts/mo
                                </>
                            ) : (
                                <>
                                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> Velocity{' '}
                                    {forecast.slopePerMonth >= 0 ? `+${forecast.slopePerMonth}` : forecast.slopePerMonth} pts/mo
                                </>
                            )}
                        </p>
                    </div>

                    <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-1">
                        <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                            #1 Highest-ROI Lever
                        </p>
                        <p className="text-lg font-semibold text-white">{topLever?.label ?? 'Retention'}</p>
                        <p className="text-xs text-zinc-400">
                            Every +10 pts adds <strong className="text-white">+{topLever?.liftPer10Pts ?? 2.5}</strong> to your
                            PMF Score ({topLever?.headroom ?? 0} pts headroom).
                        </p>
                    </div>

                    <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-1">
                        <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                            Simulated 90d Outcome
                        </p>
                        <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-mono font-bold text-emerald-400">{simulatedScore90d}</span>
                            <span className="text-xs font-mono text-emerald-400">+{simulatedLift} lift</span>
                        </div>
                        <p className="text-xs text-zinc-400">
                            {simulatedScore90d >= 80
                                ? 'Crosses Strong PMF (80+) threshold'
                                : `${80 - simulatedScore90d} pts from Strong PMF (80+)`}
                        </p>
                    </div>
                </div>

                {/* Interactive Predictive What-If Slider */}
                <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 flex flex-col md:flex-row md:items-center gap-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-white shrink-0">
                        <Sparkles className="w-3.5 h-3.5 text-zinc-400" />
                        <span>What-If Simulator:</span>
                    </div>
                    <select
                        value={selectedSignal}
                        onChange={(e) => setSelectedSignal(e.target.value)}
                        className="rounded-lg bg-[#090C14] border border-white/15 px-3 py-1.5 text-xs text-white focus:outline-none"
                    >
                        {Object.entries(SIGNAL_WEIGHTS).map(([k, m]) => (
                            <option key={k} value={k}>
                                {m.label} ({Math.round(m.weight * 100)}%)
                            </option>
                        ))}
                    </select>
                    <div className="flex-1 flex items-center gap-3">
                        <input
                            type="range"
                            min={0}
                            max={30}
                            step={5}
                            value={deltaPts}
                            onChange={(e) => setDeltaPts(Number(e.target.value))}
                            className="flex-1 accent-zinc-900 cursor-pointer"
                        />
                        <span className="text-xs font-mono font-semibold text-white w-16 text-right">+{deltaPts} pts</span>
                    </div>
                </div>
            </section>
        </div>
    )
}
