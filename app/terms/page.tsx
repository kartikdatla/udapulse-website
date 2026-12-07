import type { Metadata } from 'next';
import Link from 'next/link';
import { breadcrumbLd, jsonLdString } from '@/lib/jsonld';

// The terms of service, migrated word for word from the pre-redesign page (legacy/terms/index.html).
export const metadata: Metadata = {
  title: 'Terms of service',
  description:
    'The UDA Pulse terms of service: the app, Free and Premium, subscriptions and vouchers, your data, and the limits of our liability.',
  alternates: { canonical: '/terms/' },
};

const h2 = 'mt-10 text-2xl font-semibold';
const h3 = 'mt-6 text-lg font-semibold';
const p = 'mt-4 leading-relaxed';
const ul = 'mt-4 list-disc space-y-2 pl-6';

export default function TermsPage() {
  const ld = breadcrumbLd([
    { name: 'Home', path: '/' },
    { name: 'Terms of Service', path: '/terms/' },
  ]);
  return (
    <article className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Terms of Service</h1>
      <p className="mt-3 text-lg text-ink2">UDA Pulse - NHS Dental UDA &amp; Income Tracker</p>
      <p className="mt-1 text-sm text-ink2">Last updated: 4 December 2026</p>

      <section>
        <h2 className={h2}>1. Acceptance of Terms</h2>
        <p className={p}>
          By downloading, installing, or using UDA Pulse (&quot;the App&quot;), you agree to be bound by these Terms of
          Service (&quot;Terms&quot;). If you do not agree to these Terms, do not use the App.
        </p>
        <p className={p}>UDA Pulse is developed and operated by Dr. Kartik Datla (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;).</p>
      </section>

      <section>
        <h2 className={h2}>2. Description of Service</h2>
        <p className={p}>
          UDA Pulse is a personal productivity tool designed for dental professionals in the United Kingdom. It allows
          users to track Units of Dental Activity (UDAs), private income, CPD hours, lab bills, and open courses of
          treatment.
        </p>
        <p className={p}>
          <strong>
            UDA Pulse is NOT a medical device. It is not intended to provide clinical advice, diagnosis, or treatment
            recommendations. It is solely a record-keeping and productivity tool.
          </strong>
        </p>
      </section>

      <section>
        <h2 className={h2}>3. User Accounts &amp; Eligibility</h2>
        <p className={p}>
          UDA Pulse does not require account registration. The App is designed for use by qualified dental
          professionals and dental students in the UK. By using the App, you confirm that you are at least 16 years of
          age.
        </p>
      </section>

      <section>
        <h2 className={h2}>4. Free &amp; Premium Features</h2>
        <p className={p}>UDA Pulse is available as a free download with optional premium features.</p>
        <h3 className={h3}>Free Features</h3>
        <ul className={ul}>
          <li>Unlimited UDA entry tracking</li>
          <li>Basic daily, weekly, and monthly reports</li>
          <li>Single practice support</li>
          <li>Private income tracking</li>
          <li>Light and dark themes</li>
        </ul>
        <h3 className={h3}>Premium Features</h3>
        <ul className={ul}>
          <li>Multi-practice support</li>
          <li>Advanced reports with charts</li>
          <li>CSV data export</li>
          <li>CPD tracking with certificate attachments</li>
          <li>Lab bill management</li>
          <li>Open courses of treatment tracking</li>
        </ul>
      </section>

      <section>
        <h2 className={h2}>5. Subscriptions &amp; Payments</h2>
        <h3 className={h3}>In-App Purchases</h3>
        <p className={p}>
          Premium features are available as a monthly subscription, at the price shown in the app, purchased through
          the Apple App Store or Google Play Store.
        </p>
        <ul className={ul}>
          <li>
            <strong>Auto-Renewal:</strong> Subscriptions automatically renew at the end of each billing period unless
            cancelled at least 24 hours before the renewal date.
          </li>
          <li>
            <strong>Cancellation:</strong> You can cancel your subscription at any time through your device&apos;s App
            Store or Play Store subscription settings. Cancellation takes effect at the end of the current billing
            period — you will retain access to premium features until then.
          </li>
          <li>
            <strong>Refunds:</strong> Refund requests are handled by Apple or Google in accordance with their
            respective refund policies. We do not process refunds directly.
          </li>
          <li>
            <strong>Price Changes:</strong> We reserve the right to change subscription pricing. Any price changes will
            apply to the next renewal period after notice is given via the App Store or Play Store.
          </li>
        </ul>
        <h3 className={h3}>Voucher Codes</h3>
        <p className={p}>
          We may issue promotional voucher codes that grant temporary or lifetime access to premium features. Voucher
          codes are:
        </p>
        <ul className={ul}>
          <li>Single-use — each code can only be redeemed once per device</li>
          <li>Non-transferable between devices</li>
          <li>Non-refundable and have no cash value</li>
          <li>Subject to expiry dates where applicable (trial codes)</li>
          <li>Issued at our sole discretion and may be revoked if misused</li>
        </ul>
      </section>

      <section>
        <h2 className={h2}>6. Your Data &amp; Responsibilities</h2>
        <p className={p}>
          All data you enter into UDA Pulse is stored on your device. It leaves your device only in the cases set out
          in the <Link href="/privacy-policy/">privacy policy</Link>, for example if you choose to join a practice
          team. We do not back up your data. You are solely responsible for:
        </p>
        <ul className={ul}>
          <li>The accuracy of data you enter into the App</li>
          <li>Maintaining backups of your device (via iCloud, Google backup, etc.)</li>
          <li>Ensuring that no patient-identifiable data is entered into the App</li>
          <li>Complying with your professional and regulatory obligations (GDC, NHS England, etc.)</li>
        </ul>
        <p className={p}>
          If you delete the App or reset your device without a backup, your data will be permanently lost. We cannot
          recover it.
        </p>
      </section>

      <section>
        <h2 className={h2}>7. Intellectual Property</h2>
        <p className={p}>
          UDA Pulse, including its design, code, branding, and content, is the intellectual property of Dr. Kartik
          Datla. You may not copy, modify, distribute, reverse-engineer, or create derivative works from the App
          without prior written permission.
        </p>
      </section>

      <section>
        <h2 className={h2}>8. Disclaimer of Warranties</h2>
        <p className={p}>
          UDA Pulse is provided &quot;as is&quot; and &quot;as available&quot; without warranties of any kind, whether
          express or implied. We do not warrant that:
        </p>
        <ul className={ul}>
          <li>The App will be uninterrupted or error-free</li>
          <li>The App will meet your specific requirements</li>
          <li>Calculations or data within the App are accurate in all circumstances</li>
          <li>The App is suitable for any regulatory or compliance reporting</li>
        </ul>
        <p className={p}>
          You should always verify important figures independently. UDA Pulse is a personal productivity aid, not an
          official NHS reporting system.
        </p>
      </section>

      <section>
        <h2 className={h2}>9. Limitation of Liability</h2>
        <p className={p}>
          To the maximum extent permitted by law, we shall not be liable for any indirect, incidental, special,
          consequential, or punitive damages arising from your use of the App, including but not limited to:
        </p>
        <ul className={ul}>
          <li>Loss of data</li>
          <li>Loss of income or profits</li>
          <li>Inaccurate calculations or reports</li>
          <li>Failure to meet regulatory requirements</li>
        </ul>
        <p className={p}>
          Our total liability for any claim arising from use of the App shall not exceed the amount you paid for the
          App in the 12 months preceding the claim.
        </p>
      </section>

      <section>
        <h2 className={h2}>10. Termination</h2>
        <p className={p}>
          You may stop using UDA Pulse at any time by deleting the App from your device. We reserve the right to
          discontinue the App or any features at any time, with reasonable notice where practicable.
        </p>
      </section>

      <section>
        <h2 className={h2}>11. Changes to These Terms</h2>
        <p className={p}>
          We may update these Terms from time to time. Material changes will be communicated through the App or this
          page. Continued use of the App after changes constitutes acceptance of the updated Terms.
        </p>
      </section>

      <section>
        <h2 className={h2}>12. Governing Law</h2>
        <p className={p}>
          These Terms are governed by and construed in accordance with the laws of England and Wales. Any disputes
          arising from these Terms or your use of the App shall be subject to the exclusive jurisdiction of the courts
          of England and Wales.
        </p>
      </section>

      <section>
        <h2 className={h2}>13. Contact Us</h2>
        <p className={p}>If you have any questions about these Terms, please contact us:</p>
        <p className={p}>
          <strong>Email:</strong> <a href="mailto:drkdatla@gmail.com">drkdatla@gmail.com</a>
        </p>
        <p className={p}>
          <strong>Developer:</strong> Dr. Kartik Datla
        </p>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(ld) }} />
    </article>
  );
}
