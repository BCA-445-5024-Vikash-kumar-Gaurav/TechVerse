import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Refund Policy — TeachVerse",
  description: "TeachVerse refund policy. All sales are final; no refunds are provided.",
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

export default function RefundPage() {
  return (
    <div className="border-b border-border/80 bg-background">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Legal
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Refund Policy
        </h1>
        <p className="mt-4 text-sm text-muted-foreground">
          Last updated: July 17, 2026. This Refund Policy explains TeachVerse’s approach to
          refunds for any paid products or services.
        </p>

        <div className="mt-10 space-y-10">
          <Section title="1. No refunds">
            <p>
              <strong className="text-foreground">All sales are final.</strong> TeachVerse does not
              offer refunds of any kind. Once a payment is completed, it is non-refundable,
              regardless of unused time, change of mind, dissatisfaction, accidental purchase, or
              any other reason.
            </p>
          </Section>

          <Section title="2. No returns">
            <p>
              Digital products, memberships, subscriptions, and related services are not eligible
              for return. There is no return process and no credit or exchange in place of a refund.
            </p>
          </Section>

          <Section title="3. Scope">
            <p>
              This policy applies to all paid offerings on TeachVerse, including any one-time
              purchases, subscriptions, or upgrades, whether paid now or in the future through our
              site or linked payment flows.
            </p>
          </Section>

          <Section title="4. Exceptions">
            <p>
              If a payment provider or applicable law requires a refund in a specific case, we will
              comply only to the extent legally required. Outside those limited situations, no
              refund will be issued.
            </p>
          </Section>

          <Section title="5. Related policies">
            <p>
              Cancellations are also not available. See our{" "}
              <Link
                href="/cancellation"
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                Cancellation Policy
              </Link>
              . General use of the platform is governed by our{" "}
              <Link href="/terms" className="font-medium text-foreground underline-offset-4 hover:underline">
                Terms and Conditions
              </Link>
              .
            </p>
          </Section>

          <Section title="6. Contact">
            <p>
              If you have questions about this policy, contact us at the support or email address we
              publish for TeachVerse. Contacting us does not create an entitlement to a refund.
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
