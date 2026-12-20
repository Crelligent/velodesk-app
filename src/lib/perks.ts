/**
 * Partner perks: founders who arrive through a partner or perks marketplace get a
 * longer free trial than the public 14 days (30 by default; a partner may set its own). Each partner has its own code so
 * sign-ups can be attributed (stored as user_metadata.perk_code).
 *
 * Flow: /perks/<code> landing page -> /api/perks/claim?code=<code> (sets a cookie)
 * -> /signup?perk=<code>. The code is saved to user metadata at email sign-up and
 * read from the cookie for Google sign-up; ensureTrial() applies the longer trial
 * the first time a trial is created. It never extends an existing trial.
 *
 * Pure module: safe to import from client components.
 */

export const PERK_COOKIE = 'vd_perk'
export const PERK_COOKIE_MAX_AGE = 60 * 60 * 24 * 30 // 30 days
/** Default perk trial length; a partner can override it with `trialDays`. */
export const PERK_TRIAL_DAYS = 30

export interface Perk {
    /** Shown on the landing page and signup form: "for <partner> founders" */
    partner: string
    /** Free trial length for this partner, when it differs from PERK_TRIAL_DAYS */
    trialDays?: number
    /** Extra trial days, once, when the founder connects this integration during the trial */
    connectBonus?: { provider: string; days: number; label: string }
    /** Complimentary active plan (no expiry / no billing gate), capped at maxSlots */
    complimentaryPlan?: 'founder' | 'startup'
    /** Maximum number of accounts that can claim this complimentary cohort */
    maxSlots?: number
    /** Subscription provider tag used to count claimed slots */
    providerTag?: string
}

export const FOUNDING_COHORT_CODE = 'founding10'
export const FOUNDING_COHORT_MAX_SLOTS = 10
export const FOUNDING_COHORT_PROVIDER = 'founding_cohort'

export const PERKS: Record<string, Perk> = {
    founding10: {
        partner: 'Founding Cohort',
        complimentaryPlan: 'startup',
        maxSlots: FOUNDING_COHORT_MAX_SLOTS,
        providerTag: FOUNDING_COHORT_PROVIDER,
    },
    posthog: { partner: 'PostHog' },
    mixpanel: { partner: 'Mixpanel' },
    paystack: { partner: 'Paystack' },
    hubspot: { partner: 'HubSpot for Startups', trialDays: 30, connectBonus: { provider: 'hubspot', days: 30, label: 'HubSpot' } },
    google: { partner: 'Google for Startups' },
    vc4a: { partner: 'VC4A' },
    cchub: { partner: 'CcHub' },
    cascador: { partner: 'Cascador' },
    venturesplatform: { partner: 'Ventures Platform' },
    vestbee: { partner: 'Vestbee' },
    openvc: { partner: 'OpenVC' },
    secret: { partner: 'Secret' },
    f6s: { partner: 'F6S' },
    creditforstartups: { partner: 'Credit for Startups' },
    indiehackers: { partner: 'Indie Hackers' },
}

/** Returns the lower-cased code if it is a known perk, otherwise null. */
export function normalisePerk(code: unknown): string | null {
    if (typeof code !== 'string') return null
    const clean = code.trim().toLowerCase()
    return Object.prototype.hasOwnProperty.call(PERKS, clean) ? clean : null
}

/** Trial length for a known perk code (the partner's own length, else the default). */
export function perkTrialDays(code: string): number {
    return PERKS[code]?.trialDays ?? PERK_TRIAL_DAYS
}

export function getPerk(code: unknown): (Perk & { code: string; trialDays: number }) | null {
    const clean = normalisePerk(code)
    return clean ? { code: clean, ...PERKS[clean], trialDays: perkTrialDays(clean) } : null
}
