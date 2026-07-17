import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Cancellation Policy — TeachVerse",
  description:
    "TeachVerse cancellation policy. No cancellations or returns; purchases are final.",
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

export default function CancellationPage() {
  return (
    <div className="border-b border-border/80 bg-background">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Legal
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Cancellation Policy
        </h1>
        <p className="mt-4 text-sm text-muted-foreground">
          Last updated: July 17, 2026. This Cancellation Policy explains that TeachVerse does not
          allow cancellations or returns for paid products or services.
        </p>

        <div className="mt-10 space-y-10">
          <Section title="1. No cancellations">
            <p>
              <strong className="text-foreground">Cancellations are not available.</strong> Once you
              complete a purchase on TeachVerse, you cannot cancel the order, subscription, or
              related service. There is no cooling-off period, free trial cancellation window, or
              mid-term cancellation option offered by us.
            </p>
          </Section>

          <Section title="2. No returns">
            <p>
              We do not accept returns of digital goods, memberships, courses, or any other paid
              offerings. Purchases cannot be reversed through a return request.
            </p>
          </Section>

          <Section title="3. Effect of this policy">
            <p>
              Because cancellations and returns are not permitted, amounts paid are not returned
              under this policy. Our{" "}
              <Link href="/refund" className="font-medium text-foreground underline-offset-4 hover:underline">
                Refund Policy
              </Link>{" "}
              confirms that no refunds are provided.
            </p>
          </Section>

          <Section title="4. Account closure">
            <p>
              You may stop using TeachVerse or request account-related assistance where we offer it,
              but closing or deleting an account does not cancel a completed purchase or entitle you
              to a refund.
            </p>
          </Section>

          <Section title="5. Related policies">
            <p>
              See also our{" "}
              <Link href="/refund" className="font-medium text-foreground underline-offset-4 hover:underline">
                Refund Policy
              </Link>{" "}
              and{" "}
              <Link href="/terms" className="font-medium text-foreground underline-offset-4 hover:underline">
                Terms and Conditions
              </Link>
              .
            </p>
          </Section>

          <Section title="6. Contact">
            <p>
              For questions about this policy, contact us at the support or email address we publish
              for TeachVerse. Contacting us does not create a right to cancel or return a purchase.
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
