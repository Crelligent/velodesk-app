/**
 * Trial lifecycle emails in the VELODESK look (dark header, letter-spaced wordmark,
 * green stripe), written as personal notes from Uche. Pure: returns { subject, html, text }.
 * Tables + inline styles + hosted PNGs only, for Gmail, Outlook, Apple Mail and phones.
 */
import type { LifecycleStep } from './schedule'

export interface LifecycleEmail {
    subject: string
    html: string
    text: string
}

export interface LifecycleContext {
    firstName: string | null
    score: number | null
    scoreLabel: string | null
    trialEndsAt: Date | null
    appUrl?: string
}

const V = {
    black: '#0B0B0C',
    green: '#22C55E',
    greenDark: '#15803D',
    page: '#F4F4F5',
    text: '#1F2937',
    muted: '#6B7280',
    line: '#E5E7EB',
    tint: '#F0FDF4',
}
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"

const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const base = (u?: string) => (u || process.env.NEXT_PUBLIC_APP_URL || 'https://velodesk.crelligent.com').replace(/\/+$/, '')

const fmtDate = (d: Date) =>
    d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Lagos' })

const P = (t: string) =>
    `<p style="margin:0 0 16px;font-family:${FONT};font-size:15px;line-height:1.65;color:${V.text};">${t}</p>`

const button = (href: string, label: string) => `
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 22px;">
  <tr><td align="center" style="border-radius:10px;background:${V.green};">
    <a href="${href}" style="display:inline-block;padding:13px 26px;font-family:${FONT};font-size:15px;font-weight:700;color:${V.black};text-decoration:none;border-radius:10px;">${label}</a>
  </td></tr>
</table>`

const callout = (inner: string) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 20px;">
  <tr><td style="background:${V.tint};border-left:3px solid ${V.green};border-radius:8px;padding:16px 18px;font-family:${FONT};font-size:14px;line-height:1.6;color:${V.text};">${inner}</td></tr>
</table>`

function layout(app: string, preheader: string, body: string, footerNote: string) {
    return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Velodesk</title></head>
<body style="margin:0;padding:0;background:${V.page};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${V.page};">
<tr><td align="center" style="padding:28px 12px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#FFFFFF;border-radius:14px;overflow:hidden;border:1px solid ${V.line};">
    <tr><td style="background:${V.black};padding:22px 28px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="vertical-align:middle;padding-right:12px;"><img src="${app}/email/velodesk-owl-white.png" width="30" height="30" alt="" style="display:block;border:0;"></td>
        <td style="vertical-align:middle;font-family:${FONT};font-size:15px;font-weight:800;letter-spacing:4px;color:#FFFFFF;">VELODESK</td>
      </tr></table>
    </td></tr>
    <tr><td style="height:3px;line-height:3px;font-size:0;background:${V.green};">&nbsp;</td></tr>
    <tr><td style="padding:32px 28px 8px;">${body}</td></tr>
    <tr><td style="padding:0 28px 28px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${V.line};padding-top:18px;width:100%;"><tr>
        <td style="vertical-align:middle;width:52px;padding-top:18px;"><img src="${app}/email/velodesk-avatar.png" width="40" height="40" alt="" style="display:block;border-radius:50%;border:0;"></td>
        <td style="vertical-align:middle;padding-top:18px;font-family:${FONT};font-size:14px;line-height:1.5;color:${V.text};"><strong>Uche Igboanugo</strong><br><span style="color:${V.muted};">Founder, Velodesk · Crelligent</span></td>
      </tr></table>
    </td></tr>
  </table>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
    <tr><td style="padding:16px 28px;font-family:${FONT};font-size:12px;line-height:1.6;color:${V.muted};text-align:center;">
      ${footerNote}<br>Velodesk by Crelligent &amp; Company Limited, Lagos, Nigeria.
    </td></tr>
  </table>
</td></tr></table>
</body></html>`
}

const SERVICE_NOTE = 'You are getting this because you started a Velodesk trial. Reply any time; it comes straight to me.'
const TIPS_NOTE = (app: string) =>
    `You asked for product tips. <a href="${app}/dashboard/settings" style="color:${V.muted};">Turn them off in Settings</a>.`

