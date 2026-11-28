/**
 * Trial lifecycle emails: which step (if any) is due for one trialing user today.
 * Pure: no I/O, so it is unit-tested directly.
 *
 * Each step has a send window. A user who joins the sequence late (or a cron that
 * missed a day) only gets steps whose window is still open, never a stale backlog,
 * and at most ONE email per run, so nobody gets two on the same day.
 */
export type LifecycleStep = 'setup' | 'score_ready' | 'stuck' | 'features' | 'trial_ending' | 'trial_ended'

export interface LifecycleUser {
    /** When the trial started (subscription created_at). */
    trialStartedAt: Date
    /** When the trial ends; null if unknown. */
    trialEndsAt: Date | null
    status: string
    /** Card on file (a billing provider is attached): the billing reminder already covers trial end. */
    hasCard: boolean
    connectedSources: number
    score: number | null
    /** Opted in to product tips (privacy_choices.product_emails). */
    productEmails: boolean
    /** Steps already sent: step → ISO date. */
    sent: Partial<Record<LifecycleStep, string>>
}

const DAY = 24 * 60 * 60 * 1000

const daysBetween = (from: Date, to: Date) => (to.getTime() - from.getTime()) / DAY

/** Order matters: the first due step wins. Time-critical trial notices come first. */
export function dueLifecycleStep(u: LifecycleUser, now: Date): LifecycleStep | null {
    const age = daysBetween(u.trialStartedAt, now)
    const sent = (s: LifecycleStep) => Boolean(u.sent[s])
    const card = u.hasCard

    // Trial has ended and they did not convert: one "your data is kept" note within 2 days.
    if (u.trialEndsAt && !card && !sent('trial_ended')) {
        const since = daysBetween(u.trialEndsAt, now)
        if (since >= 0 && since < 2 && u.status !== 'active') return 'trial_ended'
    }

    if (u.status !== 'trialing') return null

    // 3 days before a card-less trial ends (window: 3..1 days left).
    if (u.trialEndsAt && !card && !sent('trial_ending')) {
        const left = daysBetween(now, u.trialEndsAt)
        if (left > 0 && left <= 3) return 'trial_ending'
    }

    const connected = u.connectedSources > 0

    // First score is in: share it (any time from day 1 to day 10).
    if (connected && u.score !== null && !sent('score_ready') && age >= 1 && age < 10) return 'score_ready'

    // Nothing connected yet.
    if (!connected) {
        if (!sent('setup') && age >= 1 && age < 3) return 'setup'
        if (!sent('stuck') && age >= 4 && age < 7) return 'stuck'
    }

    // Day 7–9 tour of the other features, for people who asked for tips.
    if (u.productEmails && !sent('features') && age >= 7 && age < 10) return 'features'

    return null
}
