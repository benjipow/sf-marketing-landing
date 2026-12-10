import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BookingDialog } from "@/components/BookingDialog";
import { usePageMeta } from "@/hooks/use-page-meta";

const UPDATED = "December 10, 2026";
const IG = "https://www.instagram.com/benjipow/";

function LegalLayout({
  title,
  description,
  path,
  children,
}: {
  title: string;
  description: string;
  path: string;
  children: React.ReactNode;
}) {
  usePageMeta({ title: `${title} | Benji Pow`, description, path });
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <Navbar />
      <main className="px-6 md:px-12 py-20">
        <article className="max-w-3xl mx-auto">
          <p className="text-xs font-bold tracking-widest uppercase text-primary mb-4">Last updated {UPDATED}</p>
          <h1 className="font-serif text-4xl md:text-5xl mb-10">{title}</h1>
          <div className="space-y-6 text-muted-foreground leading-relaxed [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:text-foreground [&_h2]:pt-6 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_a]:text-primary [&_a:hover]:underline [&_strong]:text-foreground">
            {children}
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}

function ContactLine() {
  return (
    <p>
      Questions? Send a DM on Instagram at{" "}
      <a href={IG} target="_blank" rel="noopener noreferrer">
        @benjipow
      </a>{" "}
      or{" "}
      <BookingDialog>
        <button type="button" className="text-primary hover:underline">
          book a call
        </button>
      </BookingDialog>
      .
    </p>
  );
}

export function PrivacyPolicy() {
  return (
    <LegalLayout
      title="Privacy Policy"
      description="How benjipow.com collects, uses, and protects your information."
      path="/privacy"
    >
      <p>
        This Privacy Policy explains how Benji Pow ("I," "me") collects, uses, and protects information when you visit
        benjipow.com (the "Site") or book a call.
      </p>
      <h2>Information I Collect</h2>
      <ul>
        <li>
          <strong>Information you give me.</strong> When you book a call through the Site's scheduling calendar, you
          provide details like your name, email address, phone number, and any notes you share about your business.
        </li>
        <li>
          <strong>Information collected automatically.</strong> Like most websites, the Site's hosting and service
          providers may record basic technical data such as your IP address, browser type, device, and pages visited.
        </li>
      </ul>
      <h2>How I Use It</h2>
      <ul>
        <li>To schedule, confirm, and prepare for calls you request.</li>
        <li>To respond to your questions and provide services you ask for.</li>
        <li>To keep the Site secure and understand how it's used so I can improve it.</li>
      </ul>
      <p>I don't sell your personal information.</p>
      <h2>Service Providers</h2>
      <p>The Site relies on trusted third parties that process data on my behalf, including:</p>
      <ul>
        <li>An online scheduling and CRM platform that powers the booking calendar.</li>
        <li>Cloudflare, which hosts and delivers the Site.</li>
        <li>Google Fonts, which serves the Site's typefaces.</li>
      </ul>
      <p>Each provider handles your data under its own privacy policy.</p>
      <h2>Cookies</h2>
      <p>
        The Site itself doesn't use advertising cookies. The embedded booking calendar and hosting provider may use
        cookies or similar technologies needed for them to work. You can block or delete cookies in your browser
        settings.
      </p>
      <h2>Your Choices and Rights</h2>
      <p>
        You can ask to see, correct, or delete the personal information I hold about you. Depending on where you live,
        including California, you may have additional rights under local privacy laws. I'll respond to requests within
        a reasonable time.
      </p>
      <h2>Data Retention and Security</h2>
      <p>
        I keep personal information only as long as needed for the purposes above or as required by law, and I use
        reasonable measures to protect it. No method of transmission or storage is completely secure.
      </p>
      <h2>Children</h2>
      <p>The Site is meant for business owners and isn't directed to children under 13.</p>
      <h2>Changes</h2>
      <p>If this policy changes, I'll update the date at the top of this page.</p>
      <h2>Contact</h2>
      <ContactLine />
    </LegalLayout>
  );
}

export function TermsOfUse() {
  return (
    <LegalLayout
      title="Terms of Use"
      description="The terms that apply when you use benjipow.com."
      path="/terms"
    >
      <p>
        By using benjipow.com (the "Site"), you agree to these Terms of Use. If you don't agree, please don't use the
        Site.
      </p>
      <h2>Use of the Site</h2>
      <p>
        You may use the Site for lawful purposes only. Don't try to disrupt it, gain unauthorized access, or copy it for
        commercial use without permission.
      </p>
      <h2>Content and Intellectual Property</h2>
      <p>
        The Site's text, design, graphics, and other content belong to Benji Pow unless otherwise noted. Client work
        shown in case studies belongs to the respective clients. You may not
        reproduce any of it without written permission.
      </p>
      <h2>No Guarantees</h2>
      <p>
        Content on the Site is for general information only and isn't legal, financial, or tax advice. Results
        described in case studies reflect specific clients and circumstances and aren't a promise of similar results.
      </p>
      <h2>Services</h2>
      <p>
        Booking a call doesn't create a client relationship. Any paid engagement is governed by a separate written
        proposal or agreement.
      </p>
      <h2>Third-Party Links and Tools</h2>
      <p>
        The Site links to and embeds third-party websites and tools, such as the booking calendar. I'm not responsible
        for their content or practices.
      </p>
      <h2>Limitation of Liability</h2>
      <p>
        The Site is provided "as is." To the fullest extent allowed by law, Benji Pow isn't liable for any damages
        arising from your use of the Site.
      </p>
      <h2>Governing Law</h2>
      <p>These terms are governed by the laws of the State of California.</p>
      <h2>Changes</h2>
      <p>I may update these terms from time to time. The date at the top shows the latest version.</p>
      <h2>Contact</h2>
      <ContactLine />
    </LegalLayout>
  );
}

export function AccessibilityStatement() {
  return (
    <LegalLayout
      title="Accessibility"
      description="benjipow.com's commitment to an accessible website for everyone."
      path="/accessibility"
    >
      <p>
        I want benjipow.com to be usable by everyone, including people with disabilities. I aim to follow the Web
        Content Accessibility Guidelines (WCAG) 2.1, Level AA.
      </p>
      <h2>What I Do</h2>
      <ul>
        <li>Use readable type, strong color contrast, and clear headings.</li>
        <li>Add text descriptions to meaningful images.</li>
        <li>Keep buttons and links usable with a keyboard.</li>
        <li>Respect your device's reduced-motion setting where possible.</li>
      </ul>
      <h2>Known Limitations</h2>
      <p>
        Some content comes from third-party tools, such as the embedded booking calendar, which I don't fully control.
        If any part of the Site is hard to use, I'm happy to help another way, including booking your call directly.
      </p>
      <h2>Feedback</h2>
      <p>
        If you run into a barrier on this Site, please let me know so I can fix it.
      </p>
      <ContactLine />
    </LegalLayout>
  );
}
