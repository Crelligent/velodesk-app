import React from 'react'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { DEMO_EMAILS } from '@/lib/demo'
import { computeSignalElasticity, forecastPmfTrajectory } from '@/lib/predictive'
import { VelodeskStudioClient } from '@/components/dashboard/VelodeskStudioClient'

type BreakdownVal = number | { score: number | null; source?: string | null } | null

function extractScore(val: BreakdownVal): number | null {
    if (typeof val === 'number') return val
    if (val && typeof val === 'object' && typeof val.score === 'number') return val.score
    return null
}

function scoreStage(score: number): string {
    if (score >= 80) return 'Strong PMF'
    if (score >= 60) return 'Emerging PMF'
    if (score >= 40) return 'Searching'
    return 'Pre-PMF'
}

export default async function VelodeskStudioPage() {
    const supabase = await createClient()
    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return <VelodeskStudioClient hasData={false} />
    }

    const isDemo = DEMO_EMAILS.has((user.email || '').toLowerCase())

    const [{ data: scoreRows }, { data: tokenRows }, { data: gtmRows }] = await Promise.all([
        supabase
            .from('pmf_scores')
            .select('score, breakdown, insights, calculated_at, self_reported, inputs')
            .eq('user_id', user.id)
            .order('calculated_at', { ascending: false })
            .limit(6),
        createAdminClient()
            .from('integration_tokens')
            .select('provider')
            .eq('user_id', user.id)
            .eq('status', 'connected')
            .neq('provider', 'hubspot_investor'),
        supabase
            .from('gtm_scores')
            .select('score')
            .eq('user_id', user.id)
            .order('calculated_at', { ascending: false })
            .limit(1),
    ])

    const latest = scoreRows?.[0]
    if (!latest || typeof latest.score !== 'number') {
        return <VelodeskStudioClient hasData={false} />
    }

    const score = Math.round(latest.score)
    const prev = scoreRows && scoreRows.length > 1 && typeof scoreRows[1].score === 'number'
        ? Math.round(scoreRows[1].score)
        : null
    const delta = prev !== null ? score - prev : null

    const rawBd = (latest.breakdown ?? {}) as Record<string, BreakdownVal>
    const signals: Record<string, number | null> = {
        retention: extractScore(rawBd.retention ?? null),
        revenueGrowth: extractScore(rawBd.revenueGrowth ?? null),
        nps: extractScore(rawBd.nps ?? null),
        engagement: extractScore(rawBd.engagement ?? null),
        timeToValue: extractScore(rawBd.timeToValue ?? null),
        expansion: extractScore(rawBd.expansion ?? null),
        referral: extractScore(rawBd.referral ?? null),
    }

    const history = (scoreRows ?? [])
        .filter((r) => typeof r.score === 'number')
        .map((r) => ({ score: Math.round(r.score as number), calculated_at: r.calculated_at as string }))
        .reverse()

    const forecast = forecastPmfTrajectory(history, score)
    const elasticity = computeSignalElasticity(signals)
    const topLever = elasticity[0]?.label ?? 'Retention'
    const topStrength =
        [...elasticity]
            .filter((e) => e.current !== null)
            .sort((a, b) => (b.current ?? 0) - (a.current ?? 0))[0]?.label ?? 'Retention'

    const rev = latest.inputs?.revenue as { mrr?: number; currency?: string } | null | undefined
    const currSym =
        rev?.currency === 'NGN' ? '₦' : rev?.currency === 'EUR' ? '€' : rev?.currency === 'GBP' ? '£' : '$'
    const mrrLabel =
        typeof rev?.mrr === 'number' && rev.mrr > 0
            ? `${currSym}${Math.round(rev.mrr).toLocaleString('en-US')}`
            : isDemo
            ? '$48,200'
            : null

    const connectedCount = tokenRows?.length ?? 0
    const verifiedLive = !latest.self_reported && latest.inputs?.basis !== 'self_reported' && connectedCount > 0

    const workspaceName =
        (user.user_metadata?.company_name as string) ||
        (user.user_metadata?.full_name as string) ||
        (isDemo ? 'Brightloop' : user.email?.split('@')[0] || 'My Workspace')

    const gtmScore =
        gtmRows && gtmRows.length > 0 && typeof gtmRows[0].score === 'number'
            ? Math.round(Number(gtmRows[0].score))
            : isDemo
            ? 66
            : null

    const insights = Array.isArray(latest.insights)
        ? (latest.insights as unknown[]).filter((x): x is string => typeof x === 'string')
        : []

    return (
        <VelodeskStudioClient
            hasData={true}
            isDemo={isDemo}
            workspaceName={workspaceName}
            score={score}
            delta={delta}
            stage={scoreStage(score)}
            forecast90d={Math.round(forecast.projected90d)}
            retentionPct={signals.retention !== null ? Math.round(signals.retention) : null}
            revenueGrowth={signals.revenueGrowth !== null ? Math.round(signals.revenueGrowth) : null}
            npsScore={signals.nps !== null ? Math.round(signals.nps) : null}
            gtmScore={gtmScore}
            mrrLabel={mrrLabel}
            topLever={topLever}
            topStrength={topStrength}
            verifiedLive={verifiedLive}
            connectedCount={connectedCount}
            insights={insights}
        />
    )
}