export function lifecycleEmail(step: LifecycleStep, ctx: LifecycleContext): LifecycleEmail {
    const app = base(ctx.appUrl)
    const hi = ctx.firstName ? `Hi ${esc(ctx.firstName)},` : 'Hi there,'
    const hiText = ctx.firstName ? `Hi ${ctx.firstName},` : 'Hi there,'
    const integrations = `${app}/dashboard/integrations`
    const dashboard = `${app}/dashboard`
    const pricing = `${app}/pricing`
    const ends = ctx.trialEndsAt ? fmtDate(ctx.trialEndsAt) : null

    switch (step) {
        case 'setup': {
            const subject = 'Your PMF Score is one connection away'
            const html = layout(app, 'Connect one data source and Velodesk scores your product-market fit in minutes.', [
                P(hi),
                P('Thanks for starting a Velodesk trial. Your PMF Score is built from your real numbers, so the first step is to connect one data source.'),
                callout('<strong>Quickest options:</strong> Stripe, Paystack or Flutterwave for revenue · HubSpot for pipeline · Google Analytics for usage. Each one takes about a minute, and Velodesk only reads from it.'),
                button(integrations, 'Connect a data source'),
                P('Once it syncs, your score and the reasons behind it appear on your dashboard.'),
            ].join(''), SERVICE_NOTE)
            const text = `${hiText}\n\nThanks for starting a Velodesk trial. Your PMF Score is built from your real numbers, so the first step is to connect one data source.\n\nQuickest options: Stripe, Paystack or Flutterwave for revenue, HubSpot for pipeline, Google Analytics for usage. Each takes about a minute, and Velodesk only reads from it.\n\nConnect a data source: ${integrations}\n\nUche Igboanugo\nFounder, Velodesk`
            return { subject, html, text }
        }
        case 'score_ready': {
            const score = ctx.score ?? 0
            const label = ctx.scoreLabel ?? ''
            const subject = `Your PMF Score is ${score}${label ? ` (${label})` : ''}`
            const html = layout(app, 'Your first Velodesk PMF Score is ready, with what is driving it.', [
                P(hi),
                P('Your first PMF Score is in.'),
                `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 20px;"><tr>
                   <td style="font-family:${FONT};font-size:44px;font-weight:800;color:${V.black};padding-right:14px;">${score}</td>
                   <td style="font-family:${FONT};font-size:15px;font-weight:700;color:${V.greenDark};">${esc(label)}<br><span style="font-weight:400;color:${V.muted};font-size:13px;">out of 100</span></td>
                 </tr></table>`,
                P('Your dashboard shows which signals are pulling it up and which are holding it back. Connecting a second source (revenue plus usage, say) makes the score sharper.'),
                button(dashboard, 'See what is driving it'),
                P('If anything in the breakdown looks wrong to you, reply and tell me. I read every message.'),
            ].join(''), SERVICE_NOTE)
            const text = `${hiText}\n\nYour first PMF Score is in: ${score}/100${label ? ` (${label})` : ''}.\n\nYour dashboard shows which signals are pulling it up and which are holding it back. Connecting a second source makes the score sharper.\n\nSee what is driving it: ${dashboard}\n\nIf anything looks wrong, reply and tell me.\n\nUche Igboanugo\nFounder, Velodesk`
            return { subject, html, text }
        }
        case 'stuck': {
            const subject = 'Can I help you get set up?'
            const html = layout(app, 'Reply to this email and I will help you connect your first source.', [
                P(hi),
                P('I noticed you have not connected a data source yet, so Velodesk has nothing to score. That usually means something got in the way.'),
                P('Just reply and tell me what you use for payments, CRM or analytics. I will tell you the fastest way to connect it, or set it up with you on a short call.'),
                button(integrations, 'Or connect one now'),
            ].join(''), SERVICE_NOTE)
            const text = `${hiText}\n\nI noticed you have not connected a data source yet, so Velodesk has nothing to score. That usually means something got in the way.\n\nJust reply and tell me what you use for payments, CRM or analytics, and I will tell you the fastest way to connect it, or set it up with you on a short call.\n\nOr connect one now: ${integrations}\n\nUche Igboanugo\nFounder, Velodesk`
            return { subject, html, text }
        }
        case 'features': {
            const subject = 'Three things in Velodesk most founders miss'
            const item = (title: string, body: string, href: string) =>
                `<tr><td style="padding:0 0 16px;font-family:${FONT};font-size:14px;line-height:1.6;color:${V.text};"><a href="${href}" style="font-weight:700;color:${V.greenDark};text-decoration:none;">${title} →</a><br>${body}</td></tr>`
            const html = layout(app, 'The Simulator, the Investor Data Room and the Signal Feed.', [
                P(hi),
                P('You are a week into your trial. Beyond the score, three features are worth a look:'),
                `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 8px;">
                  ${item('Simulator', 'Change retention, growth, CAC or NPS and see how your PMF Score would move before you commit to anything.', `${app}/dashboard/simulator`)}
                  ${item('Investor Data Room', 'Share one link to your metrics and reports with investors instead of sending spreadsheets.', `${app}/dashboard/data-room`)}
                  ${item('Signal Feed', 'Daily alerts on what changed in your numbers, right on your dashboard.', dashboard)}
                </table>`,
                button(dashboard, 'Open Velodesk'),
            ].join(''), TIPS_NOTE(app))
            const text = `${hiText}\n\nYou are a week into your trial. Beyond the score, three features are worth a look:\n\n- Simulator: see how your PMF Score would move if retention, growth, CAC or NPS changed. ${app}/dashboard/simulator\n- Investor Data Room: share one link to your metrics and reports with investors. ${app}/dashboard/data-room\n- Signal Feed: daily alerts on what changed in your numbers. ${dashboard}\n\nUche Igboanugo\nFounder, Velodesk\n\nTurn tips off in Settings: ${app}/dashboard/settings`
            return { subject, html, text }
        }
        case 'trial_ending': {
            const subject = ends ? `Your Velodesk trial ends on ${ends}` : 'Your Velodesk trial ends soon'
            const html = layout(app, 'Pick a plan to keep your score, integrations and data room running.', [
                P(hi),
                P(`Your Velodesk trial ends${ends ? ` on <strong>${ends}</strong>` : ' in a few days'}. To keep your PMF Score updating, your integrations syncing and your data room live, choose a plan:`),
                callout('<strong>Founder</strong> · ₦10,000 a month<br><strong>Startup</strong> · ₦25,000 a month'),
                button(pricing, 'Choose a plan'),
                P('If you are not ready, nothing is deleted when the trial ends. Your data is kept and you can pick up where you left off.'),
            ].join(''), SERVICE_NOTE)
            const text = `${hiText}\n\nYour Velodesk trial ends${ends ? ` on ${ends}` : ' in a few days'}. To keep your PMF Score updating, your integrations syncing and your data room live, choose a plan:\n\nFounder: N10,000 a month\nStartup: N25,000 a month\n\nChoose a plan: ${pricing}\n\nNothing is deleted when the trial ends; your data is kept.\n\nUche Igboanugo\nFounder, Velodesk`
            return { subject, html, text }
        }
        case 'trial_ended': {
            const subject = 'Your Velodesk trial has ended (your data is kept)'
            const html = layout(app, 'Pick a plan any time to pick up where you left off.', [
                P(hi),
                P('Your Velodesk trial has ended. Your data, score history and connections are kept, so choosing a plan picks up exactly where you left off.'),
                button(pricing, 'Choose a plan'),
                P('If Velodesk was not the right fit, I would really value one line on why. Just reply; it helps me make it better.'),
            ].join(''), SERVICE_NOTE)
            const text = `${hiText}\n\nYour Velodesk trial has ended. Your data, score history and connections are kept, so choosing a plan picks up exactly where you left off.\n\nChoose a plan: ${pricing}\n\nIf Velodesk was not the right fit, I would really value one line on why. Just reply.\n\nUche Igboanugo\nFounder, Velodesk`
            return { subject, html, text }
        }
    }
}
