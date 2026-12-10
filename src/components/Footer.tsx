import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Instagram } from "lucide-react";
import { BookingDialog } from "./BookingDialog";

type FooterLink = { label: string; to?: string; href?: string; book?: boolean };

const columns: { heading: string; links: FooterLink[] }[] = [
  {
    heading: "Services",
    links: [
      { label: "Fractional CMO", to: "/fractional-cmo" },
      { label: "Brand Strategy & Messaging", to: "/#strategy" },
      { label: "Website & Digital Presence", to: "/#strategy" },
      { label: "Google & AI Visibility", to: "/fractional-cmo" },
      { label: "Content Strategy", to: "/fractional-cmo" },
      { label: "Graphics & Media", to: "/#services" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About Me", to: "/#about" },
      { label: "Case Studies", to: "/#strategy" },
      { label: "How It Works", to: "/fractional-cmo#how-it-works" },
      { label: "Book a Call", book: true },
    ],
  },
  {
    heading: "Support",
    links: [
      { label: "Contact", book: true },
      { label: "Accessibility", to: "/accessibility" },
      { label: "Terms of Use", to: "/terms" },
      { label: "Privacy Policy", to: "/privacy" },
      { label: "Sitemap", href: "/sitemap.xml" },
    ],
  },
];

const linkClass = "text-sm text-muted-foreground hover:text-primary transition-colors text-left";

function FooterItem({ link }: { link: FooterLink }) {
  if (link.book) {
    return (
      <BookingDialog>
        <button type="button" className={linkClass}>
          {link.label}
        </button>
      </BookingDialog>
    );
  }
  if (link.href) {
    return (
      <a href={link.href} className={linkClass}>
        {link.label}
      </a>
    );
  }
  return (
    <Link to={link.to!} className={linkClass}>
      {link.label}
    </Link>
  );
}

export function Footer() {
  return (
    <footer className="relative border-t border-border/40 bg-[#171717]">
      {/* CTA band */}
      <div className="px-6 md:px-12 pt-16 md:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6 }}
          className="relative max-w-6xl mx-auto overflow-hidden rounded-[2rem] border border-border/60 bg-card px-8 py-10 md:px-14 md:py-14"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-primary/20 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute right-40 -bottom-32 h-72 w-72 rounded-full bg-[#FF7A33]/15 blur-3xl"
          />
          <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="font-serif text-3xl md:text-5xl leading-tight mb-4">
                Book Your Free Strategy Session
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                A free call to review your current marketing, get clear on your goals, and map a smarter path forward.
                No pressure. Just clear, honest insight.
              </p>
            </div>
            <div className="flex flex-col items-start md:items-center gap-3 shrink-0">
              <BookingDialog>
                <button
                  type="button"
                  className="rounded-full bg-primary text-primary-foreground px-8 py-4 text-xs font-bold tracking-widest uppercase hover:bg-primary/90 transition-colors shadow-[0_10px_40px_rgba(203,236,126,0.3)]"
                >
                  Book a Strategy Call
                </button>
              </BookingDialog>
              <p className="text-xs text-muted-foreground">Pick a time in under a minute.</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Link columns */}
      <div className="px-6 md:px-12 py-16 md:py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-10"
        >
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="text-2xl font-serif font-bold tracking-tight">
              BENJIPOW<span className="text-primary text-xs align-top">®</span>
            </Link>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed max-w-xs">
              Your right-hand marketing partner. San Francisco & remote.
            </p>
          </div>

          {columns.map((col) => (
            <nav key={col.heading} aria-label={col.heading}>
              <h3 className="text-[11px] font-bold tracking-[0.2em] uppercase mb-5">{col.heading}</h3>
              <ul className="space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <FooterItem link={l} />
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h3 className="text-[11px] font-bold tracking-[0.2em] uppercase mb-5">Follow Me</h3>
            <div className="flex items-center gap-4">
              <a
                href="https://www.instagram.com/benjipow/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Benji Pow on Instagram"
                className="grid place-items-center w-10 h-10 rounded-full border border-border/60 text-muted-foreground hover:text-primary hover:border-primary transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Copyright */}
      <div className="px-6 md:px-12 pb-10">
        <p className="max-w-6xl mx-auto text-center text-xs text-muted-foreground/80">
          © {new Date().getFullYear()} Benji Pow. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
