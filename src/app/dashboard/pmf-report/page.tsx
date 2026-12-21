import React from 'react'
import { createHash } from 'crypto'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { DEMO_EMAILS } from '@/lib/demo'
import { INTEGRATIONS } from '@/lib/integrations'
import { forecastPmfTrajectory } from '@/lib/predictive'
import {
    PmfReportClient,
    type ReportDimension,
    type ReportSource,
} from '@/components/dashboard/PmfReportClient'

type BreakdownValue = number | { score: number | null; source?: string | null } | null

const DIMENSION_META: { key: string; label: string; weightPct: number }[] = [
    { key: 'retention', label: 'Cohort Retention', weightPct: 25 },
    { key: 'revenueGrowth', label: 'Revenue Growth', weightPct: 20 },
    { key: 'nps', label: 'NPS & Sentiment', weightPct: 15 },
    { key: 'engagement', label: 'Product Engagement', weightPct: 15 },
    { key: 'timeToValue', label: 'Time to Value', weightPct: 10 },
    { key: 'expansion', label: 'Net Expansion', weightPct: 10 },
    { key: 'referral', label: 'Organic Referral', weightPct: 5 },
]

function extractScore(val: BreakdownValue): number | null {
    if (typeof val === 'number') return val
    if (val && typeof val === 'object' && typeof val.score === 'number') return val.score
    return null
}

function extractSource(val: BreakdownValue): string {
    if (val && typeof val === 'object' && typeof val.source === 'string') {
        return val.source === 'self_reported' ? 'Baseline' : val.source
    }
    return 'Telemetry'
}

function scoreStage(score: number): string {
    if (score >= 80) return 'Strong PMF'
    if (score >= 60) return 'Emerging PMF'
    if (score >= 40) return 'Searching'
    return 'Pre-PMF'
}

export default async function PmfReportPage() {
    const supabase = await createClient()
    const {
        data: { user },
    } = await supabase.auth.getUser()

    const isDemo = DEMO_EMAILS.has((user?.email || '').toLowerCase())

    if (!user) {
        return <PmfReportClient hasData={false} />
    }

    const [{ data: scoreRows }, { data: tokenRows }, { data: gtmRows }] = await Promise.all([
        supabase
            .from('pmf_scores')
            .select('id, score, breakdown, insights, calculated_at, self_reported, inputs')
            .eq('user_id', user.id)
            .order('calculated_at', { ascending: false })
            .limit(6),
        createAdminClient()
            .from('integration_tokens')
            .select('provider, last_sync_at, updated_at')
            .eq('user_id', user.id)
            .eq('status', 'connected')
            .neq('provider', 'hubspot_investor'),
        supabase
            .from('gtm_scores')
            .select('score, calculated_at')
            .eq('user_id', user.id)
            .order('calculated_at', { ascending: false })
            .limit(1),
    ])

    const latest = scoreRows?.[0]
    if (!latest || typeof latest.score !== 'number') {
        return <PmfReportClient hasData={false} />
    }

    const workspaceName =
        (user.user_metadata?.company_name as string) ||
        (user.user_metadata?.full_name as string) ||
        (isDemo ? 'Brightloop' : user.email?.split('@')[0] || 'Workspace')

    const score = Math.round(latest.score)
    const calculatedAt = latest.calculated_at as string
    const rawBreakdown = (latest.breakdown ?? {}) as Record<string, BreakdownValue>

    const dimensions: ReportDimension[] = DIMENSION_META.map((d) => ({
        key: d.key,
        label: d.label,
        weightPct: d.weightPct,
        score: extractScore(rawBreakdown[d.key] ?? null),
        source: extractSource(rawBreakdown[d.key] ?? null),
    }))

    const sources: ReportSource[] = (tokenRows ?? []).map((row) => {
        const meta = INTEGRATIONS.find((i) => i.id === row.provider)
        return {
            id: row.provider as string,
            name: meta?.name ?? (row.provider as string),
            category: meta?.category ?? 'integration',
            lastSyncAt: (row.last_sync_at ?? row.updated_at ?? null) as string | null,
        }
    })

    const isSelfReported = Boolean(
        latest.self_reported ||
            latest.inputs?.basis === 'self_reported' ||
            sources.length === 0
    )

    const history = (scoreRows ?? [])
        .filter((r) => typeof r.score === 'number')
        .map((r) => ({ score: Math.round(r.score as number), calculated_at: r.calculated_at as string }))
        .reverse()

    const forecast = forecastPmfTrajectory(history, score)

    const insights = Array.isArray(latest.insights)
        ? (latest.insights as unknown[]).filter((x): x is string => typeof x === 'string')
        : []

    const gtmScore =
        gtmRows && gtmRows.length > 0 && typeof gtmRows[0].score === 'number'
            ? Math.round(Number(gtmRows[0].score))
            : null

    // Real deterministic SHA-256 fingerprint over this user's actual PMF snapshot
    const payload = JSON.stringify({
        userId: user.id,
        score,
        calculatedAt,
        breakdown: dimensions.map((d) => [d.key, d.score]),
        sources: sources.map((s) => s.id),
    })
    const cryptoHash = createHash('sha256').update(payload).digest('hex')

    const slug = workspaceName
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, '')
        .slice(0, 10) || 'WORKSPACE'
    const year = new Date(calculatedAt).getUTCFullYear() || new Date().getUTCFullYear()
    const serialNumber = `VD-${year}-${slug}-${String(score).padStart(3, '0')}`

    return (
        <PmfReportClient
            hasData={true}
            workspaceName={workspaceName}
            score={score}
            stage={scoreStage(score)}
            calculatedAt={calculatedAt}
            serialNumber={serialNumber}
            cryptoHash={cryptoHash}
            verifiedLive={!isSelfReported}
            isDemo={isDemo}
            dimensions={dimensions}
            sources={sources}
            insights={insights}
            gtmScore={gtmScore}
            forecast={{
                projected30d: Math.round(forecast.projected30d),
                projected60d: Math.round(forecast.projected60d),
                projected90d: Math.round(forecast.projected90d),
                rSquared: forecast.rSquared,
                direction: forecast.direction,
            }}
        />
    )
}
