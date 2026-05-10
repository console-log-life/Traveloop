import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Compass, LogOut, Plus, MapPin, Sparkles, CalendarRange, Wallet, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/AuthProvider";
import { useTheme } from "@/components/ThemeProvider";
import { Moon, Sun } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type Profile = { display_name: string | null; avatar_url: string | null; home_city: string | null };

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const { theme, toggle } = useTheme();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    document.title = "Dashboard · Traveloop";
  }, []);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("display_name, avatar_url, home_city")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) toast.error(error.message);
        else setProfile(data);
      });
  }, [user]);

  const name = profile?.display_name || user?.email?.split("@")[0] || "Explorer";

  return (
    <main className="relative min-h-screen">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -left-32 h-[30rem] w-[30rem] rounded-full bg-violet/15 blur-3xl animate-drift" />
        <div className="absolute top-1/3 -right-32 h-[28rem] w-[28rem] rounded-full bg-cyan/15 blur-3xl animate-drift [animation-delay:-6s]" />
      </div>

      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <div className="container-tight flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-aurora shadow-glow">
              <Compass className="h-4 w-4 text-white" />
            </span>
            <span className="font-display text-lg font-semibold">Traveloop</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="rounded-full" onClick={toggle} aria-label="Toggle theme">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="sm" onClick={signOut}>
              <LogOut className="h-4 w-4" /> Sign out
            </Button>
          </div>
        </div>
      </header>

      <section className="container-tight py-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-cyan">Your dashboard</span>
            <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight md:text-5xl">
              Hello, <span className="text-gradient">{name}</span>
            </h1>
            <p className="mt-2 text-muted-foreground">Where are we going next?</p>
          </div>
          <Button variant="hero" size="lg" disabled>
            <Plus className="h-4 w-4" /> New trip
          </Button>
        </motion.div>

        {/* Stats */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Plane, label: "Trips planned", value: "0" },
            { icon: MapPin, label: "Cities saved", value: "0" },
            { icon: CalendarRange, label: "Days planned", value: "0" },
            { icon: Wallet, label: "Total budget", value: "$0" },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 * i }}
              className="rounded-3xl bg-card-grad border border-border/60 p-5 shadow-soft"
            >
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-aurora bg-[length:200%_200%] animate-gradient-pan shadow-glow">
                  <s.icon className="h-4 w-4 text-white" />
                </span>
                <div>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className="font-display text-2xl font-semibold">{s.value}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Empty state */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-10 relative overflow-hidden rounded-[2rem] border border-border/60 bg-card-grad p-10 text-center shadow-soft"
        >
          <div className="absolute inset-0 -z-0 opacity-40">
            <div className="absolute -top-24 left-1/4 h-[20rem] w-[20rem] rounded-full bg-violet/30 blur-3xl animate-drift" />
            <div className="absolute -bottom-24 right-1/4 h-[20rem] w-[20rem] rounded-full bg-cyan/30 blur-3xl animate-drift [animation-delay:-7s]" />
          </div>
          <div className="relative z-10 mx-auto max-w-2xl">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mb-8 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-medium text-violet shadow-glow"
            >
              <Sparkles className="h-3.5 w-3.5" /> Phase 2: AI Orchestrator
            </motion.div>
            
            <h2 className="font-display text-4xl font-semibold tracking-tight md:text-5xl">
              Your first trip canvas is <span className="text-gradient">preparing for takeoff</span>
            </h2>
            
            <p className="mx-auto mt-6 text-lg text-muted-foreground/90">
              We're currently building the multi-city itinerary engine, real-time budget forecasting, 
              and AI-driven packing suggestions.
            </p>
            
            <div className="mt-12 grid gap-6 sm:grid-cols-2">
              {[
                { title: "Itinerary Engine", desc: "Drag & drop multi-city planning with smart routing.", icon: Compass },
                { title: "Smart Packing", desc: "Context-aware gear lists based on weather & terrain.", icon: Sparkles },
              ].map((feature, idx) => (
                <div key={idx} className="glass-strong rounded-3xl p-6 text-left shadow-float">
                  <feature.icon className="h-6 w-6 text-cyan mb-3" />
                  <h3 className="font-display text-lg font-medium">{feature.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>
    </main>
  );
}
