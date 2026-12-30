import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  Compass,
  Layers,
  LineChart,
  Megaphone,
  MonitorSmartphone,
  Rocket,
  Search,
  Sparkles,
  Target,
  Workflow,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BookingDialog } from "@/components/BookingDialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { usePageMeta } from "@/hooks/use-page-meta";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6 },
};

const pillars = [
  {
    icon: Target,
    title: "Strategy and Execution, One Partner",
    body: "Senior-level marketing thinking without the six-figure salary. You get the plan and the person who makes sure it actually ships.",
  },
  {
    icon: Rocket,
    title: "Built for Where You Are",
    body: "Launching something new or stuck at a plateau, you get marketing built for your stage, backed by real data instead of guesswork.",
  },
  {
    icon: Workflow,
    title: "Flexible, Not Forever",
    body: "Growth isn't a straight line, and your support shouldn't be either. Start with a focused engagement, then scale up or down as you grow.",
  },
];

const audiences = [
  {
    title: "Small Business Owners",
    body: "You're great at what you do, but marketing keeps landing at the bottom of the list. You need someone to own it.",
  },
  {
    title: "Beauty Pros & Salon Owners",
    body: "18 years behind the chair means I speak your language: rebooking, retail, reviews, and getting found on Google.",
  },
  {
    title: "Founders & Startups",
    body: "You have the vision but no clear message, brand, or launch plan yet. Let's turn the idea into something people can buy.",
  },
  {
    title: "Event Organizers & Educators",
    body: "Tickets don't sell themselves. You need visibility, a site that converts, and a promotion plan that starts early.",
  },
];

const deliverables = [
  {
    icon: Compass,
    title: "Go-to-Market & Launch Planning",
    body: "Market and customer research, positioning, and a launch plan built to create demand and shorten the road to revenue.",
  },
  {
    icon: Megaphone,
    title: "Brand Positioning & Messaging",
    body: "A clear position, a voice that sounds like you, and messaging that works across your website, socials, and sales calls.",
  },
  {
    icon: MonitorSmartphone,
    title: "Website & Conversion",
    body: "Website copy written around your ideal customer's journey, with clear calls to action and booking or lead capture built in.",
  },
  {
    icon: Search,
    title: "Google & AI Search Visibility",
    body: "Keyword research, on-page SEO, and content that helps you show up on Google and in AI answers like ChatGPT.",
  },
  {
    icon: Layers,
    title: "Content Strategy & Systems",
    body: "Content pillars, scripts, and repeatable systems so you're posting with purpose instead of scrambling for ideas.",
  },
  {
    icon: LineChart,
    title: "Execution Oversight & Reporting",
    body: "Hands-on direction across SEO, content, and campaigns, with simple reporting so you always know what's working.",
  },
];

const steps = [
  {
    n: "01",
    title: "Free Strategy Call",
    body: "We review your business, your goals, and what's in the way. You leave with clear next steps, whether or not we work together.",
  },
  {
    n: "02",
    title: "3-Month Starter Engagement",
    body: "We set the foundation: audit, keyword research, positioning, a content strategy, and hands-on execution of the highest-impact work.",
  },
  {
    n: "03",
    title: "Ongoing Partnership",
    body: "Once the foundation is working, we move to a monthly partnership. I stay your right-hand marketing partner while you run the business.",
  },
];

const cases = [
  {
    tag: "Brand Strategy & Messaging",
    client: "Somatic Therapy SF",
    body: "Turned a therapist's name-only Wix site into a practice brand: a calm, illustrated identity, plain-language copy that explains touch-centered therapy, and a clear path from first conversation to first session.",
    image: "/somatic-after.jpg",
  },
  {
    tag: "Website & Digital Presence",
    client: "The Hair Symposium",
    body: "17,392 site sessions over the past year, with the homepage driving 73% of them, and $25,105 in online sales in 2026.",
    image: "/hairsymposium-capture.jpg",
  },
];

