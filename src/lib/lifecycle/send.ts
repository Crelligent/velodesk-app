/**
 * Daily trial lifecycle run (called from /api/cron/billing-reminders; Hobby allows two crons).
 * Progress is kept in each user's app_metadata.lifecycle ({ step: ISO date }), so no schema
 * change is needed. A step is claimed before sending and released if the send fails.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { sendMail } from '@/lib/mailer'
import { DEMO_EMAILS } from '@/lib/demo'
import { getScoreLabel } from '@/lib/pmf-score'
import { dueLifecycleStep, type LifecycleStep } from './schedule'
import { lifecycleEmail } from './emails'

const FROM_NAME = 'Uche at Velodesk'
const replyTo = () => (process.env.LIFECYCLE_REPLY_TO || 'uche@crelligent.com').trim()

type Sent = Partial<Record<LifecycleStep, string>>

export async function sendLifecycleEmails(admin: SupabaseClient, now = new Date(), opts: { dryRun?: boolean } = {}) {
    if ((process.env.LIFECYCLE_EMAILS || '').trim() !== 'on' && !opts.dryRun) return { skipped: 'disabled' as const }

    // Trialing now, or a trial that ended in the last 2 days
    const since = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString()
    const { data: subs, error } = await admin
        .from('subscriptions')
        .select('user_id, status, provider, created_at, trial_ends_at')
        .or(`status.eq.trialing,trial_ends_at.gte.${since}`)
    if (error) throw error

    let sent = 0
    let failed = 0
    const planned: { user: string; step: LifecycleStep }[] = []

    for (const row of subs ?? []) {
        const { data: userData } = await admin.auth.admin.getUserById(row.user_id)
        const user = userData?.user
        if (!user?.email || DEMO_EMAILS.has(user.email.toLowerCase())) continue
        const meta = (user.app_metadata ?? {}) as Record<string, unknown>
        const lifecycle: Sent = (meta.lifecycle as Sent) ?? {}

        const [{ count }, { data: score }, { data: privacy }, { data: profile }] = await Promise.all([
            admin.from('integration_tokens').select('user_id', { count: 'exact', head: true }).eq('user_id', row.user_id).eq('status', 'connected'),
            admin.from('pmf_scores').select('score').eq('user_id', row.user_id).order('calculated_at', { ascending: false }).limit(1).maybeSingle(),
            admin.from('privacy_choices').select('product_emails').eq('user_id', row.user_id).maybeSingle(),
            admin.from('profiles').select('full_name').eq('id', row.user_id).maybeSingle(),
        ])

        const trialEndsAt = row.trial_ends_at ? new Date(row.trial_ends_at) : null
        const step = dueLifecycleStep({
            trialStartedAt: new Date(row.created_at),
            trialEndsAt,
            status: row.status,
            hasCard: Boolean(row.provider),
            connectedSources: count ?? 0,
            score: typeof score?.score === 'number' ? score.score : null,
            productEmails: privacy?.product_emails === true,
            sent: lifecycle,
        }, now)
        if (!step) continue
        planned.push({ user: row.user_id, step })
        if (opts.dryRun) continue

        // Claim the step first so overlapping runs never double-send
        const claimed: Sent = { ...lifecycle, [step]: now.toISOString() }
        const { error: claimError } = await admin.auth.admin.updateUserById(row.user_id, {
            app_metadata: { ...meta, lifecycle: claimed },
        })
        if (claimError) { failed++; continue }

        const firstName = (profile?.full_name || '').trim().split(/\s+/)[0] || null
        const s = typeof score?.score === 'number' ? score.score : null
        const content = lifecycleEmail(step, { firstName, score: s, scoreLabel: s === null ? null : getScoreLabel(s), trialEndsAt })
        const result = await sendMail({ to: user.email, ...content, fromName: FROM_NAME, replyTo: replyTo() })
        if (result.sent) sent++
        else {
            failed++
            await admin.auth.admin.updateUserById(row.user_id, { app_metadata: { ...meta, lifecycle } })
        }
    }
    return { candidates: subs?.length ?? 0, due: planned.length, sent, failed, ...(opts.dryRun ? { planned } : {}) }
}
