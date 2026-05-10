import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, MapPin, Wallet, Plane, Hotel, Sparkles, ArrowRight,
  Zap, Clock, Star, Loader2, PlusCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { useUser } from "@clerk/clerk-react";
import { NewTripModal } from "@/components/NewTripModal";

// ── Destination catalogue with real metadata ─────────────────────
const DESTINATIONS = [
  {
    city: "Tokyo", country: "Japan", emoji: "🇯🇵",
    tags: ["Culture", "Food", "Tech"], season: "Spring",
    baseDaily: 4500, flightFrom: 35000, tier: "Premium",
    gradient: "from-cyan/20 via-blue/10 to-transparent",
    border: "border-cyan/20", accent: "text-cyan",
  },
  {
    city: "Bali", country: "Indonesia", emoji: "🇮🇩",
    tags: ["Beach", "Spiritual", "Budget-friendly"], season: "Dry Season",
    baseDaily: 1800, flightFrom: 18000, tier: "Budget",
    gradient: "from-emerald/20 via-teal/10 to-transparent",
    border: "border-emerald/20", accent: "text-emerald",
  },
  {
    city: "Paris", country: "France", emoji: "🇫🇷",
    tags: ["Romance", "Art", "Food"], season: "Summer",
    baseDaily: 4200, flightFrom: 50000, tier: "Luxury",
    gradient: "from-rose/20 via-pink/10 to-transparent",
    border: "border-rose/20", accent: "text-rose",
  },
  {
    city: "Bangkok", country: "Thailand", emoji: "🇹🇭",
    tags: ["Street Food", "Temples", "Nightlife"], season: "Cool Season",
    baseDaily: 1600, flightFrom: 12000, tier: "Budget",
    gradient: "from-amber/20 via-yellow/10 to-transparent",
    border: "border-amber/20", accent: "text-amber",
  },
  {
    city: "Dubai", country: "UAE", emoji: "🇦🇪",
    tags: ["Luxury", "Shopping", "Desert"], season: "Winter",
    baseDaily: 4000, flightFrom: 15000, tier: "Premium",
    gradient: "from-violet/20 via-purple/10 to-transparent",
    border: "border-violet/20", accent: "text-violet",
  },
  {
    city: "Kyoto", country: "Japan", emoji: "🇯🇵",
    tags: ["Temples", "History", "Zen"], season: "Autumn",
    baseDaily: 3800, flightFrom: 35000, tier: "Premium",
    gradient: "from-orange/20 via-red/10 to-transparent",
    border: "border-orange/20", accent: "text-orange-400",
  },
  {
    city: "Singapore", country: "Singapore", emoji: "🇸🇬",
    tags: ["Modern", "Food", "Gardens"], season: "Year-round",
    baseDaily: 3800, flightFrom: 14000, tier: "Premium",
    gradient: "from-sky/20 via-blue/10 to-transparent",
    border: "border-sky/20", accent: "text-sky",
  },
  {
    city: "Jaipur", country: "India", emoji: "🇮🇳",
    tags: ["Heritage", "Forts", "Rajasthani Food"], season: "Winter",
    baseDaily: 1200, flightFrom: 4000, tier: "Budget",
    gradient: "from-pink/20 via-rose/10 to-transparent",
    border: "border-pink-500/20", accent: "text-pink-400",
  },
];

const TIER_COLORS: Record<string, string> = {
  Budget: "text-emerald border-emerald/30 bg-emerald/10",
  Premium: "text-cyan border-cyan/30 bg-cyan/10",
  Luxury: "text-violet border-violet/30 bg-violet/10",
};

const DAYS_OPTIONS = [3, 5, 7, 10, 14];

