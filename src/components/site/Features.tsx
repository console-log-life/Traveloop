import { motion } from "framer-motion";
import { Map, Sparkles, Wallet, BackpackIcon, BookHeart, Share2, CalendarRange, Cloud } from "lucide-react";

const items = [
  { icon: Map, title: "Multi-city builder", desc: "Drag, drop and route across cities with a beautiful timeline." },
  { icon: Sparkles, title: "AI suggestions", desc: "Personalized day plans based on your taste, time and pace." },
  { icon: Wallet, title: "Budget intelligence", desc: "Predict costs, track spend, and never blow the budget again." },
  { icon: BackpackIcon, title: "Smart packing", desc: "Auto-built checklists by climate, activity and trip length." },
  { icon: CalendarRange, title: "Calendar planning", desc: "Switch between timeline, list and calendar in one click." },
  { icon: Cloud, title: "Live weather", desc: "Plan around the forecast with hourly weather widgets." },
  { icon: BookHeart, title: "Travel journal", desc: "Capture moments with photos, notes and rich memories." },
  { icon: Share2, title: "Shareable trips", desc: "Send a beautiful public link to friends and companions." },
];

export function Features() {
  return (
    <section id="features" className="relative py-32">
      <div className="container-tight">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs uppercase tracking-[0.2em] text-cyan">Everything you need</span>
          <h2 className="mt-3 font-display text-4xl md:text-5xl font-semibold tracking-tight">
            One canvas for the <span className="text-gradient">entire journey</span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            From first inspiration to the last sunset, Traveloop is the calm, beautiful place where your trip lives.
          </p>
        </div>

        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it, i) => (
            <motion.div
              key={it.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="group relative rounded-3xl bg-card-grad border border-border/60 p-6 shadow-soft hover:shadow-float hover:-translate-y-1 transition-all duration-500 ease-luxury"
            >
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-aurora bg-[length:200%_200%] animate-gradient-pan shadow-glow">
                <it.icon className="h-5 w-5 text-white" />
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold">{it.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{it.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
