/**
 * Monday 8 AM CEO Brief generator & sender.
 * Used both by POST /api/brief/send (instant preview/send) and the Monday cron run.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { sendMail } from '@/lib/mailer'
import { DEMO_EMAILS } from '@/lib/demo'
import { getScoreLabel } from '@/lib/pmf-score'
import { computeSignalElasticity, forecastPmfTrajectory } from '@/lib/predictive'

type BreakdownVal = number | { score: number | null } | null

function extractNum(v: BreakdownVal): number | null {
    if (typeof v === 'number') return v
    if (v && typeof v === 'object' && typeof v.score === 'number') return v.score
    return null
}

export async function sendBriefForUser(
    admin: SupabaseClient,
    userId: string,
    email: string,
    displayName: string
): Promise<{ sent: boolean; error?: string }> {
    const { data: rows } = await admin
        .from('pmf_scores')
        .select('score, breakdown, calculated_at')
        .eq('user_id', userId)
        .order('calculated_at', { ascending: false })
        .limit(6)

    const latest = rows?.[0]
    if (!latest || typeof latest.score !== 'number') {
        return { sent: false, error: 'No PMF score yet — run a 60-second diagnosis or connect a source first.' }
    }

    const score = Math.round(latest.score)
    const prev = rows && rows.length > 1 && typeof rows[1].score === 'number' ? Math.round(rows[1].score) : null
    const delta = prev !== null ? score - prev : null
    const stage = getScoreLabel(score)

    const rawBd = (latest.breakdown ?? {}) as Record<string, BreakdownVal>
    const signals: Record<string, number | null> = {}
    for (const [k, v] of Object.entries(rawBd)) {
        signals[k] = extractNum(v)
    }

    const history = (rows ?? [])
        .filter((r) => typeof r.score === 'number')
        .map((r) => ({ score: Math.round(r.score as number), calculated_at: r.calculated_at as string }))
        .reverse()

    const forecast = forecastPmfTrajectory(history, score)
    const elasticity = computeSignalElasticity(signals)
    const topLever = elasticity[0]

    const deltaText = delta === null ? '' : delta >= 0 ? ` (+${delta} pts)` : ` (${delta} pts)`
    const leverText = topLever
        ? `${topLever.label} (+${topLever.liftPer10Pts.toFixed(1)} PMF pts for every +10 pt gain)`
        : 'Retention'

    const subject = `Velodesk CEO Brief: PMF ${score}/100${deltaText} — This Week's #1 Move`

    const text = [
        `Good morning ${displayName},`,
        '',
        `Here is your 3-bullet Velodesk CEO Brief:`,
        `1. PMF Pulse: ${score}/100 (${stage})${deltaText}. 90-day trajectory: ${Math.round(forecast.projected90d)}/100.`,
        `2. #1 Highest-ROI Lever: ${leverText}.`,
        `3. This Week's Move: Open your 3-Mission PMF Climb and Money Leak Radar to lock in your next milestone.`,
        '',
        `Open Velodesk: https://velodesk.crelligent.com/dashboard`,
        '',
        `— Velodesk by Crelligent`,
    ].join('\n')

    const html = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; color: #0F172A; line-height: 1.6;">
            <div style="padding: 20px 24px; border: 1px solid #E2E8F0; border-radius: 14px; background: #FFFFFF;">
                <div style="font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #4F46E5; margin-bottom: 8px;">
                    Velodesk · Monday CEO Brief
                </div>
                <h2 style="margin: 0 0 12px; font-size: 22px; color: #0F172A;">
                    PMF Score: ${score}/100${deltaText}
                </h2>
                <p style="margin: 0 0 18px; font-size: 14px; color: #475569;">
                    Good morning ${displayName}, here are the 3 things that matter most this week:
                </p>
                <ol style="padding-left: 18px; margin: 0 0 22px; font-size: 14px; color: #1E293B;">
                    <li style="margin-bottom: 10px;">
                        <strong>Trajectory:</strong> You are in <strong>${stage}</strong>, projected to reach <strong>${Math.round(forecast.projected90d)}/100</strong> in 90 days.
                    </li>
                    <li style="margin-bottom: 10px;">
                        <strong>#1 Highest-ROI Lever:</strong> ${leverText}.
                    </li>
                    <li>
                        <strong>This Week's Move:</strong> Complete your 3 weekly missions and review your Money Leak Radar to accelerate to the next PMF tier.
                    </li>
                </ol>
                <a href="https://velodesk.crelligent.com/dashboard" style="display: inline-block; padding: 10px 18px; background: #4F46E5; color: #FFFFFF; text-decoration: none; border-radius: 8px; font-size: 13px; font-weight: 600;">
                    Open My Dashboard →
                </a>
            </div>
            <p style="font-size: 11px; color: #94A3B8; margin-top: 14px; text-align: center;">
                Sent by Velodesk · Crelligent Intelligence Platform
            </p>
        </div>
    `

    const res = await sendMail({
        to: email,
        subject,
        text,
        html,
        fromName: 'Velodesk CEO Brief',
    })
    return res.sent ? { sent: true } : { sent: false, error: res.error }
}

/**
 * Automated Monday run: sends the weekly CEO brief to every active user who has a PMF score.
 */
export async function sendWeeklyCeoBriefs(admin: SupabaseClient, now = new Date()) {
    // Only send on Mondays (UTC day 1)
    if (now.getUTCDay() !== 1) {
        return { skipped: 'not_monday' as const }
    }

    const { data: scoreUsers } = await admin
        .from('pmf_scores')
        .select('user_id')
        .order('calculated_at', { ascending: false })
        .limit(200)

    const uniqueIds = Array.from(new Set((scoreUsers ?? []).map((r) => r.user_id as string)))
    let sent = 0
    let failed = 0

    for (const userId of uniqueIds) {
        const { data } = await admin.auth.admin.getUserById(userId)
        const user = data?.user
        if (!user?.email || DEMO_EMAILS.has(user.email.toLowerCase())) continue

        const name =
            (user.user_metadata?.full_name as string) ||
            (user.user_metadata?.name as string) ||
            user.email.split('@')[0]

        const res = await sendBriefForUser(admin, userId, user.email, name)
        if (res.sent) sent++
        else failed++
    }

    return { sent, failed, checked: uniqueIds.length }
}
