import type { Metadata } from "next";
import Link from "next/link";
import { CookieChoicesLink } from "@/components/privacy/CookieChoicesLink";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Velodesk Privacy Policy — how we collect, use, and protect your data.",
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <nav className="px-8 py-4 border-b border-white/5">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-xl font-light">
            <span className="text-[#22c55e]">Velo</span>desk
          </Link>
          <Link
            href="/signup"
            className="text-sm px-4 py-2 bg-[#22c55e] rounded hover:bg-[#16a34a] transition"
          >
            Start Free
          </Link>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-8 py-16">
        <h1 className="text-4xl font-extralight mb-8">Privacy Policy</h1>
        <p className="text-sm text-gray-500 mb-12">
          Last updated: {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
        </p>

        <div className="space-y-10 text-gray-400 leading-relaxed">
          <section>
            <h2 className="text-xl font-light text-white mb-4">
              1. Information We Collect
            </h2>
            <p>
              When you create a Velodesk account, we collect your name, email
              address, company name, and any other information you provide
              during onboarding. We also collect usage data, analytics, and
              information from third-party integrations you connect (such as
              Stripe, Mixpanel, HubSpot, and others) to calculate your PMF
              Score.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-light text-white mb-4">
              2. How We Use Your Information
            </h2>
            <p>
              We use your information to provide, maintain, and improve
              Velodesk&apos;s services, including calculating your Product-Market
              Fit score, generating reports, and delivering AI-powered insights.
              We do not sell your personal data to third parties.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-light text-white mb-4">
              3. Data Security
            </h2>
            <p>
              We implement industry-standard security measures to protect your
              data. All data is encrypted in transit using TLS and at rest. We
              use Supabase for secure data storage with row-level security
              policies.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-light text-white mb-4">
              4. Third-Party Integrations
            </h2>
            <p>
              When you connect third-party services, we access only the data
              necessary to calculate your PMF metrics. You can disconnect any
              integration at any time from your dashboard settings.
            </p>
          </section>

          <section id="google-user-data">
            <h2 className="text-xl font-light text-white mb-4">
              Google User Data
            </h2>
            <div className="space-y-3">
              <p>
                If you choose to connect Google Analytics or Google Search Console, Velodesk asks Google for
                read-only access and uses it only to calculate your own metrics:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>
                  <strong className="text-white">Google Analytics</strong> (analytics.readonly): your
                  property&apos;s daily, weekly and monthly active user counts, used for the engagement and
                  stickiness metrics in your PMF Score.
                </li>
                <li>
                  <strong className="text-white">Google Search Console</strong> (webmasters.readonly): the list of
                  your verified sites, and total clicks and impressions for your site over the last 28 days and
                  the 28 days before, used for the Search demand signal on your dashboard.
                </li>
              </ul>
              <p>
                We store the access token needed to keep the connection working and the totals listed above. We do
                not read data about individual visitors, we never create, change or delete anything in your Google
                accounts, and the results are shown only to you and to people you choose to share your dashboard
                or data room with. If you opt in to benchmarking, only your overall PMF Score is used, and only in
                anonymised group figures. We do not sell Google user data, use it for advertising, or use it to train
                AI models, and no person at Crelligent reads it except with your permission, for security, or
                to comply with the law.
              </p>
              <p>
                You can disconnect at any time from Dashboard → Integrations, which deletes the stored access, and
                you can also remove Velodesk at{" "}
                <a href="https://myaccount.google.com/permissions" className="text-[#22c55e] hover:underline">
                  myaccount.google.com/permissions
                </a>
                .
              </p>
              <p>
                Velodesk&apos;s use and transfer of information received from Google APIs adheres to the{" "}
                <a
                  href="https://developers.google.com/terms/api-services-user-data-policy"
                  className="text-[#22c55e] hover:underline"
                >
                  Google API Services User Data Policy
                </a>
                , including the Limited Use requirements.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-light text-white mb-4">
              5. Your Rights
            </h2>
            <p>
              You have the right to access, correct, or delete your personal
              data at any time. You can export your data or request account
              deletion by contacting us at{" "}
              <a
                href="mailto:support@crelligent.com"
                className="text-[#22c55e] hover:underline"
              >
                support@crelligent.com
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-xl font-light text-white mb-4">
              Cookies
            </h2>
            <p className="text-gray-400 leading-relaxed">
              We only load site measurement (Google Tag Manager, Apollo, and Microsoft Clarity, which records how visitors use our public pages) if you accept it. Clarity is never used on signed-in pages, where your business data is shown.
              Signed-in users can also change this, and other optional uses of their data, in Settings → Privacy.{" "}
              <CookieChoicesLink />
            </p>
          </section>

          <section>
            <h2 className="text-xl font-light text-white mb-4">
              6. Contact Us
            </h2>
            <p>
              If you have questions about this privacy policy, contact us at{" "}
              <a
                href="mailto:support@crelligent.com"
                className="text-[#22c55e] hover:underline"
              >
                support@crelligent.com
              </a>
              .
            </p>
          </section>
        </div>
      </main>

      <footer className="py-12 px-8 border-t border-white/5">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="text-sm text-gray-500">
            © {new Date().getFullYear()} Velodesk. A Crelligent Product.
          </div>
          <div className="flex gap-6 text-sm text-gray-500">
            <Link href="/privacy" className="text-white">Privacy</Link>
            <Link href="/terms" className="hover:text-white transition">Terms</Link>
            <Link href="/contact" className="hover:text-white transition">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
