/**
 * Velodesk Predictive & Data Science Engine (pure TypeScript statistical models).
 *
 * 1. Ordinary Least Squares (OLS) linear trend & 90-day PMF trajectory forecast
 * 2. Weighted Signal Elasticity (exact marginal PMF lift per +10 pt signal gain)
 * 3. Exponential Cohort Decay fit R(t) = R_inf + (100 - R_inf) * exp(-lambda * t)
 */

export const SIGNAL_WEIGHTS: Record<string, { label: string; weight: number }> = {
    retention: { label: 'Retention', weight: 0.25 },
    revenueGrowth: { label: 'Revenue Growth', weight: 0.20 },
    nps: { label: 'NPS', weight: 0.15 },
    engagement: { label: 'Engagement', weight: 0.15 },
    timeToValue: { label: 'Time to Value', weight: 0.10 },
    expansion: { label: 'Expansion', weight: 0.10 },
    referral: { label: 'Referral', weight: 0.05 },
}

export interface PmfHistoryPoint {
    score: number
    calculated_at: string
}

export interface PmfForecast {
    currentScore: number
    slopePerMonth: number
    projected30d: number
    projected60d: number
    projected90d: number
    confidenceMargin: number
    rSquared: number | null
    monthsToStrongPmf: number | null // null if already >= 80 or slope <= 0
    direction: 'accelerating' | 'steady' | 'drifting'
}

export function forecastPmfTrajectory(history: PmfHistoryPoint[], fallbackCurrent: number): PmfForecast {
    const clean = history
        .filter((p) => Number.isFinite(p.score) && !Number.isNaN(Date.parse(p.calculated_at)))
        .sort((a, b) => Date.parse(a.calculated_at) - Date.parse(b.calculated_at))

    const currentScore = clean.length > 0 ? Math.round(clean[clean.length - 1].score) : Math.round(fallbackCurrent)

    if (clean.length < 2) {
        // Conservative baseline trajectory when only 1 snapshot exists
        return {
            currentScore,
            slopePerMonth: 0,
            projected30d: currentScore,
            projected60d: currentScore,
            projected90d: currentScore,
            confidenceMargin: 6,
            rSquared: null,
            monthsToStrongPmf: null,
            direction: 'steady',
        }
    }

    const t0 = Date.parse(clean[0].calculated_at)
    const MS_PER_MONTH = 30 * 24 * 60 * 60 * 1000
    const xs = clean.map((p) => (Date.parse(p.calculated_at) - t0) / MS_PER_MONTH)
    const ys = clean.map((p) => p.score)
    const n = xs.length

    const meanX = xs.reduce((a, b) => a + b, 0) / n
    const meanY = ys.reduce((a, b) => a + b, 0) / n

    let sxx = 0
    let sxy = 0
    let syy = 0
    for (let i = 0; i < n; i++) {
        const dx = xs[i] - meanX
        const dy = ys[i] - meanY
        sxx += dx * dx
        sxy += dx * dy
        syy += dy * dy
    }

    // Clamp slope to realistic monthly bounds (-12 to +12 pts/mo) when snapshots are close together
    const rawSlope = sxx > 0.0001 ? sxy / sxx : 0
    const slopePerMonth = Math.max(-12, Math.min(12, Math.round(rawSlope * 10) / 10))

    // R-squared & residual standard error for confidence margin
    let ssRes = 0
    for (let i = 0; i < n; i++) {
        const pred = meanY + rawSlope * (xs[i] - meanX)
        ssRes += (ys[i] - pred) ** 2
    }
    const rSquared = syy > 0.001 ? Math.max(0, Math.min(1, Math.round((1 - ssRes / syy) * 100) / 100)) : null
    const stdErr = n > 2 ? Math.sqrt(ssRes / (n - 2)) : 3.5
    const confidenceMargin = Math.max(2, Math.min(12, Math.round(stdErr * 1.4)))

    const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)))
    const projected30d = clamp(currentScore + slopePerMonth)
    const projected60d = clamp(currentScore + slopePerMonth * 2)
    const projected90d = clamp(currentScore + slopePerMonth * 3)

    const monthsToStrongPmf =
        currentScore >= 80
            ? 0
            : slopePerMonth > 0.3
                ? Math.round(((80 - currentScore) / slopePerMonth) * 10) / 10
                : null

    const direction: PmfForecast['direction'] =
        slopePerMonth >= 0.8 ? 'accelerating' : slopePerMonth <= -0.8 ? 'drifting' : 'steady'

    return {
        currentScore,
        slopePerMonth,
        projected30d,
        projected60d,
        projected90d,
        confidenceMargin,
        rSquared,
        monthsToStrongPmf,
        direction,
    }
}

export interface SignalElasticity {
    key: string
    label: string
    weight: number
    current: number | null
    headroom: number
    liftPer10Pts: number
    priorityScore: number // weight * headroom -> highest statistical ROI lever
}

export function computeSignalElasticity(signals: Record<string, number | null>): SignalElasticity[] {
    const activeEntries = Object.entries(SIGNAL_WEIGHTS)
    const activeWeightSum = activeEntries.reduce(
        (sum, [k, meta]) => (signals[k] !== null && signals[k] !== undefined ? sum + meta.weight : sum),
        0,
    )
    const denom = activeWeightSum > 0 ? activeWeightSum : 1

    return activeEntries
        .map(([key, meta]) => {
            const val = signals[key] ?? null
            const effectiveWeight = meta.weight / denom
            const headroom = val !== null ? Math.max(0, 100 - val) : 50
            const liftPer10Pts = Math.round(effectiveWeight * 10 * 10) / 10
            const priorityScore = Math.round(effectiveWeight * headroom * 10) / 10
            return {
                key,
                label: meta.label,
                weight: meta.weight,
                current: val,
                headroom,
                liftPer10Pts,
                priorityScore,
            }
        })
        .sort((a, b) => b.priorityScore - a.priorityScore)
}

export interface CohortDecayPrediction {
    asymptoteM12: number // Projected Month-12 steady-state retention %
    halfLifeMonths: number // Estimated months until 50% of cohort churns
    ltvMultiplier: number // Expected lifetime active months multiplier
}

export function predictCohortDecay(day60RetentionPct: number): CohortDecayPrediction {
    const d60 = Math.max(5, Math.min(98, day60RetentionPct))
    // Asymptotic retention floor scales nonlinearly with Day-60 stickiness
    const asymptoteM12 = Math.max(3, Math.min(92, Math.round(d60 * 0.68)))
    // Solve exponential decay at t=2 months: d60 = R_inf + (100 - R_inf)*exp(-2*lambda)
    const ratio = Math.max(0.05, Math.min(0.95, (d60 - asymptoteM12) / Math.max(1, 100 - asymptoteM12)))
    const lambda = -Math.log(ratio) / 2
    // Half-life: time until R(t) reaches 50% (if asymptote >= 50, > 24 months)
    const halfLifeMonths =
        asymptoteM12 >= 50
            ? 24
            : Math.max(0.8, Math.min(24, Math.round((-Math.log(Math.max(0.05, (50 - asymptoteM12) / (100 - asymptoteM12))) / Math.max(0.05, lambda)) * 10) / 10))
    // Approximate 12-month active buyer-months integral
    let sumMonths = 1
    for (let m = 1; m <= 11; m++) {
        sumMonths += (asymptoteM12 + (100 - asymptoteM12) * Math.exp(-lambda * m)) / 100
    }
    const ltvMultiplier = Math.round(sumMonths * 10) / 10
    return { asymptoteM12, halfLifeMonths, ltvMultiplier }
}
