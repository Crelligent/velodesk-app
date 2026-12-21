import { NextResponse } from 'next/server'
import { timingSafeEqual } from 'crypto'
import { createAdminClient } from '@/lib/supabase/admin'
import { sendUpcomingChargeReminders } from '@/lib/invoices/reminders'
import { sendLifecycleEmails } from '@/lib/lifecycle/send'
import { sendWeeklyCeoBriefs } from '@/lib/weekly-brief'

export const maxDuration = 120

/**
 * GET /api/cron/billing-reminders: daily "your plan renews in N days" emails.
 * Also runs the trial lifecycle emails (Hobby plan allows two crons), switched on by LIFECYCLE_EMAILS=on.
 * Scheduled in vercel.json; Vercel Cron sends `Authorization: Bearer <CRON_SECRET>`.
 */
function authorized(request: Request) {
    const secret = (process.env.CRON_SECRET || '').trim()
    const given = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim()
    if (!secret || !given) return false
    const a = Buffer.from(secret)
    const b = Buffer.from(given)
    return a.length === b.length && timingSafeEqual(a, b)
}

export async function GET(request: Request) {
    if (!authorized(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    try {
        const admin = createAdminClient()
        const result = await sendUpcomingChargeReminders(admin)
        let lifecycle: unknown
        try {
            lifecycle = await sendLifecycleEmails(admin)
        } catch (error) {
            // Never let the lifecycle run break billing reminders
            console.error('Lifecycle emails failed:', error instanceof Error ? error.message : error)
            lifecycle = { error: 'lifecycle run failed' }
        }
        let weeklyBrief: unknown
        try {
            weeklyBrief = await sendWeeklyCeoBriefs(admin)
        } catch (error) {
            console.error('Weekly CEO brief failed:', error instanceof Error ? error.message : error)
            weeklyBrief = { error: 'weekly brief run failed' }
        }
        return NextResponse.json({ ...result, lifecycle, weeklyBrief })
    } catch (error) {
        console.error('Billing reminders failed:', error instanceof Error ? error.message : error)
        return NextResponse.json({ error: 'Reminder run failed' }, { status: 500 })
    }
}
