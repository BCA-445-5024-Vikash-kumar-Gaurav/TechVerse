import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms and Conditions — TeachVerse",
  description: "Terms and conditions for using TeachVerse.",
};

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

export default function TermsPage() {
  return (
    <div className="border-b border-border/80 bg-background">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Legal
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Terms and Conditions
        </h1>
        <p className="mt-4 text-sm text-muted-foreground">
          Last updated: July 17, 2026. By accessing or using TeachVerse (“we”, “us”, “our”), you
          agree to these Terms and Conditions. If you do not agree, do not use the service.
        </p>

        <div className="mt-10 space-y-10">
          <Section title="1. About TeachVerse">
            <p>
              TeachVerse is a blog and learning community where users can read, write, and engage
              with content. These terms govern your use of our website and related services.
            </p>
          </Section>

          <Section title="2. Eligibility and accounts">
            <p>
              You must provide accurate information when creating an account and keep your login
              credentials secure. You are responsible for activity that occurs under your account.
              We may suspend or terminate accounts that violate these terms or applicable law.
            </p>
          </Section>

          <Section title="3. Acceptable use">
            <ul className="list-disc space-y-2 pl-5">
              <li>Do not post unlawful, harmful, deceptive, or infringing content.</li>
              <li>Do not harass others, spam, or attempt to disrupt the service.</li>
              <li>Do not attempt unauthorized access to accounts, systems, or data.</li>
              <li>Do not use TeachVerse to violate any applicable laws or regulations.</li>
            </ul>
          </Section>

          <Section title="4. Your content">
            <p>
              You retain ownership of content you submit. By posting, you grant TeachVerse a
              non-exclusive, worldwide license to host, display, and distribute that content as
              needed to operate and promote the service. You represent that you have the rights to
              share what you publish.
            </p>
          </Section>

          <Section title="5. Purchases, refunds, and cancellations">
            <p>
              Where paid products or services are offered, all sales are final. TeachVerse does not
              offer refunds, returns, or cancellations once a purchase is completed. For details,
              see our{" "}
              <Link href="/refund" className="font-medium text-foreground underline-offset-4 hover:underline">
                Refund Policy
              </Link>{" "}
              and{" "}
              <Link
                href="/cancellation"
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                Cancellation Policy
              </Link>
              .
            </p>
          </Section>

          <Section title="6. Intellectual property">
            <p>
              TeachVerse branding, design, and platform materials (excluding user content) are owned
              by us or our licensors. You may not copy, modify, or redistribute them without
              permission, except as allowed by law.
            </p>
          </Section>

          <Section title="7. Disclaimers">
            <p>
              TeachVerse is provided “as is” and “as available.” We do not guarantee uninterrupted
              access, error-free operation, or that content posted by users is accurate or reliable.
              To the fullest extent permitted by law, we disclaim warranties of merchantability,
              fitness for a particular purpose, and non-infringement.
            </p>
          </Section>

          <Section title="8. Limitation of liability">
            <p>
              To the fullest extent permitted by law, TeachVerse and its operators are not liable
              for indirect, incidental, special, consequential, or punitive damages, or for any loss
              of profits, data, or goodwill arising from your use of the service.
            </p>
          </Section>

          <Section title="9. Privacy">
            <p>
              How we collect and use personal information is described in our{" "}
              <Link href="/privacy" className="font-medium text-foreground underline-offset-4 hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
          </Section>

          <Section title="10. Changes">
            <p>
              We may update these Terms from time to time. We will post the revised version on this
              page and update the “Last updated” date. Continued use of TeachVerse after changes
              means you accept the updated terms, to the extent permitted by law.
            </p>
          </Section>

          <Section title="11. Contact">
            <p>
              For questions about these Terms, please contact us at the support or email address we
              publish for TeachVerse.
            </p>
          </Section>
        </div>

        <p className="mt-12 text-sm text-muted-foreground">
          <Link href="/" className="font-medium text-foreground underline-offset-4 hover:underline">
            Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
