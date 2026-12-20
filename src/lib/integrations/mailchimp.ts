/**
 * Mailchimp: audience growth & email campaign engagement for GTM demand tracking.
 * Credentials: { apiKey } (e.g. "xxxx-us21"; server prefix is extracted after the hyphen)
 */
import { describeError, requestJson } from './http'
import type { Credentials, SignalSet, ValidationResult } from './signals'

export const kind = 'marketing' as const

function parseKey(raw: string | undefined): { key: string; dc: string } | null {
    const key = (raw ?? '').trim()
    const parts = key.split('-')
    const dc = parts[parts.length - 1]?.trim().toLowerCase()
    if (!key || parts.length < 2 || !/^[a-z]{2}\d{1,2}$/.test(dc)) return null
    return { key, dc }
}

function authHeader(key: string) {
    return `Basic ${Buffer.from(`velodesk:${key}`).toString('base64')}`
}

export async function validate(c: Credentials): Promise<ValidationResult> {
    const parsed = parseKey(c.apiKey)
    if (!parsed) {
        return { ok: false, error: 'Enter a valid Mailchimp API key ending in your data center (e.g. -us21).', input: true }
    }
    try {
        await requestJson('Mailchimp', `https://${parsed.dc}.api.mailchimp.com/3.0/ping`, {
            headers: { Authorization: authHeader(parsed.key) },
        })
        return { ok: true }
    } catch (error) {
        return { ok: false, error: describeError(error) }
    }
}

export async function sync(c: Credentials): Promise<SignalSet> {
    const parsed = parseKey(c.apiKey)
    if (!parsed) return {}

    const res = await requestJson<{
        lists?: Array<{
            name?: string
            stats?: { member_count?: number; member_count_since_send?: number; open_rate?: number }
        }>
    }>('Mailchimp', `https://${parsed.dc}.api.mailchimp.com/3.0/lists?count=20`, {
        headers: { Authorization: authHeader(parsed.key) },
    })

    const lists = res.lists ?? []
    let totalMembers = 0
    let recentAdds = 0
    for (const l of lists) {
        totalMembers += Number(l.stats?.member_count ?? 0)
        recentAdds += Number(l.stats?.member_count_since_send ?? 0)
    }

    return {
        growth: {
            newCustomersPerMonth: null,
            pipelineGrowth: null,
            newLeadsPerMonth: recentAdds > 0 ? recentAdds : totalMembers > 0 ? totalMembers : null,
        },
        notes: [`Mailchimp: ${lists.length} audience(s), ${totalMembers.toLocaleString()} active subscribers.`],
    }
}