export default function ExplorePage() {
  const navigate = useNavigate();
  const { user } = useUser();

  const [showNewTripModal, setShowNewTripModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [budget, setBudget] = useState("");
  const [days, setDays] = useState(5);
  const [activeTier, setActiveTier] = useState<string | null>(null);
  const [creatingFor, setCreatingFor] = useState<string | null>(null);

  // Custom route builder
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [customBudget, setCustomBudget] = useState("25000");
  const [predicting, setPredicting] = useState(false);
  const [prediction, setPrediction] = useState<any>(null);

  const handleStartTrip = async (dest: typeof DESTINATIONS[0]) => {
    setCreatingFor(dest.city);
    try {
      const estimatedCost = (dest.baseDaily * days) + dest.flightFrom;
      const newTrip = await api.post("/trips", {
        title: `${days} Days in ${dest.city}`,
        description: `AI-curated ${dest.tier} package — ${dest.tags.join(", ")}`,
        userId: user?.id,
      });
      // Add the destination as the first stop
      await api.post(`/trips/${newTrip.id}/stops`, { city: dest.city });
      toast.success(`Trip to ${dest.city} created! Opening builder...`);
      navigate(`/builder?id=${newTrip.id}`);
    } catch {
      toast.error("Failed to create trip");
    } finally {
      setCreatingFor(null);
    }
  };

  const handleCustomPredict = async () => {
    if (!from || !to) { toast.error("Enter both cities"); return; }
    setPredicting(true);
    setPrediction(null);
    try {
      const [flight, hotel, food] = await Promise.all([
        api.post("/predict/flight", { fromCity: from, toCity: to, travelClass: "economy", season: "shoulder" }),
        api.post("/predict/hotel", { city: to, nights: days, travelerType: "mid-range", season: "shoulder" }),
        api.post("/predict/food", { city: to, days, mealsPerDay: 3, travelerType: "mid-range" }),
      ]);
      setPrediction({ flight, hotel, food, total: flight.predictedCost + hotel.totalCost + food.totalCost });
    } catch {
      toast.error("Prediction failed");
    } finally {
      setPredicting(false);
    }
  };

  const handleCreateCustomTrip = async () => {
    if (!to) return;
    setCreatingFor("custom");
    try {
      const newTrip = await api.post("/trips", {
        title: `${days} Days: ${from} → ${to}`,
        description: `Custom route — AI estimated ₹${prediction?.total?.toLocaleString() || customBudget}`,
        userId: user?.id,
      });
      if (from) await api.post(`/trips/${newTrip.id}/stops`, { city: from });
      await api.post(`/trips/${newTrip.id}/stops`, { city: to });
      toast.success("Custom trip created!");
      navigate(`/builder?id=${newTrip.id}`);
    } catch {
      toast.error("Failed to create trip");
    } finally {
      setCreatingFor(null);
    }
  };

  // Filter destinations
  const filtered = DESTINATIONS.filter(d => {
    const matchSearch = !searchQuery || d.city.toLowerCase().includes(searchQuery.toLowerCase()) || d.country.toLowerCase().includes(searchQuery.toLowerCase()) || d.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchTier = !activeTier || d.tier === activeTier;
    const estimatedTotal = (d.baseDaily * days) + d.flightFrom;
    const matchBudget = !budget || estimatedTotal <= parseInt(budget);
    return matchSearch && matchTier && matchBudget;
  });

  return (
    <div className="min-h-screen text-white">
      <div className="max-w-7xl mx-auto px-8 py-10">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet to-cyan flex items-center justify-center">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Discover & Plan</h1>
                <p className="text-muted-foreground text-sm mt-0.5">Browse destinations or build a custom route with AI predictions.</p>
              </div>
            </div>
            <Button onClick={() => setShowNewTripModal(true)}
              className="rounded-2xl bg-gradient-to-r from-cyan/20 to-violet/20 border border-cyan/30 text-white hover:from-cyan/30 hover:to-violet/30 font-bold gap-2 h-11 transition-all">
              <PlusCircle className="h-4 w-4 text-cyan" /> New Trip
            </Button>
          </div>
        </motion.div>

        {/* ── CUSTOM ROUTE BUILDER ─────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="rounded-[2.5rem] bg-gradient-to-br from-white/[0.05] to-transparent border border-white/[0.08] p-8 mb-10">
          <div className="flex items-center gap-2 mb-6">
            <Sparkles className="h-5 w-5 text-violet" />
            <h2 className="text-lg font-bold">Custom Route Builder</h2>
            <span className="ml-auto text-[10px] font-bold uppercase tracking-widest text-violet/70 border border-violet/20 bg-violet/10 px-2.5 py-1 rounded-lg">AI Powered</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {/* From */}
            <div className="relative">
              <label className="text-[9px] uppercase font-bold text-white/40 tracking-widest block mb-1.5 ml-1">From</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input value={from} onChange={e => setFrom(e.target.value)} placeholder="Mumbai, Delhi..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-violet/50 placeholder:text-white/20" />
              </div>
            </div>

            {/* To */}
            <div className="relative">
              <label className="text-[9px] uppercase font-bold text-white/40 tracking-widest block mb-1.5 ml-1">To</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input value={to} onChange={e => setTo(e.target.value)} placeholder="Tokyo, Paris..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-cyan/50 placeholder:text-white/20" />
              </div>
            </div>

            {/* Days */}
            <div>
              <label className="text-[9px] uppercase font-bold text-white/40 tracking-widest block mb-1.5 ml-1">Duration</label>
              <div className="flex gap-1.5 flex-wrap">
                {DAYS_OPTIONS.map(d => (
                  <button key={d} onClick={() => setDays(d)}
                    className={`px-3 py-3 rounded-xl text-sm font-bold transition-all flex-1 min-w-[36px] ${days === d ? "bg-cyan text-white" : "bg-white/5 text-white/50 hover:bg-white/10"}`}>
                    {d}d
                  </button>
                ))}
              </div>
            </div>

            {/* Predict button */}
            <div>
              <label className="text-[9px] uppercase font-bold text-white/40 tracking-widest block mb-1.5 ml-1">Action</label>
              <Button onClick={handleCustomPredict} disabled={predicting || !from || !to}
                className="w-full h-12 rounded-2xl bg-gradient-to-r from-violet to-cyan font-bold gap-2 disabled:opacity-40">
                {predicting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {predicting ? "Predicting..." : "Predict Budget"}
              </Button>
            </div>
          </div>

          {/* Prediction result */}
          <AnimatePresence>
            {prediction && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="rounded-2xl border border-violet/20 bg-violet/5 p-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-5">
                  <div>
                    <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest mb-1">✈ Flight</p>
                    <p className="text-2xl font-bold text-cyan">₹{prediction.flight.predictedCost.toLocaleString()}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{(prediction.flight.confidence * 100).toFixed(0)}% confidence</p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest mb-1">🏨 Hotel ({days}n)</p>
                    <p className="text-2xl font-bold text-violet">₹{prediction.hotel.totalCost.toLocaleString()}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">₹{prediction.hotel.costPerNight.toLocaleString()}/night</p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest mb-1">🍜 Food ({days}d)</p>
                    <p className="text-2xl font-bold text-amber">₹{prediction.food.totalCost.toLocaleString()}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">₹{prediction.food.costPerMeal.toLocaleString()}/meal</p>
                  </div>
                  <div className="border-l border-white/5 pl-6">
                    <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest mb-1">Total Est.</p>
                    <p className="text-3xl font-bold text-white">₹{prediction.total.toLocaleString()}</p>
                    <p className="text-[10px] text-violet/70 mt-0.5 italic">{prediction.flight.insight}</p>
                  </div>
                </div>
                <Button onClick={handleCreateCustomTrip} disabled={creatingFor === "custom"}
                  className="rounded-2xl bg-white/10 border border-white/10 hover:bg-violet hover:border-violet font-bold gap-2 transition-all">
                  {creatingFor === "custom" ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
                  Start Planning This Trip
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ── DESTINATION DISCOVERY ────────────────────────── */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <h2 className="text-xl font-bold">Curated Destinations</h2>

          {/* Filters */}
          <div className="flex items-center gap-3 flex-wrap">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search destinations..."
                className="bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-cyan/50 w-48 placeholder:text-white/20" />
            </div>

            {/* Budget filter */}
            <div className="relative">
              <Wallet className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input type="number" value={budget} onChange={e => setBudget(e.target.value)} placeholder="Max budget ₹"
                className="bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-emerald/50 w-36 placeholder:text-white/20" />
            </div>

            {/* Tier filter */}
            {["Budget", "Premium", "Luxury"].map(tier => (
              <button key={tier} onClick={() => setActiveTier(activeTier === tier ? null : tier)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${activeTier === tier ? TIER_COLORS[tier] : "border-white/10 text-white/40 hover:bg-white/5"}`}>
                {tier}
              </button>
            ))}

            {/* Duration */}
            <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
              <Clock className="h-3.5 w-3.5 text-muted-foreground" />
              <select title="Trip duration" value={days} onChange={e => setDays(Number(e.target.value))}
                className="bg-transparent text-sm text-white focus:outline-none">
                {DAYS_OPTIONS.map(d => <option key={d} value={d}>{d} days</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Destination Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          <AnimatePresence mode="popLayout">
            {filtered.map((dest, i) => {
              const estimatedTotal = (dest.baseDaily * days) + dest.flightFrom;
              const overBudget = budget && estimatedTotal > parseInt(budget);
              const isCreating = creatingFor === dest.city;

              return (
                <motion.div
                  key={dest.city}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: overBudget ? 0.45 : 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: i * 0.04 }}
                  className={`group rounded-[2rem] border bg-gradient-to-br ${dest.gradient} ${dest.border} p-6 flex flex-col gap-4 hover:scale-[1.02] transition-transform`}
                >
                  {/* City Header */}
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-3xl mb-2">{dest.emoji}</div>
                      <h3 className="text-xl font-bold">{dest.city}</h3>
                      <p className="text-xs text-muted-foreground">{dest.country}</p>
                    </div>
                    <span className={`text-[9px] font-bold uppercase px-2 py-1 rounded-lg border ${TIER_COLORS[dest.tier]}`}>
                      {dest.tier}
                    </span>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {dest.tags.map(tag => (
                      <span key={tag} className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/60">
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* AI Cost Breakdown */}
                  <div className="space-y-2">
                    <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">AI Estimate · {days}d</p>
                    <div className="flex justify-between text-xs">
                      <span className="text-white/50 flex items-center gap-1.5"><Plane className="h-3 w-3" /> Flight</span>
                      <span className="font-bold">₹{dest.flightFrom.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-white/50 flex items-center gap-1.5"><Hotel className="h-3 w-3" /> Stay ({days}n)</span>
                      <span className="font-bold">₹{(dest.baseDaily * 0.6 * days).toLocaleString()}</span>
                    </div>
                    <div className="h-px bg-white/5" />
                    <div className="flex justify-between">
                      <span className="text-xs text-white/50">Total Est.</span>
                      <span className={`text-lg font-bold ${dest.accent}`}>₹{estimatedTotal.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Season badge */}
                  <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    <Star className="h-3 w-3" /> Best in {dest.season}
                  </div>

                  {/* CTA */}
                  <Button
                    onClick={() => handleStartTrip(dest)}
                    disabled={isCreating || !!overBudget}
                    className={`w-full rounded-2xl h-11 text-sm font-bold gap-2 transition-all border ${
                      overBudget
                        ? "bg-white/5 border-white/10 text-white/30 cursor-not-allowed"
                        : "bg-white/5 border-white/10 hover:bg-white hover:text-black hover:border-white group-hover:shadow-glow"
                    }`}
                  >
                    {isCreating
                      ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating...</>
                      : overBudget
                      ? "Over Budget"
                      : <><PlusCircle className="h-4 w-4" /> Start Planning</>
                    }
                  </Button>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {filtered.length === 0 && (
            <div className="col-span-full text-center py-20 text-muted-foreground">
              <MapPin className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p className="text-lg font-medium">No destinations match your filters</p>
              <p className="text-sm mt-1">Try adjusting your budget or tier selection</p>
            </div>
          )}
        </div>
      </div>

      {/* New Trip Modal */}
      <AnimatePresence>
        {showNewTripModal && (
          <NewTripModal onClose={() => setShowNewTripModal(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
