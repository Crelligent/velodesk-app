/**
 * Shopify Storefront: 30-day paid order revenue, active customers & repeat-buyer signal.
 * Billing / Commerce source for D2C and product businesses.
 * Credentials: { storeDomain, accessToken }
 */
import { daysAgo, describeError, requestJson } from './http'
import type { Credentials, SignalSet, ValidationResult } from './signals'

export const kind = 'billing' as const

function normaliseDomain(raw: string | undefined): string {
    const clean = (raw ?? '')
        .trim()
        .toLowerCase()
        .replace(/^https?:\/\//, '')
        .replace(/\/.*$/, '')
    if (!clean) return ''
    return clean.includes('.') ? clean : `${clean}.myshopify.com`
}

export async function validate(c: Credentials): Promise<ValidationResult> {
    const domain = normaliseDomain(c.storeDomain)
    const token = (c.accessToken ?? '').trim()
    if (!domain || !domain.endsWith('.myshopify.com')) {
        return { ok: false, error: 'Enter your Shopify domain (e.g. your-store.myshopify.com).', input: true }
    }
    if (!token) return { ok: false, error: 'Enter your Shopify Admin API access token.', input: true }

    try {
        await requestJson('Shopify', `https://${domain}/admin/api/2024-10/shop.json`, {
            headers: { 'X-Shopify-Access-Token': token },
        })
        return { ok: true }
    } catch (error) {
        return { ok: false, error: describeError(error) }
    }
}

export async function sync(c: Credentials): Promise<SignalSet> {
    const domain = normaliseDomain(c.storeDomain)
    const token = (c.accessToken ?? '').trim()
    const since = daysAgo(30).toISOString()

    const res = await requestJson<{
        orders?: Array<{
            total_price?: string
            currency?: string
            customer?: { id?: number; orders_count?: number }
        }>
    }>(
        'Shopify',
        `https://${domain}/admin/api/2024-10/orders.json?status=any&financial_status=paid&created_at_min=${encodeURIComponent(since)}&limit=250`,
        { headers: { 'X-Shopify-Access-Token': token } },
    )

    const orders = res.orders ?? []
    let totalRevenue = 0
    let currency: string | null = null
    const buyers = new Set<number>()
    let repeatBuyers = 0

    for (const o of orders) {
        totalRevenue += Number(o.total_price ?? 0)
        if (!currency && o.currency) currency = o.currency
        const cid = o.customer?.id
        if (cid && !buyers.has(cid)) {
            buyers.add(cid)
            if ((o.customer?.orders_count ?? 1) > 1) repeatBuyers++
        }
    }

    const repeatRate = buyers.size > 0 ? Math.round((repeatBuyers / buyers.size) * 100) : null
    const curr = currency ?? 'USD'

    return {
        revenue: {
            mrr: Math.round(totalRevenue * 100) / 100,
            currency: curr,
            mrrByCurrency: totalRevenue > 0 ? { [curr]: Math.round(totalRevenue * 100) / 100 } : null,
            churnRate: null,
            expansionMrr: null,
            subscriptions: buyers.size || null,
        },
        growth: {
            newCustomersPerMonth: buyers.size || null,
            pipelineGrowth: null,
            newLeadsPerMonth: null,
        },
        notes: [
            `Shopify (30d): ${orders.length} paid orders, ${buyers.size} unique buyers${repeatRate !== null ? `, ${repeatRate}% repeat buyers` : ''}.`,
        ],
    }
}
