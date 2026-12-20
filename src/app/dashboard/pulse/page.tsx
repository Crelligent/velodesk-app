import React from 'react'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { DEMO_EMAILS } from '@/lib/demo'
import { DEMO_GTM, DEMO_SIGNALS } from '@/lib/demo-overview'
import { INTEGRATIONS } from '@/lib/integrations'
import {
    PulseStreamClient,
    type ConnectedSourceStatus,
    type PulseEventItem,
    type SignalHealthItem,
} from '@/components/dashboard/PulseStreamClient'

type BreakdownValue = number | { score: number | null; source?: string | null } | null

function extractScore(val: BreakdownValue): number | null {
    if (typeof val === 'number') return val
    if (val && typeof val === 'object' && typeof val.score === 'number') return val.score
    return null
}

const SIGNAL_ORDER: { key: string; label: string }[] = [
    { key: 'retention', label: 'Retention' },
    { key: 'revenueGrowth', label: 'Revenue Growth' },
    { key: 'nps', label: 'NPS & Sentiment' },
    { key: 'engagement', label: 'Engagement' },
    { key: 'timeToValue', label: 'Time to Value' },
    { key: 'expansion', label: 'Expansion' },
    { key: 'referral', label: 'Referral' },
]

export default async function PulsePage() {
    const supabase = await createClient()
    const {
        data: { user },
    } = await supabase.auth.getUser()

    const isDemo = DEMO_EMAILS.has((user?.email || '').toLowerCase())

    const events: PulseEventItem[] = []
    let sources: ConnectedSourceStatus[] = []
    let latestPmfScore: number | null = null
    let pmfDelta: number | null = null
    let latestGtmScore: number | null = null
    let signalHealth: SignalHealthItem[] = SIGNAL_ORDER.map((s) => ({
        key: s.key,
        label: s.label,
        score: null,
    }))

    if (user) {
        const [{ data: scoreRows }, { data: tokenRows }, { data: gtmRows }] = await Promise.all([
            supabase
                .from('pmf_scores')
                .select('id, score, breakdown, insights, calculated_at')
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
                .select('id, score, calculated_at')
                .eq('user_id', user.id)
                .order('calculated_at', { ascending: false })
                .limit(4),
        ])

        const rows = scoreRows ?? []
        if (rows.length > 0 && typeof rows[0].score === 'number') {
            latestPmfScore = Math.round(rows[0].score)
            if (rows.length > 1 && typeof rows[1].score === 'number') {
                pmfDelta = Math.round(rows[0].score) - Math.round(rows[1].score)
            }
            const bd = (rows[0].breakdown ?? {}) as Record<string, BreakdownValue>
            signalHealth = SIGNAL_ORDER.map((s) => ({
                key: s.key,
                label: s.label,
                score: extractScore(bd[s.key] ?? null),
            }))
        }

        // Convert real PMF recalculations into telemetry events
        for (let i = 0; i < rows.length; i++) {
            const r = rows[i]
            if (typeof r.score !== 'number') continue
            const prev = rows[i + 1]
            const delta = prev && typeof prev.score === 'number' ? Math.round(r.score - prev.score) : null
            const rounded = Math.round(r.score)
            events.push({
                id: `pmf-${r.id ?? i}`,
                category: 'pmf',
                title:
                    delta === null
                        ? `PMF Score calculated (${rounded}/100)`
                        : delta >= 0
                        ? `PMF Score rose to ${rounded}/100`
                        : `PMF Score shifted to ${rounded}/100`,
                detail:
                    Array.isArray(r.insights) && typeof r.insights[0] === 'string'
                        ? r.insights[0]
                        : 'Composite score refreshed from your active product and revenue signals.',
                source: 'Velodesk PMF Engine',
                timestamp: r.calculated_at as string,
                tone: delta !== null && delta < 0 ? 'attention' : rounded >= 70 ? 'positive' : 'neutral',
                metric: delta !== null ? `${delta >= 0 ? '+' : ''}${delta} pts` : `${rounded}/100`,
            })
        }

        // Convert connected integrations into live sync heartbeat events
        sources = (tokenRows ?? []).map((t) => {
            const meta = INTEGRATIONS.find((i) => i.id === t.provider)
            return {
                provider: t.provider as string,
                label: meta?.name ?? (t.provider as string),
                lastSyncAt: (t.last_sync_at ?? t.updated_at ?? null) as string | null,
                category: meta?.category ?? 'Integration',
            }
        })

        for (const src of sources) {
            if (src.lastSyncAt) {
                events.push({
                    id: `sync-${src.provider}`,
                    category: 'integration',
                    title: `${src.label} synced successfully`,
                    detail: `Fresh ${src.category.toLowerCase()} telemetry ingested into your workspace pipeline.`,
                    source: src.label,
                    timestamp: src.lastSyncAt,
                    tone: 'positive',
                    metric: 'Connected',
                })
            }
        }

        // Convert real GTM score runs into telemetry events
        const gtmList = gtmRows ?? []
        if (gtmList.length > 0 && typeof gtmList[0].score === 'number') {
            latestGtmScore = Math.round(Number(gtmList[0].score))
        }
        for (let i = 0; i < gtmList.length; i++) {
            const g = gtmList[i]
            const scoreVal = Math.round(Number(g.score))
            events.push({
                id: `gtm-${g.id ?? i}`,
                category: 'gtm',
                title: `GTM Readiness scored ${scoreVal}/100`,
                detail: 'Channel payback, acquisition velocity, and retention cohort telemetry updated.',
                source: 'Velodesk GTM Hub',
                timestamp: g.calculated_at as string,
                tone: scoreVal >= 70 ? 'positive' : 'neutral',
                metric: `${scoreVal}/100`,
            })
        }
    }

    // Add clearly-labeled demo telemetry only for demo workspaces
    if (isDemo) {
        if (latestGtmScore === null) latestGtmScore = DEMO_GTM.score
        const now = Date.now()
        DEMO_SIGNALS.forEach((sig, idx) => {
            events.push({
                id: `demo-sig-${idx}`,
                category: idx % 2 === 0 ? 'pmf' : 'gtm',
                title: sig.title,
                detail: sig.detail,
                source: 'Demo Telemetry',
                timestamp: new Date(now - (idx + 1) * 18 * 60_000).toISOString(),
                tone: sig.tone === 'positive' ? 'positive' : 'attention',
            })
        })
    }

    // Sort newest first
    events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

    const lastActivityIso = events[0]?.timestamp ?? sources[0]?.lastSyncAt ?? null

    return (
        <PulseStreamClient
            isDemo={isDemo}
            events={events}
            sources={sources}
            totalAvailableSources={INTEGRATIONS.length}
            latestPmfScore={latestPmfScore}
            pmfDelta={pmfDelta}
            latestGtmScore={latestGtmScore}
            signalHealth={signalHealth}
            lastActivityIso={lastActivityIso}
        />
    )
}
