import { motion } from "framer-motion";

const steps = [
  { n: "01", title: "Tell us your dream", desc: "Pick destinations, dates, vibe and travelers. Done in 30 seconds." },
  { n: "02", title: "We design the canvas", desc: "AI drafts a multi-city itinerary you can drag, edit and personalize." },
  { n: "03", title: "Travel with everything in one place", desc: "Budget, packing, weather and journal — all calmly synced." },
];

export function HowItWorks() {
  return (
    <section id="how" className="relative py-32 bg-night text-white overflow-hidden">
      <div className="absolute inset-0 -z-0 opacity-40">
        <div className="absolute top-1/4 -left-32 h-[28rem] w-[28rem] rounded-full bg-violet/40 blur-3xl animate-drift" />
        <div className="absolute bottom-0 -right-24 h-[26rem] w-[26rem] rounded-full bg-cyan/40 blur-3xl animate-drift [animation-delay:-8s]" />
      </div>
      <div className="container-tight relative">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs uppercase tracking-[0.2em] text-cyan">How it works</span>
          <h2 className="mt-3 font-display text-4xl md:text-5xl font-semibold tracking-tight">
            Three steps to a <span className="text-gradient">flawless trip</span>
          </h2>
        </div>
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="relative rounded-3xl glass-strong p-8"
            >
              <span className="font-display text-5xl text-gradient">{s.n}</span>
              <h3 className="mt-4 font-display text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-white/70 leading-relaxed">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
