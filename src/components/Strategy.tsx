import { useState } from "react";
import { ArrowUpRight, X, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { BeforeAfterSlider } from "./BeforeAfterSlider";

type CaseStudy = {
  label: string;
  bg: string;
  title: string;
  client: string;
  challenge: string;
  solution: string;
  result: string;
  before: string;
  after: string;
  capture?: string;
  captureBefore?: string;
  url?: string;
};

const bubbles: CaseStudy[] = [
  {
    label: "Portfolio 1",
    bg: "bg-primary text-primary-foreground",
    title: "BRAND STRATEGY<br />&<br />MESSAGING",
    client: "Somatic Therapy SF · Psychotherapy Practice",
    challenge:
      "Seth Ambrose's therapy practice had outgrown a name-only Wix site. With a second therapist joining, it needed its own brand and a clear, welcoming way to explain touch-centered therapy, a kind of therapy most people have never heard of.",
    solution:
      "Built the Somatic Therapy SF brand and website: a calm, illustrated visual identity, plain-language copy that explains the work, a three-step path from first conversation to first session, therapist profiles, and a journal and FAQ that answer the questions people search for.",
    result:
      "A practice brand that can grow beyond one therapist, with a site that answers newcomers' questions before they ever reach out.",
    before: "Name-only Wix site, a hard-to-explain specialty",
    after: "Practice brand, illustrated identity, plain-language copy, clear path to a first conversation",
    capture: "/somatic-after.jpg",
    captureBefore: "/somatic-before.jpg",
    url: "https://somatictherapysf.com/",
  },
  {
    label: "Portfolio 2",
    bg: "bg-secondary text-secondary-foreground",
    title: "WEBSITE<br />&<br />DIGITAL PRESENCE",
    client: "The Hair Symposium · Hair Education Event",
    challenge:
      "A hair education conference in Spokane needed more marketing visibility, a better-organized event, and more ticket sales.",
    solution:
      "Rebuilt the website around the attendee's journey: the educator lineup, what happens on each floor, hotel deals, sponsors, and FAQs, with search-friendly copy for hair education events in the Pacific Northwest and a clear path to tickets on every page.",
    result:
      "17,392 site sessions over the past year, with the homepage driving 73% of them, and $25,105 in online sales in 2026.",
    before: "Low visibility, scattered event info, slow ticket sales",
    after: "Searchable event site with lineup, hotel deals, sponsors, and a clear path to tickets",
    capture: "/hairsymposium-capture.jpg",
    url: "https://www.thehairsymposium.com/",
  },
  {
    label: "Portfolio 3",
    bg: "bg-accent text-accent-foreground",
    title: "Content &<br />Social Media",
    client: "Owner-Operator Brand",
    challenge:
      "Posting inconsistently, no content strategy, and spending hours creating one-off posts that never turned into real engagement or sales.",
    solution:
      "Built a content system that turns one idea into multiple pieces — carousels, email campaigns, and launch content — with a simple workflow the owner could maintain.",
    result:
      "3x engagement in 90 days, a content calendar that runs itself, and email campaigns that actually drive bookings.",
    before: "Random posts, no strategy, hours wasted",
    after: "Repurposable content system with real engagement",
  },
  {
    label: "Portfolio 4",
    bg: "bg-card text-card-foreground border border-border/40",
    title: "AI, Systems &<br />Automation",
    client: "Growing Small Business",
    challenge:
      "The owner was manually handling follow-ups, content scheduling, and client intake — everything lived in their head and a dozen open tabs.",
    solution:
      "Built AI workflows, custom prompts, and marketing automations that handle repetitive tasks, plus an operational workflow that keeps everything organized.",
    result:
      "10+ hours saved per week, zero missed follow-ups, and tools that let the owner focus on the work that actually grows the business.",
    before: "Manual everything, scattered workflows, missed follow-ups",
    after: "Automated systems, saved hours, nothing slipping through",
  },
];

export function Strategy() {
  const [active, setActive] = useState<CaseStudy | null>(null);

  return (
    <section id="strategy" className="py-24 px-8 max-w-7xl mx-auto scroll-mt-24">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8 }}
        className="max-w-3xl mb-24"
      >
        <h2 className="text-5xl md:text-6xl font-serif mb-8">Portfolio</h2>
        <p className="text-lg text-muted-foreground leading-relaxed">
          A selection of recent projects spanning brand strategy, creative
          direction, websites, and marketing systems built for owner-operators.
          Tap any card to see the full case study.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {bubbles.map((b, i) => (
          <motion.button
            key={i}
            type="button"
            onClick={() => setActive(b)}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: i * 0.1 }}
            className={`${b.bg} rounded-[2rem] md:rounded-full aspect-square flex items-center justify-center group cursor-pointer p-12 md:p-0 relative text-left`}
          >
            <div className="flex flex-col items-center text-center gap-4">
              <span className="text-xs font-bold tracking-widest uppercase opacity-70">
                {b.label}
              </span>
              <h2
                className="text-3xl md:text-5xl font-serif uppercase leading-tight"
                dangerouslySetInnerHTML={{ __html: b.title }}
              />
              <span className="text-[10px] font-semibold tracking-widest uppercase opacity-60 mt-1">
                View Case Study
              </span>
              <ArrowUpRight className="w-12 h-12 md:w-16 md:h-16 group-hover:scale-110 transition-transform mt-2" />
            </div>
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
            onClick={() => setActive(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card text-card-foreground border border-border rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto relative"
            >
              <button
                type="button"
                onClick={() => setActive(null)}
                className="absolute top-5 right-5 text-muted-foreground hover:text-foreground transition-colors z-10"
                aria-label="Close"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="p-8 md:p-10">
                <span className="text-xs font-bold tracking-widest uppercase text-primary">
                  {active.label} · {active.client}
                </span>
                <h3
                  className="text-3xl md:text-4xl font-serif mt-3 mb-8"
                  dangerouslySetInnerHTML={{ __html: active.title }}
                />

                {active.capture && (
                  <div className="mb-8">
                    <div className="rounded-2xl border border-border/60 overflow-hidden bg-background">
                      <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-border/60 bg-muted/40">
                        <span className="w-2.5 h-2.5 rounded-full bg-muted-foreground/40" />
                        <span className="w-2.5 h-2.5 rounded-full bg-muted-foreground/40" />
                        <span className="w-2.5 h-2.5 rounded-full bg-muted-foreground/40" />
                        <span className="ml-3 text-[11px] text-muted-foreground truncate">
                          {active.url?.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                        </span>
                      </div>
                      {active.captureBefore ? (
                        <BeforeAfterSlider
                          className="h-[260px] sm:h-[380px] rounded-none cursor-ew-resize"
                          beforeImage={active.captureBefore}
                          afterImage={active.capture}
                          beforeAlt={`${active.client} website before`}
                          afterAlt={`${active.client} website after`}
                        />
                      ) : (
                        <div className="max-h-[380px] overflow-y-auto">
                          <img
                            src={active.capture}
                            alt={`${active.client} website`}
                            loading="lazy"
                            className="w-full h-auto block"
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-2 text-[11px] text-muted-foreground">
                      <span>
                        {active.captureBefore
                          ? "Drag to compare before and after"
                          : "Scroll to see the full page"}
                      </span>
                      {active.url && (
                        <a
                          href={active.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-primary hover:underline"
                        >
                          Visit live site <ArrowUpRight className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {/* Before / After */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                  <div className="rounded-2xl border border-border/60 p-5 bg-muted/40">
                    <span className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground mb-2 block">
                      Before
                    </span>
                    <p className="text-sm leading-relaxed">{active.before}</p>
                  </div>
                  <div className="rounded-2xl border border-primary/30 p-5 bg-primary/5">
                    <span className="text-[10px] font-bold tracking-widest uppercase text-primary mb-2 block">
                      After
                    </span>
                    <p className="text-sm leading-relaxed">{active.after}</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs font-bold tracking-widest uppercase text-muted-foreground mb-2">
                      The Challenge
                    </h4>
                    <p className="text-base leading-relaxed">
                      {active.challenge}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold tracking-widest uppercase text-muted-foreground mb-2">
                      The Approach
                    </h4>
                    <p className="text-base leading-relaxed">
                      {active.solution}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-primary/10 border border-primary/20 p-5">
                    <h4 className="text-xs font-bold tracking-widest uppercase text-primary mb-2 flex items-center gap-2">
                      <ArrowRight className="w-4 h-4" /> The Result
                    </h4>
                    <p className="text-base leading-relaxed">{active.result}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
