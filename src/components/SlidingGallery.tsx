import { motion } from "framer-motion";

const topRow = [
  "https://vibe.filesafe.space/1781757993930865636/attachments/686b8b36-515e-413e-bc9a-31320d5b47e9.png",
  "/somatic-hero.jpg",
  "/somatic-brand.jpg",
  "/heyqt-brand-identity.jpg",
];

const bottomRow = [
  "/somatic-brand.jpg",
  "/heyqt-brand-identity.jpg",
  "https://vibe.filesafe.space/1781757993930865636/attachments/686b8b36-515e-413e-bc9a-31320d5b47e9.png",
  "/somatic-hero.jpg",
];

const alts: Record<string, string> = {
  "/somatic-hero.jpg": "Somatic Therapy SF hero illustration, website by Benji Pow",
  "/somatic-brand.jpg": "Somatic Therapy SF brand graphic by Benji Pow",
  "/heyqt-brand-identity.jpg": "heyQT brand identity board by Benji Pow",
};

function altFor(src: string, i: number) {
  return alts[src] ?? `Work showcase ${i + 1}`;
}

function Row({
  images,
  reverse,
  duration,
}: {
  images: string[];
  reverse?: boolean;
  duration: number;
}) {
  const items = [...images, ...images];
  return (
    <div
      className="flex gap-6 w-max animate-slide"
      style={{
        animationDuration: `${duration}s`,
        animationDirection: reverse ? "reverse" : "normal",
      }}
    >
      {items.map((src, i) => (
        <div
          key={i}
          className="relative shrink-0 w-[80vw] sm:w-[60vw] md:w-[40vw] lg:w-[32vw] aspect-[4/3] rounded-2xl overflow-hidden border border-border/40 group"
        >
          {src.endsWith(".mp4") ? (
            <video
              src={src}
              poster={src.replace(".mp4", "-poster.jpg")}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="Brand film"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <img
              src={src}
              alt={altFor(src, i)}
              loading="lazy"
              className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
            />
          )}
        </div>
      ))}
    </div>
  );
}

export function SlidingGallery() {
  return (
    <section className="py-24 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8 }}
        className="max-w-7xl mx-auto px-8 mb-16 text-center"
      >
        <span className="text-xs font-bold tracking-widest uppercase text-primary">
          Selected Work
        </span>
        <h2 className="text-4xl md:text-6xl font-serif mt-4">
          A Look at What's Possible
        </h2>
      </motion.div>

      <div className="space-y-6">
        <Row images={topRow} duration={40} />
        <Row images={bottomRow} reverse duration={50} />
      </div>
    </section>
  );
}
