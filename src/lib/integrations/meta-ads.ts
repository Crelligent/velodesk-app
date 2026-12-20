/**
 * Meta Ads (Facebook & Instagram Ads): 30-day ad spend, clicks, and lead conversions.
 * Marketing source feeding Go-to-Market demand & lead volume.
 * Credentials: { adAccountId, accessToken }
 */
import { describeError, requestJson } from './http'
import type { Credentials, SignalSet, ValidationResult } from './signals'

export const kind = 'marketing' as const

const BASE = 'https://graph.facebook.com/v21.0'

function cleanAccountId(raw: string | undefined): string {
    return (raw ?? '').trim().replace(/^act_/i, '').replace(/[^0-9]/g, '')
}

export async function validate(c: Credentials): Promise<ValidationResult> {
    const id = cleanAccountId(c.adAccountId)
    const token = (c.accessToken ?? '').trim()
    if (!id) return { ok: false, error: 'Enter your numeric Meta Ad Account ID (e.g. 1234567890).', input: true }
    if (!token) return { ok: false, error: 'Enter a Meta Marketing API access token.', input: true }

    try {
        await requestJson('Meta Ads', `${BASE}/act_${id}?fields=id,name,currency`, {
            headers: { Authorization: `Bearer ${token}` },
        })
        return { ok: true }
    } catch (error) {
        return { ok: false, error: describeError(error) }
    }
}

export async function sync(c: Credentials): Promise<SignalSet> {
    const id = cleanAccountId(c.adAccountId)
    const token = (c.accessToken ?? '').trim()

    const res = await requestJson<{
        data?: Array<{
            spend?: string
            impressions?: string
            clicks?: string
            actions?: Array<{ action_type?: string; value?: string }>
        }>
    }>('Meta Ads', `${BASE}/act_${id}/insights?date_preset=last_30d&fields=spend,impressions,clicks,actions`, {
        headers: { Authorization: `Bearer ${token}` },
    })

    const row = res.data?.[0]
    const spend = Number(row?.spend ?? 0)
    const clicks = Number(row?.clicks ?? 0)
    const actions = row?.actions ?? []

    let leads = 0
    for (const a of actions) {
        const t = a.action_type ?? ''
        if (t === 'lead' || t === 'onsite_conversion.lead_grouped' || t === 'omni_purchase' || t === 'purchase') {
            leads += Number(a.value ?? 0)
        }
    }

    return {
        growth: {
            newCustomersPerMonth: null,
            pipelineGrowth: null,
            newLeadsPerMonth: leads > 0 ? Math.round(leads) : clicks > 0 ? Math.round(clicks) : null,
        },
        notes: [
            `Meta Ads (30d): spend ${spend.toFixed(2)}, clicks ${clicks}, tracked lead/purchase conversions ${Math.round(leads)}.`,
        ],
    }
}
