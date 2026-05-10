import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plane, Hotel, Sparkles, Check, Loader2, X, Star, Clock, Users } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

// ── Shared types ────────────────────────────────────────────────
interface FlightListing { id: string; airline: string; flightNo: string; fromCity: string; toCity: string; departDate: string; departTime: string; arrivalTime: string; duration: string; price: number; class: string; seatsLeft: number; providerName: string; }
interface HotelListing { id: string; hotelName: string; city: string; stars: number; pricePerNight: number; amenities: string; roomsLeft: number; providerName: string; }

const CLASS_BADGE: Record<string, string> = {
  economy: "text-cyan border-cyan/30 bg-cyan/5",
  business: "text-violet border-violet/30 bg-violet/5",
  first: "text-amber border-amber/30 bg-amber/5",
};

// ── Flight Picker ───────────────────────────────────────────────
interface FlightPickerProps {
  fromCity: string;
  toCity: string;
  userBudget?: number;
  onSelect: (flight: { name: string; cost: number; duration: string }) => void;
  onClose: () => void;
}

export function FlightPicker({ fromCity, toCity, userBudget, onSelect, onClose }: FlightPickerProps) {
  const [flights, setFlights] = useState<FlightListing[]>([]);
  const [aiFlights, setAiFlights] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"provider" | "ai">("provider");

  useEffect(() => {
    fetchFlights();
    fetchAiSuggestions();
  }, [fromCity, toCity]);

  const fetchFlights = async () => {
    try {
      const data = await api.get(`/flights?from=${encodeURIComponent(fromCity)}&to=${encodeURIComponent(toCity)}`);
      setFlights(data);
    } catch { /* no listings for this route */ }
    finally { setLoading(false); }
  };

  const fetchAiSuggestions = async () => {
    try {
      const budget = userBudget || 50000;
      const travelClass = budget > 30000 ? "business" : "economy";
      const data = await api.post("/predict/flight", { fromCity, toCity, travelClass, season: "shoulder" });
      // Generate 3 AI options at different price points
      setAiFlights([
        { airline: "AI Smart Pick", flightNo: "AI-OPT", price: data.predictedCost, class: travelClass, duration: "~5h", insight: data.insight, confidence: data.confidence, tag: "Best Value" },
        { airline: "Budget Option", flightNo: "BDG-X", price: Math.round(data.predictedCost * 0.72), class: "economy", duration: "~7h (1 stop)", insight: "Lowest price — 1 layover", confidence: 0.78, tag: "Cheapest" },
        { airline: "Premium Comfort", flightNo: "PMX-1", price: Math.round(data.predictedCost * 1.85), class: "business", duration: "~5h direct", insight: "Business class — full recline + meals", confidence: 0.92, tag: "Premium" },
      ]);
    } catch { }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-end md:items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}
        className="w-full max-w-2xl bg-[#0D1018] border border-white/10 rounded-[2.5rem] overflow-hidden max-h-[85vh] flex flex-col">

        {/* Header */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2"><Plane className="h-5 w-5 text-cyan" /> Select Flight</h2>
            <p className="text-sm text-muted-foreground mt-0.5">{fromCity} → {toCity} {userBudget ? `· Budget: ₹${userBudget.toLocaleString()}` : ""}</p>
          </div>
          <button onClick={onClose} title="Close" className="p-2 rounded-xl hover:bg-white/10 transition-all"><X className="h-5 w-5 text-muted-foreground" /></button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 p-4 border-b border-white/5">
          <button onClick={() => setTab("provider")} className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${tab === "provider" ? "bg-cyan text-white" : "bg-white/5 text-muted-foreground hover:bg-white/10"}`}>
            Provider Listings ({flights.length})
          </button>
          <button onClick={() => setTab("ai")} className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${tab === "ai" ? "bg-violet text-white" : "bg-white/5 text-muted-foreground hover:bg-white/10"}`}>
            <Sparkles className="h-4 w-4" /> AI Suggestions
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 p-4 space-y-3">
          {tab === "provider" && (
            loading ? (
              <div className="flex items-center justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-cyan" /></div>
            ) : flights.length === 0 ? (
              <div className="text-center py-16">
                <Plane className="h-10 w-10 mx-auto mb-3 text-white/10" />
                <p className="text-muted-foreground text-sm">No provider listings for {fromCity} → {toCity}</p>
                <p className="text-xs text-white/30 mt-1">Switch to AI Suggestions for predicted options</p>
              </div>
            ) : (
              flights.map(fl => {
                const overBudget = userBudget && fl.price > userBudget;
                return (
                  <div key={fl.id} className={`p-5 rounded-2xl border transition-all cursor-pointer group ${overBudget ? "border-red-500/20 bg-red-500/5 opacity-70" : "border-white/5 bg-white/[0.02] hover:border-cyan/30 hover:bg-cyan/5"}`}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-white">{fl.airline}</span>
                          <span className="text-xs text-muted-foreground">{fl.flightNo}</span>
                          <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border ${CLASS_BADGE[fl.class]}`}>{fl.class}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{fl.departTime} → {fl.arrivalTime} · {fl.duration}</p>
                        <p className="text-[10px] text-white/30 mt-0.5">by {fl.providerName} · {fl.seatsLeft} seats left</p>
                      </div>
                      <div className="text-right">
                        <p className={`text-2xl font-bold ${overBudget ? "text-red-400" : "text-cyan"}`}>₹{fl.price.toLocaleString()}</p>
                        {overBudget && <p className="text-[10px] text-red-400">Over budget</p>}
                      </div>
                    </div>
                    <Button
                      onClick={() => { onSelect({ name: `${fl.airline} ${fl.flightNo}`, cost: fl.price, duration: fl.duration }); onClose(); toast.success("Flight added!"); }}
                      className="w-full rounded-xl bg-white/5 border border-white/10 hover:bg-cyan hover:border-cyan font-bold text-sm gap-2 transition-all"
                    >
                      <Check className="h-4 w-4" /> Select This Flight
                    </Button>
                  </div>
                );
              })
            )
          )}

          {tab === "ai" && (
            <div className="space-y-3">
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest px-2">AI-predicted options based on 10,000 historical records</p>
              {aiFlights.map((fl, i) => (
                <div key={i} className="p-5 rounded-2xl border border-violet/10 bg-violet/5 hover:border-violet/30 transition-all cursor-pointer">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Sparkles className="h-4 w-4 text-violet" />
                        <span className="font-bold">{fl.airline}</span>
                        <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border ${fl.tag === "Cheapest" ? "border-emerald/30 bg-emerald/10 text-emerald" : fl.tag === "Premium" ? "border-amber/30 bg-amber/10 text-amber" : "border-violet/30 bg-violet/10 text-violet"}`}>
                          {fl.tag}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{fl.duration} · {fl.class}</p>
                      <p className="text-xs text-white/40 mt-0.5 italic">{fl.insight}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-violet">₹{fl.price.toLocaleString()}</p>
                      <p className="text-[10px] text-violet/60">{(fl.confidence * 100).toFixed(0)}% confidence</p>
                    </div>
                  </div>
                  <Button
                    onClick={() => { onSelect({ name: `${fl.airline} (AI Pick)`, cost: fl.price, duration: fl.duration }); onClose(); toast.success("AI flight added!"); }}
                    className="w-full rounded-xl bg-white/5 border border-white/10 hover:bg-violet hover:border-violet font-bold text-sm gap-2 transition-all"
                  >
                    <Check className="h-4 w-4" /> Select AI Suggestion
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

// ── Hotel Picker ────────────────────────────────────────────────
interface HotelPickerProps {
  city: string;
  nights?: number;
  userBudget?: number;
  onSelect: (hotel: { name: string; cost: number; duration: string }) => void;
  onClose: () => void;
}

export function HotelPicker({ city, nights = 3, userBudget, onSelect, onClose }: HotelPickerProps) {
  const [hotels, setHotels] = useState<HotelListing[]>([]);
  const [aiHotels, setAiHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"provider" | "ai">("provider");

  useEffect(() => { fetchHotels(); fetchAiSuggestions(); }, [city]);

  const fetchHotels = async () => {
    try {
      const data = await api.get(`/hotels?city=${encodeURIComponent(city)}`);
      setHotels(data);
    } catch { }
    finally { setLoading(false); }
  };

  const fetchAiSuggestions = async () => {
    try {
      const [budget, midRange, luxury] = await Promise.all([
        api.post("/predict/hotel", { city, nights, travelerType: "budget", season: "shoulder" }),
        api.post("/predict/hotel", { city, nights, travelerType: "mid-range", season: "shoulder" }),
        api.post("/predict/hotel", { city, nights, travelerType: "luxury", season: "shoulder" }),
      ]);
      setAiHotels([
        { name: "AI Budget Pick", tier: "Budget", total: budget.totalCost, perNight: budget.costPerNight, insight: budget.insight, tag: "Cheapest", confidence: budget.confidence },
        { name: "AI Mid-Range Pick", tier: "Mid-Range", total: midRange.totalCost, perNight: midRange.costPerNight, insight: midRange.insight, tag: "Best Value", confidence: midRange.confidence },
        { name: "AI Luxury Pick", tier: "Luxury", total: luxury.totalCost, perNight: luxury.costPerNight, insight: luxury.insight, tag: "Premium", confidence: luxury.confidence },
      ]);
    } catch { }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-end md:items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}
        className="w-full max-w-2xl bg-[#0D1018] border border-white/10 rounded-[2.5rem] overflow-hidden max-h-[85vh] flex flex-col">

        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2"><Hotel className="h-5 w-5 text-violet" /> Select Hotel</h2>
            <p className="text-sm text-muted-foreground mt-0.5">{city} · {nights} nights {userBudget ? `· Budget: ₹${userBudget.toLocaleString()}` : ""}</p>
          </div>
          <button onClick={onClose} title="Close" className="p-2 rounded-xl hover:bg-white/10"><X className="h-5 w-5 text-muted-foreground" /></button>
        </div>

        <div className="flex gap-2 p-4 border-b border-white/5">
          <button onClick={() => setTab("provider")} className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${tab === "provider" ? "bg-violet text-white" : "bg-white/5 text-muted-foreground"}`}>
            Provider Listings ({hotels.length})
          </button>
          <button onClick={() => setTab("ai")} className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${tab === "ai" ? "bg-emerald text-white" : "bg-white/5 text-muted-foreground"}`}>
            <Sparkles className="h-4 w-4" /> AI Suggestions
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-4 space-y-3">
          {tab === "provider" && (
            loading ? <div className="flex items-center justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-violet" /></div>
            : hotels.length === 0 ? (
              <div className="text-center py-16">
                <Hotel className="h-10 w-10 mx-auto mb-3 text-white/10" />
                <p className="text-muted-foreground text-sm">No provider listings for {city}</p>
              </div>
            ) : hotels.map(ht => {
              const total = ht.pricePerNight * nights;
              const overBudget = userBudget && total > userBudget;
              return (
                <div key={ht.id} className={`p-5 rounded-2xl border transition-all cursor-pointer ${overBudget ? "border-red-500/20 bg-red-500/5 opacity-70" : "border-white/5 bg-white/[0.02] hover:border-violet/30 hover:bg-violet/5"}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold">{ht.hotelName}</span>
                        <span className="text-amber text-xs">{"★".repeat(ht.stars)}</span>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {(ht.amenities || "").split(",").filter(Boolean).slice(0, 4).map((am: string) => (
                          <span key={am} className="text-[9px] px-2 py-0.5 rounded-full bg-white/5 text-muted-foreground border border-white/10">{am.trim()}</span>
                        ))}
                      </div>
                      <p className="text-[10px] text-white/30 mt-1">by {ht.providerName} · {ht.roomsLeft} rooms left</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-2xl font-bold ${overBudget ? "text-red-400" : "text-violet"}`}>₹{total.toLocaleString()}</p>
                      <p className="text-[10px] text-muted-foreground">₹{ht.pricePerNight.toLocaleString()}/night</p>
                    </div>
                  </div>
                  <Button onClick={() => { onSelect({ name: ht.hotelName, cost: total, duration: `${nights} nights` }); onClose(); toast.success("Hotel added!"); }}
                    className="w-full rounded-xl bg-white/5 border border-white/10 hover:bg-violet hover:border-violet font-bold text-sm gap-2 transition-all">
                    <Check className="h-4 w-4" /> Book This Hotel
                  </Button>
                </div>
              );
            })
          )}

          {tab === "ai" && (
            <div className="space-y-3">
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest px-2">AI predictions for {nights}-night stay in {city}</p>
              {aiHotels.map((ht, i) => (
                <div key={i} className="p-5 rounded-2xl border border-emerald/10 bg-emerald/5 hover:border-emerald/30 transition-all">
                  <div className="flex justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{ht.name}</span>
                        <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border ${ht.tag === "Cheapest" ? "border-emerald/30 text-emerald" : ht.tag === "Premium" ? "border-amber/30 text-amber" : "border-cyan/30 text-cyan"}`}>{ht.tag}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 italic">{ht.insight}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-emerald">₹{ht.total.toLocaleString()}</p>
                      <p className="text-[10px] text-emerald/60">₹{ht.perNight.toLocaleString()}/night · {(ht.confidence * 100).toFixed(0)}% conf.</p>
                    </div>
                  </div>
                  <Button onClick={() => { onSelect({ name: ht.name, cost: ht.total, duration: `${nights} nights` }); onClose(); toast.success("Hotel added!"); }}
                    className="w-full rounded-xl bg-white/5 border border-white/10 hover:bg-emerald hover:border-emerald font-bold text-sm gap-2 transition-all">
                    <Check className="h-4 w-4" /> Select AI Suggestion
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
