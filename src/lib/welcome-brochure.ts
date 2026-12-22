/**
 * Automatic Welcome Brochure & Founder's Manual Email.
 * Triggered once per real user when their email address is confirmed in /auth/callback.
 * Deduplicated via user.app_metadata.welcome_brochure_sent so re-logins never duplicate.
 */
import type { SupabaseClient, User } from '@supabase/supabase-js'
import { sendMail } from '@/lib/mailer'
import { DEMO_EMAILS } from '@/lib/demo'

const MANUAL_URL = 'https://velodesk.crelligent.com/manual'
const DASHBOARD_URL = 'https://velodesk.crelligent.com/dashboard'
const INTEGRATIONS_URL = 'https://velodesk.crelligent.com/dashboard/integrations'

export async function sendWelcomeBrochureOnce(
    admin: SupabaseClient,
    user: User
): Promise<{ sent: boolean; skipped?: string }> {
    const email = (user.email || '').trim().toLowerCase()
    if (!email || DEMO_EMAILS.has(email)) {
        return { sent: false, skipped: 'demo_or_missing_email' }
    }

    const meta = (user.app_metadata ?? {}) as Record<string, unknown>
    if (meta.welcome_brochure_sent) {
        return { sent: false, skipped: 'already_sent' }
    }

    const firstName =
        ((user.user_metadata?.full_name as string) || (user.user_metadata?.name as string) || '')
            .trim()
            .split(/\s+/)[0] || 'Founder'

    // Claim flag first to prevent concurrent duplicate sends
    try {
        await admin.auth.admin.updateUserById(user.id, {
            app_metadata: { ...meta, welcome_brochure_sent: new Date().toISOString() },
        })
    } catch {
        // non-fatal; proceed to send
    }

    const subject = `Welcome to Velodesk, ${firstName} — Your Founder's Manual & Quick-Start Brochure`

    const text = [
        `Welcome to Velodesk, ${firstName}!`,
        '',
        `Your email is confirmed and your workspace is live. Here is your Velodesk Founder's Manual — everything you need to get value in your first 5 minutes:`,
        '',
        `WHAT VELODESK OFFERS`,
        `1. 7-Signal PMF Score & 90-Day Trajectory Heatmap (Retention, Growth, NPS, Engagement, Time to Value, Expansion, Referral)`,
        `2. Go-to-Market (GTM) Channel Truth — connects WhatsApp, Meta Ads, Shopify, Paystack & Stripe to Day-60 Retained CAC so you stop funding leaky channels`,
        `3. Predictive Data Science & What-If Simulator — ranks your #1 highest-ROI lever automatically`,
        `4. Money Leak Radar & Weekly 3-Mission Climb + Monday 8 AM CEO Brief`,
        `5. Velodesk Studio & Verified PMF Certificate — 1-click Board Slides, Social Milestone Cards, and investor-ready PDFs`,
        '',
        `HOW VELODESK IS DIFFERENT`,
        `• Zero API-key cold start: get your score & Money Leak Radar in 60 seconds with 5 questions or a CSV drop.`,
        `• Built for everyday continuity (bootstrapped & VC-backed alike) — not just fundraising seasons.`,
        `• Native African & global stack: Paystack, Flutterwave, WhatsApp Business, Stripe, Shopify, Meta Ads, and 23 more read-only connectors.`,
        '',
        `YOUR FIRST 5 MINUTES`,
        `1. Open your dashboard: ${DASHBOARD_URL}`,
        `2. Run the 60-Second Diagnosis or connect 1–3 live tools: ${INTEGRATIONS_URL}`,
        `3. Read or save the full visual Founder's Manual (PDF): ${MANUAL_URL}`,
        '',
        `Reply directly to this email anytime if you want help wiring your stack.`,
        '',
        `— Uche & the Velodesk Team (Crelligent)`,
    ].join('\n')

    const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:24px;background:#F7F8FA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0F172A;line-height:1.6;">
  <div style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E6E8EE;border-radius:20px;overflow:hidden;">
    <div style="height:6px;background:linear-gradient(90deg,#4F46E5 0%,#0EA5E9 50%,#10B981 100%);"></div>

    <div style="padding:32px 32px 24px;">
      <div style="font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#4F46E5;margin-bottom:10px;">
        Velodesk by Crelligent · Founder's Welcome Brochure
      </div>
      <h1 style="margin:0 0 12px;font-size:26px;line-height:1.2;color:#0F172A;">
        Welcome to Velodesk, ${firstName}.
      </h1>
      <p style="margin:0 0 22px;font-size:14px;color:#475569;">
        Your email is confirmed and your workspace is ready. Velodesk is built to give you one honest operating scoreboard every Monday — stopping ad waste, catching churn early, and turning live telemetry into executive proof.
      </p>

      <div style="margin-bottom:26px;">
        <a href="${DASHBOARD_URL}" style="display:inline-block;padding:12px 20px;background:#4F46E5;color:#FFFFFF;text-decoration:none;border-radius:10px;font-size:13px;font-weight:600;margin-right:10px;">
          Open My Workspace →
        </a>
        <a href="${MANUAL_URL}" style="display:inline-block;padding:12px 18px;background:#F1F5F9;color:#0F172A;text-decoration:none;border-radius:10px;font-size:13px;font-weight:600;border:1px solid #E2E8F0;">
          Full Brochure (PDF)
        </a>
      </div>

      <div style="border-top:1px solid #EDF0F5;padding-top:22px;margin-bottom:22px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#64748B;margin-bottom:12px;">
          What You Unlock Inside Velodesk
        </div>
        <table width="100%" cellpadding="0" cellspacing="0" style="font-size:13px;color:#1E293B;">
          <tr><td style="padding:6px 0;"><strong>• 7-Signal PMF Score &amp; Heatmap:</strong> Retention, Growth, NPS, Engagement, Time to Value, Expansion &amp; Referral in one live score.</td></tr>
          <tr><td style="padding:6px 0;"><strong>• GTM Channel Truth:</strong> Connects Meta Ads, WhatsApp, Shopify, Paystack &amp; Stripe to Day-60 Retained CAC (Scale vs. Pause verdicts).</td></tr>
          <tr><td style="padding:6px 0;"><strong>• Predictive Analytics &amp; Money Leak Radar:</strong> 90-day OLS forecast, What-If Simulator, and exact monthly cash leakage.</td></tr>
          <tr><td style="padding:6px 0;"><strong>• Velodesk Studio &amp; PMF Certificate:</strong> 1-click 16:9 Board Slides, 4:5 Social Milestone Cards, and SHA-256 traction reports.</td></tr>
        </table>
      </div>

      <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;padding:18px 20px;margin-bottom:22px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#4F46E5;margin-bottom:8px;">
          How Velodesk Is Different
        </div>
        <p style="margin:0 0 8px;font-size:13px;color:#334155;">
          <strong>1. Zero API-key cold start:</strong> Get your score in 60 seconds via 5 quick questions or a Paystack/Shopify/Stripe CSV drop.
        </p>
        <p style="margin:0 0 8px;font-size:13px;color:#334155;">
          <strong>2. Everyday continuity, not just fundraising:</strong> Built for both profitable SMBs and VC-backed startups — with an automated Monday 8 AM CEO Brief.
        </p>
        <p style="margin:0;font-size:13px;color:#334155;">
          <strong>3. Read-only &amp; emerging-market native:</strong> 29 live connectors including Paystack, Flutterwave, and WhatsApp Business alongside Stripe, GA4, and HubSpot.
        </p>
      </div>

      <div style="font-size:13px;color:#475569;">
        <strong>Your 3-Step Quick Start:</strong><br/>
        1. Open <a href="${DASHBOARD_URL}" style="color:#4F46E5;text-decoration:none;font-weight:600;">Overview</a> and run your 60-Second Diagnosis (or upload a CSV).<br/>
        2. Connect 1–3 live tools in <a href="${INTEGRATIONS_URL}" style="color:#4F46E5;text-decoration:none;font-weight:600;">Integrations</a> (100% read-only).<br/>
        3. View or print the complete <a href="${MANUAL_URL}" style="color:#4F46E5;text-decoration:none;font-weight:600;">Velodesk Founder's Manual</a> anytime.
      </div>
    </div>

    <div style="background:#090D18;color:#94A3B8;padding:18px 32px;font-size:11px;text-align:center;">
      Need help connecting your stack? Just reply directly to this email.<br/>
      <span style="color:#FFFFFF;font-weight:600;">Velodesk by Crelligent</span> · velodesk.crelligent.com
    </div>
  </div>
</body>
</html>`

    const res = await sendMail({
        to: email,
        subject,
        text,
        html,
        fromName: 'Uche at Velodesk',
        replyTo: (process.env.LIFECYCLE_REPLY_TO || 'uche@crelligent.com').trim(),
    })

    return { sent: res.sent }
}