const faqGroups: { label: string; items: { q: string; a: string }[] }[] = [
  {
    label: "Getting Started",
    items: [
      {
        q: "What is a fractional CMO?",
        a: "A fractional CMO (Chief Marketing Officer) is a senior marketing leader who works with your business part-time or on contract. You get high-level strategy, leadership, and execution guidance without the cost of a full-time executive hire.",
      },
      {
        q: "Who should hire a fractional CMO?",
        a: "Small business owners, beauty pros, founders, and event organizers who need marketing leadership but aren't ready for, or don't need, a full-time marketing executive. It's a strong fit when marketing feels scattered, reactive, or keeps getting pushed to next week.",
      },
      {
        q: "When is the right time to hire one?",
        a: "When growth stalls, when you're about to launch something new, when you're spending money on marketing without knowing what's working, or when you're doing it all yourself and it's taking time away from the work only you can do.",
      },
      {
        q: "How do I get started?",
        a: "Book a free strategy call. We'll look at your goals, your current marketing, and what's getting in the way, and I'll recommend the best-fit next step.",
      },
    ],
  },
  {
    label: "Cost & Commitment",
    items: [
      {
        q: "How much does a fractional CMO cost?",
        a: "It depends on scope: how much strategy, hands-on execution, and support your business needs. You'll get a clear proposal after the strategy call. Ad spend and outside production costs are always separate and agreed upfront.",
      },
      {
        q: "How long does an engagement last?",
        a: "Most clients start with a 3-month starter engagement to build the foundation. After that, many move into an ongoing monthly partnership. You're never locked into more than we agree to.",
      },
      {
        q: "What's the difference between a fractional CMO and a full-time CMO?",
        a: "A full-time CMO is a permanent executive with a salary, benefits, and a long-term commitment. A fractional CMO gives you the same senior-level thinking on a part-time or project basis, at a fraction of the cost.",
      },
    ],
  },
  {
    label: "Working Together",
    items: [
      {
        q: "Are you strategic, hands-on, or both?",
        a: "Both. I own the strategy and priorities, and I do hands-on work like keyword research, website copy, content strategy, and scripting. Graphics and photo or video editing are included within the agreed project scope.",
      },
      {
        q: "Will you work with my team or other vendors?",
        a: "Yes. I work alongside your staff, freelancers, and agencies so everyone is pulling in the same direction toward the same goals.",
      },
      {
        q: "How is success measured?",
        a: "We agree on goals upfront and tie them to numbers that matter to your business, like search visibility, website traffic, leads, bookings, and sales. You'll get simple reporting so you can see progress.",
      },
    ],
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqGroups.flatMap((g) =>
    g.items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  ),
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "Benji Pow, Fractional CMO",
  url: "https://benjipow.com/fractional-cmo",
  image: "https://benjipow.com/og-image.jpg",
  areaServed: ["San Francisco Bay Area", "United States"],
  address: { "@type": "PostalAddress", addressLocality: "San Francisco", addressRegion: "CA", addressCountry: "US" },
  serviceType: "Fractional CMO and marketing strategy",
  sameAs: ["https://www.instagram.com/benjipow/"],
};

function BookButton({ label = "Book a Free Strategy Call", className = "" }: { label?: string; className?: string }) {
  return (
    <BookingDialog>
      <button
        type="button"
        className={`rounded-full bg-primary text-primary-foreground px-7 py-4 text-xs font-bold tracking-widest uppercase hover:bg-primary/90 transition-colors shadow-lg ${className}`}
      >
        {label}
      </button>
    </BookingDialog>
  );
}

const FractionalCMO = () => {
  usePageMeta({
    title: "Hire a Fractional CMO in San Francisco | Benji Pow",
    description:
      "Hire a fractional CMO for senior marketing strategy and hands-on execution without a full-time salary. Brand, website, SEO and content for small businesses. Book a free call.",
    path: "/fractional-cmo",
  });

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground overflow-x-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <Navbar />

      <main>
        {/* Hero */}
        <section className="relative px-6 md:px-12 pt-20 pb-24 max-w-7xl mx-auto">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-10 right-0 w-[520px] h-[520px] rounded-full bg-primary/10 blur-3xl"
          />
          <motion.div {...fadeUp} className="relative max-w-4xl">
            <p className="text-xs font-bold tracking-[0.25em] uppercase text-primary mb-6">
              Fractional CMO · San Francisco & Remote
            </p>
            <h1 className="font-serif text-4xl md:text-6xl leading-[1.05] mb-8">
              Hire a Fractional CMO: Senior Marketing Leadership Without the Full-Time Salary
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mb-10 leading-relaxed">
              Get a right-hand marketing partner who sets the strategy <em>and</em> gets it shipped: positioning,
              website, search, content, and launch plans for small businesses and founders who are done guessing.
              Luck runs out. Systems don't.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <BookButton />
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase hover:text-primary transition-colors"
              >
                How it works <ArrowDown className="w-4 h-4" />
              </a>
            </div>
          </motion.div>
        </section>

        {/* Pillars */}
        <section className="px-6 md:px-12 py-20 border-t border-border/40">
          <div className="max-w-7xl mx-auto">
            <motion.h2 {...fadeUp} className="font-serif text-3xl md:text-4xl text-center mb-14">
              Cut the Guesswork. Drive Growth. <span className="text-primary italic">Scale What Works.</span>
            </motion.h2>
            <div className="grid md:grid-cols-3 gap-6">
              {pillars.map((p, i) => (
                <motion.div
                  key={p.title}
                  {...fadeUp}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  className="rounded-3xl border border-border/60 bg-card p-8"
                >
                  <p.icon className="w-8 h-8 text-primary mb-6" />
                  <h3 className="font-serif text-2xl mb-3">{p.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{p.body}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* What is / Benefits */}
        <section className="px-6 md:px-12 py-20 border-t border-border/40">
          <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12">
            <motion.div {...fadeUp} className="rounded-3xl bg-card border border-border/60 p-8 md:p-10">
              <p className="text-xs font-bold tracking-widest uppercase text-primary mb-4">The Basics</p>
              <h2 className="font-serif text-3xl mb-5">What Is a Fractional CMO?</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                If you're looking to hire a fractional CMO, you're probably at a turning point. Growth has stalled,
                marketing has no clear direction, or you're doing it all yourself and it shows.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                A fractional Chief Marketing Officer is an experienced marketing leader who partners with your business
                part-time or on contract. You get senior strategy and someone accountable for results, with flexible hours
                and scalable support, at a fraction of the cost of a full-time executive.
              </p>
            </motion.div>
            <motion.div
              {...fadeUp}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="rounded-3xl bg-card border border-border/60 p-8 md:p-10"
            >
              <p className="text-xs font-bold tracking-widest uppercase text-primary mb-4">The Payoff</p>
              <h2 className="font-serif text-3xl mb-5">What Are the Benefits?</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                You get senior-level strategy right away, without the cost or commitment of a full-time hire. That
                means faster alignment between the plan and the work, clearer positioning, and more consistent growth.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                A fractional CMO brings structure and accountability, so your marketing stops being a pile of random
                tasks and becomes a system that's tied to revenue and flexible enough to grow with you.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Who it's for */}
        <section className="px-6 md:px-12 py-20 border-t border-border/40">
          <div className="max-w-7xl mx-auto">
            <motion.div {...fadeUp} className="max-w-2xl mb-12">
              <p className="text-xs font-bold tracking-widest uppercase text-primary mb-4">Who It's For</p>
              <h2 className="font-serif text-3xl md:text-5xl">Who Benefits from Hiring a Fractional CMO?</h2>
            </motion.div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {audiences.map((a, i) => (
                <motion.div
                  key={a.title}
                  {...fadeUp}
                  transition={{ duration: 0.6, delay: i * 0.08 }}
                  className="rounded-3xl border border-border/60 p-7 hover:border-primary/60 transition-colors"
                >
                  <Sparkles className="w-5 h-5 text-primary mb-5" />
                  <h3 className="font-serif text-xl mb-3">{a.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{a.body}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Deliverables */}
        <section className="px-6 md:px-12 py-20 border-t border-border/40 bg-card/40">
          <div className="max-w-7xl mx-auto">
            <motion.h2 {...fadeUp} className="font-serif text-3xl md:text-5xl text-center mb-14">
              What Fractional CMO Leadership Delivers
            </motion.h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {deliverables.map((d, i) => (
                <motion.div
                  key={d.title}
                  {...fadeUp}
                  transition={{ duration: 0.6, delay: (i % 3) * 0.08 }}
                  className="rounded-3xl bg-background border border-border/60 p-8"
                >
                  <d.icon className="w-7 h-7 text-primary mb-5" />
                  <h3 className="font-serif text-xl mb-3">{d.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{d.body}</p>
                </motion.div>
              ))}
            </div>
            <div className="text-center mt-12">
              <BookButton label="Start a Strategy Conversation" />
            </div>
          </div>
        </section>

        {/* Proof */}
        <section className="px-6 md:px-12 py-20 border-t border-border/40">
          <div className="max-w-7xl mx-auto">
            <motion.div {...fadeUp} className="flex flex-wrap items-end justify-between gap-6 mb-12">
              <div>
                <p className="text-xs font-bold tracking-widest uppercase text-primary mb-4">Proof, Not Promises</p>
                <h2 className="font-serif text-3xl md:text-5xl">Recent Work</h2>
              </div>
              <Link
                to="/#strategy"
                className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase hover:text-primary transition-colors"
              >
                See all case studies <ArrowUpRight className="w-4 h-4" />
              </Link>
            </motion.div>
            <div className="grid md:grid-cols-2 gap-6">
              {cases.map((c, i) => (
                <motion.article
                  key={c.client}
                  {...fadeUp}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  className="rounded-3xl overflow-hidden border border-border/60 bg-card"
                >
                  <div className="h-56 overflow-hidden">
                    <img
                      src={c.image}
                      alt={`${c.client} website`}
                      loading="lazy"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="p-8">
                    <p className="text-xs font-bold tracking-widest uppercase text-primary mb-2">{c.tag}</p>
                    <h3 className="font-serif text-2xl mb-3">{c.client}</h3>
                    <p className="text-muted-foreground leading-relaxed">{c.body}</p>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="px-6 md:px-12 py-20 border-t border-border/40 scroll-mt-24">
          <div className="max-w-7xl mx-auto">
            <motion.h2 {...fadeUp} className="font-serif text-3xl md:text-5xl mb-14">
              How Working Together Works
            </motion.h2>
            <div className="grid md:grid-cols-3 gap-6">
              {steps.map((s, i) => (
                <motion.div
                  key={s.n}
                  {...fadeUp}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  className="relative rounded-3xl border border-border/60 p-8"
                >
                  <span className="font-serif text-5xl text-primary/80">{s.n}</span>
                  <h3 className="font-serif text-2xl mt-4 mb-3">{s.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{s.body}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="px-6 md:px-12 py-20 border-t border-border/40">
          <div className="max-w-3xl mx-auto">
            <motion.h2 {...fadeUp} className="font-serif text-3xl md:text-5xl text-center mb-12">
              Frequently Asked Questions
            </motion.h2>
            {faqGroups.map((g) => (
              <div key={g.label} className="mb-10">
                <p className="text-xs font-bold tracking-widest uppercase text-primary mb-2">{g.label}</p>
                <Accordion type="single" collapsible>
                  {g.items.map((item) => (
                    <AccordionItem key={item.q} value={item.q} className="border-border/60">
                      <AccordionTrigger className="text-left font-medium text-base md:text-lg hover:no-underline hover:text-primary">
                        {item.q}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground leading-relaxed text-base">
                        {item.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default FractionalCMO;
