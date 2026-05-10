import { motion } from "framer-motion";
import { ArrowRight, Sparkles, MapPin, CalendarDays, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import hero from "@/assets/hero-traveloop.jpg";

export function Hero() {
  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden pt-32 pb-24">
      {/* Background image */}
      <div className="absolute inset-0 -z-20">
        <img
          src={hero}
          alt="Cinematic dusk view of cliffside village over turquoise ocean"
          width={1920}
          height={1080}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/55 to-background" />
      </div>

      {/* Aurora blobs */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 -left-24 h-[28rem] w-[28rem] rounded-full bg-violet/40 blur-3xl animate-drift" />
        <div className="absolute top-1/3 -right-24 h-[26rem] w-[26rem] rounded-full bg-cyan/40 blur-3xl animate-drift [animation-delay:-6s]" />
        <div className="absolute bottom-0 left-1/3 h-[22rem] w-[22rem] rounded-full bg-sunset/30 blur-3xl animate-drift [animation-delay:-12s]" />
      </div>

      <div className="container-tight relative">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-medium text-foreground/80">
            <Sparkles className="h-3.5 w-3.5 text-violet" />
            AI-crafted itineraries · launching globally
          </span>

          <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">
            Travel planning,
            <br />
            <span className="text-gradient">reimagined for you.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base text-muted-foreground md:text-lg">
            Build cinematic, multi-city itineraries with AI suggestions, real budgets,
            packing intelligence and a journal that travels with you.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild variant="hero" size="xl">
              <Link to="/auth?mode=signup">
                Start planning free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="glass" size="xl">
              <a href="#features">Explore features</a>
            </Button>
          </div>
        </motion.div>

        {/* Floating preview card */}
        <motion.div
          initial={{ opacity: 0, y: 60, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto mt-20 max-w-4xl"
        >
          <div className="absolute -inset-6 -z-10 bg-aurora opacity-25 blur-3xl rounded-[3rem]" />
          <div className="glass-strong rounded-3xl p-5 md:p-6 shadow-float">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-display text-xl">Tokyo · Kyoto · Osaka</p>
                <p className="text-sm text-muted-foreground">10 days · 2 travelers · April</p>
              </div>
              <span className="rounded-full bg-cyan/15 px-3 py-1 text-xs font-medium text-cyan">Itinerary ready</span>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {[
                { icon: MapPin, label: "Day 3 · Kyoto", value: "Fushimi Inari at sunrise" },
                { icon: CalendarDays, label: "Today", value: "Sushi at Tsukiji · 7:30 PM" },
                { icon: Wallet, label: "Budget", value: "$2,180 / $3,000 used" },
              ].map((c) => (
                <div key={c.label} className="rounded-2xl bg-background/60 p-4 border border-border/60 animate-float-y" style={{ animationDelay: `${Math.random()}s` }}>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <c.icon className="h-3.5 w-3.5" />
                    {c.label}
                  </div>
                  <p className="mt-2 text-sm font-medium">{c.value}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
