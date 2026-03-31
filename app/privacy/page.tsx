import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy — TeachVerse",
  description: "How TeachVerse collects, uses, and protects your information.",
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

export default function PrivacyPage() {
  return (
    <div className="border-b border-border/80 bg-background">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Legal
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-4 text-sm text-muted-foreground">
          Last updated: March 31, 2026. TeachVerse (“we”, “us”) respects your privacy. This
          policy describes what information we collect when you use our website and services, how
          we use it, and your choices.
        </p>

        <div className="mt-10 space-y-10">
          <Section title="1. Who we are">
            <p>
              TeachVerse is a blog and learning community where users can read, write, and engage
              with content. This policy applies to visitors and registered users of our site.
            </p>
          </Section>

          <Section title="2. Information we collect">
            <p>
              <strong className="text-foreground">Account information.</strong> If you create an
              account, we collect the details you provide, such as your name, email address, and
              password (stored in hashed form). You may also add a profile picture and bio.
            </p>
            <p>
              <strong className="text-foreground">Google sign-in.</strong> If you choose “Continue
              with Google”, Google shares with us the profile data you authorize (for example your
              Google account identifier, email, name, and profile photo) so we can create or link
              your account. We do not receive your Google password.
            </p>
            <p>
              <strong className="text-foreground">Content you submit.</strong> We store posts,
              comments, and other content you publish, along with metadata such as timestamps.
            </p>
            <p>
              <strong className="text-foreground">Technical data.</strong> Like most sites, our
              servers and infrastructure may process standard information such as IP address,
              browser type, and request timestamps for security and reliability. Exact details
              depend on how and where the service is hosted.
            </p>
          </Section>

          <Section title="3. How we use your information">
            <ul className="list-disc space-y-2 pl-5">
              <li>To provide, maintain, and improve TeachVerse (including publishing and displaying content).</li>
              <li>To authenticate you and keep your session secure.</li>
              <li>To communicate with you about the service when needed (for example account or security notices).</li>
              <li>To protect against abuse, fraud, and unauthorized access.</li>
              <li>To comply with legal obligations when required.</li>
            </ul>
          </Section>

          <Section title="4. Cookies and similar technologies">
            <p>
              We use cookies and similar mechanisms for essential functions, including keeping you
              signed in after you log in (for example a secure session token). We may use
              additional cookies or local storage as needed for preferences or analytics; if we add
              non-essential tracking, we will update this policy and, where required, ask for your
              consent.
            </p>
          </Section>

          <Section title="5. Third-party services">
            <p>
              We rely on service providers to operate TeachVerse. For example, we may use cloud
              hosting, a database provider, image hosting for uploads (such as Cloudinary), and
              Google for OAuth sign-in. Those providers process data only as needed to perform
              services on our behalf and under appropriate safeguards. Their use of data is also
              governed by their own privacy policies.
            </p>
          </Section>

          <Section title="6. Data retention and security">
            <p>
              We retain your information for as long as your account is active or as needed to
              provide the service and for legitimate business or legal purposes. We use reasonable
              technical and organizational measures to protect personal data, but no method of
              transmission or storage is 100% secure.
            </p>
          </Section>

          <Section title="7. Your rights">
            <p>
              Depending on where you live, you may have rights to access, correct, delete, or
              export your personal information, or to object to or restrict certain processing.
              You can update some information in your profile settings. To exercise other rights,
              contact us using the details below.
            </p>
          </Section>

          <Section title="8. Children’s privacy">
            <p>
              TeachVerse is not directed at children under 13 (or the minimum age required in your
              jurisdiction). We do not knowingly collect personal information from children. If you
              believe we have collected such information, please contact us so we can delete it.
            </p>
          </Section>

          <Section title="9. International transfers">
            <p>
              Your information may be processed in countries other than where you live, including
              where our servers or providers operate. We take steps designed to ensure appropriate
              safeguards where required by law.
            </p>
          </Section>

          <Section title="10. Changes to this policy">
            <p>
              We may update this Privacy Policy from time to time. We will post the revised version
              on this page and update the “Last updated” date. Continued use of TeachVerse after
              changes means you accept the updated policy, to the extent permitted by law.
            </p>
          </Section>

          <Section title="11. Contact">
            <p>
              For privacy questions or requests, please contact us at the support or email address
              we publish for TeachVerse. If we add a dedicated contact, we will list it here.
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
