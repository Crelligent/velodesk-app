/**
 * WhatsApp Business (Meta Cloud API): 30-day customer conversation volume,
 * delivered messages, and phone quality rating for GTM & customer retention.
 * Credentials: { wabaId, accessToken, phoneNumberId? }
 */
import { describeError, requestJson } from './http'
import type { Credentials, SignalSet, ValidationResult } from './signals'

export const kind = 'marketing' as const

const BASE = 'https://graph.facebook.com/v21.0'

function cleanNumericId(raw: string | undefined): string {
    return (raw ?? '').trim().replace(/[^0-9]/g, '')
}

export async function validate(c: Credentials): Promise<ValidationResult> {
    const wabaId = cleanNumericId(c.wabaId)
    const phoneNumberId = cleanNumericId(c.phoneNumberId)
    const token = (c.accessToken ?? '').trim()

    if (!wabaId) {
        return {
            ok: false,
            error: 'Enter your numeric WhatsApp Business Account ID (WABA ID).',
            input: true,
        }
    }
    if (!token) {
        return {
            ok: false,
            error: 'Enter your Meta WhatsApp Cloud API access token.',
            input: true,
        }
    }

    try {
        await requestJson('WhatsApp Business', `${BASE}/${wabaId}?fields=id,name,currency`, {
            headers: { Authorization: `Bearer ${token}` },
        })
        if (phoneNumberId) {
            await requestJson(
                'WhatsApp Business',
                `${BASE}/${phoneNumberId}?fields=id,display_phone_number,quality_rating`,
                { headers: { Authorization: `Bearer ${token}` } }
            )
        }
        return { ok: true }
    } catch (error) {
        return { ok: false, error: describeError(error) }
    }
}

export async function sync(c: Credentials): Promise<SignalSet> {
    const wabaId = cleanNumericId(c.wabaId)
    const phoneNumberId = cleanNumericId(c.phoneNumberId)
    const token = (c.accessToken ?? '').trim()

    const nowSec = Math.floor(Date.now() / 1000)
    const startSec = nowSec - 30 * 24 * 60 * 60

    const fields = `name,analytics.start(${startSec}).end(${nowSec}).granularity(DAY)`
    const res = await requestJson<{
        name?: string
        analytics?: {
            data_points?: Array<{
                sent?: number
                delivered?: number
            }>
        }
    }>('WhatsApp Business', `${BASE}/${wabaId}?fields=${encodeURIComponent(fields)}`, {
        headers: { Authorization: `Bearer ${token}` },
    })

    const points = res.analytics?.data_points ?? []
    let sent = 0
    let delivered = 0
    for (const pt of points) {
        sent += Number(pt.sent ?? 0)
        delivered += Number(pt.delivered ?? 0)
    }

    let qualityNote = ''
    if (phoneNumberId) {
        try {
            const phone = await requestJson<{
                display_phone_number?: string
                quality_rating?: string
            }>('WhatsApp Business', `${BASE}/${phoneNumberId}?fields=display_phone_number,quality_rating`, {
                headers: { Authorization: `Bearer ${token}` },
            })
            if (phone.quality_rating) {
                qualityNote = ` Phone ${phone.display_phone_number ?? phoneNumberId} quality: ${phone.quality_rating}.`
            }
        } catch {
            // non-fatal if optional phone lookup fails
        }
    }

    const deliveryRate = sent > 0 ? Math.round((delivered / sent) * 100) : null

    return {
        growth: {
            newCustomersPerMonth: null,
            pipelineGrowth: null,
            newLeadsPerMonth: delivered > 0 ? delivered : sent > 0 ? sent : null,
        },
        notes: [
            `WhatsApp Business (30d): ${delivered.toLocaleString()} delivered / ${sent.toLocaleString()} sent messages${
                deliveryRate !== null ? ` (${deliveryRate}% delivery rate)` : ''
            }.${qualityNote}`,
        ],
    }
}
