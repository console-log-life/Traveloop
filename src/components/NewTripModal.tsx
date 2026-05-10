import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, MapPin, Wallet, Plane, Train, Bus, Car, Sparkles,
  ArrowRight, Loader2, Check, ChevronLeft, Hotel,
  Utensils, Clock, Star, Zap, PlusCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";

import { searchLocations, Location } from "@/lib/locations";

const TRAVEL_MODES = [
  { id: "flight", icon: Plane, label: "Flight", sub: "Fastest option", color: "text-cyan border-cyan/30 bg-cyan/10" },
  { id: "train", icon: Train, label: "Train", sub: "Scenic & comfortable", color: "text-violet border-violet/30 bg-violet/10" },
  { id: "bus", icon: Bus, label: "Bus", sub: "Most budget-friendly", color: "text-emerald border-emerald/30 bg-emerald/10" },
  { id: "any", icon: Zap, label: "Best Option", sub: "AI decides", color: "text-amber border-amber/30 bg-amber/10" },
];

const BUDGET_PRESETS = [
  { label: "Ultra Budget", amount: 10000, tag: "₹10K" },
  { label: "Budget", amount: 25000, tag: "₹25K" },
  { label: "Mid-Range", amount: 50000, tag: "₹50K" },
  { label: "Premium", amount: 100000, tag: "₹1L" },
  { label: "Luxury", amount: 250000, tag: "₹2.5L" },
];

const DAYS_OPTIONS = [3, 5, 7, 10, 14];

interface Step {
  id: number;
  title: string;
  subtitle: string;
}

const STEPS: Step[] = [
  { id: 1, title: "Where from?", subtitle: "Your starting point" },
  { id: 2, title: "Where to?", subtitle: "Your destination" },
  { id: 3, title: "How will you travel?", subtitle: "Pick your preferred mode" },
  { id: 4, title: "Budget & Duration", subtitle: "Set your constraints" },
  { id: 5, title: "AI Predictions", subtitle: "Personalized recommendations" },
];

interface NewTripModalProps {
  onClose: () => void;
}

export function NewTripModal({ onClose }: NewTripModalProps) {
  const navigate = useNavigate();
  const { user } = useUser();

  const [step, setStep] = useState(1);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [travelMode, setTravelMode] = useState("any");
  const [budget, setBudget] = useState(50000);
  const [days, setDays] = useState(5);
  const [prediction, setPrediction] = useState<any>(null);
  const [predicting, setPredicting] = useState(false);
  const [creating, setCreating] = useState(false);

  // City suggestions filter
  const [fromQuery, setFromQuery] = useState("");
  const [toQuery, setToQuery] = useState("");

  const filteredFromLocations = searchLocations(fromQuery).filter(l => l.city !== to);
  const filteredToLocations = searchLocations(toQuery).filter(l => l.city !== from);

  // ── Step navigation ──────────────────────────────────────────
  const canNext = () => {
    if (step === 1) return !!from;
    if (step === 2) return !!to;
    if (step === 3) return !!travelMode;
    if (step === 4) return budget > 0 && days > 0;
    return true;
  };

  const handleNext = async () => {
    if (step === 4) {
      // Step 4 → 5: trigger predictions
      await runPredictions();
    }
    if (step < 5) setStep(s => s + 1);
  };

  const runPredictions = async () => {
    setPredicting(true);
    setPrediction(null);
    try {
      const travelClass = budget > 80000 ? "business" : "economy";
      const travelerType = budget > 100000 ? "luxury" : budget > 40000 ? "mid-range" : "budget";
      const season = "shoulder";

      const [flight, hotel, food, providerFlights, providerHotels, providerRestaurants, providerAttractions] = await Promise.all([
        api.post("/predict/flight", { fromCity: from, toCity: to, travelClass, season }),
        api.post("/predict/hotel", { city: to, nights: days, travelerType, season }),
        api.post("/predict/food", { city: to, days, mealsPerDay: 3, travelerType }),
        api.get(`/flights?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`).catch(() => []),
        api.get(`/hotels?city=${encodeURIComponent(to)}`).catch(() => []),
        api.get(`/restaurants?city=${encodeURIComponent(to)}`).catch(() => []),
        api.get(`/attractions?city=${encodeURIComponent(to)}`).catch(() => []),
      ]);

      const aiTotal = flight.predictedCost + hotel.totalCost + food.totalCost;
      const withinBudget = aiTotal <= budget;

      setPrediction({ flight, hotel, food, aiTotal, withinBudget, providerFlights, providerHotels, providerRestaurants, providerAttractions, travelerType });
    } catch {
      toast.error("Prediction failed — using estimates");
    } finally {
      setPredicting(false);
    }
  };

  const handleCreateTrip = async (selectedFlight?: any, selectedHotel?: any) => {
    setCreating(true);
    try {
      const title = `${days} Days: ${from} → ${to}`;
      const total = selectedFlight?.price || prediction?.aiTotal || budget;
      const newTrip = await api.post("/trips", {
        title,
        description: `${travelMode === "any" ? "AI-optimized" : travelMode} trip · Budget ₹${budget.toLocaleString()} · ${days} days`,
        userId: user?.id,
      });

      // Add stops
      await api.post(`/trips/${newTrip.id}/stops`, { city: from });
      const toStop = await api.post(`/trips/${newTrip.id}/stops`, { city: to });

      // Pre-fill selected flight
      if (selectedFlight) {
        await api.post(`/stops/${toStop.id}/activities`, {
          name: `${selectedFlight.airline} ${selectedFlight.flightNo}`,
          category: "Flight",
          cost: selectedFlight.price,
          duration: selectedFlight.duration,
        });
      }

      // Pre-fill selected hotel
      if (selectedHotel) {
        await api.post(`/stops/${toStop.id}/activities`, {
          name: selectedHotel.hotelName,
          category: "Hotel",
          cost: selectedHotel.pricePerNight * days,
          duration: `${days} nights`,
        });
      }

      toast.success(`Trip to ${to} created!`);
      onClose();
      navigate(`/builder?id=${newTrip.id}`);
    } catch {
      toast.error("Failed to create trip");
    } finally {
      setCreating(false);
    }
  };

  const inputCls = "w-full bg-white/[0.06] border border-white/10 rounded-2xl px-4 py-3.5 text-sm text-white placeholder:text-white/25 focus:outline-none focus:ring-2 focus:ring-cyan/40 transition-all";

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-[300] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="w-full max-w-2xl bg-[#0D1018] border border-white/[0.08] rounded-[2.5rem] overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-white/[0.06]">
          <div className="flex items-center gap-4">
            {step > 1 && (
              <button onClick={() => setStep(s => s - 1)} title="Go back" className="p-2 rounded-xl hover:bg-white/10 transition-all">
                <ChevronLeft className="h-5 w-5 text-muted-foreground" />
              </button>
            )}
            <div>
              <h2 className="text-xl font-bold text-white">{STEPS[step - 1].title}</h2>
              <p className="text-sm text-muted-foreground">{STEPS[step - 1].subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {/* Step indicator */}
            <div className="flex gap-1.5">
              {STEPS.map(s => (
                <div key={s.id} className={`h-1.5 rounded-full transition-all ${s.id === step ? "w-6 bg-cyan" : s.id < step ? "w-3 bg-cyan/40" : "w-3 bg-white/10"}`} />
              ))}
            </div>
            <button onClick={onClose} title="Close" className="p-2 rounded-xl hover:bg-white/10 transition-all">
              <X className="h-5 w-5 text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          <AnimatePresence mode="wait">

            {/* ── STEP 1: From ── */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-cyan" />
                  <input
                    autoFocus
                    value={fromQuery || from}
                    onChange={e => { setFromQuery(e.target.value); setFrom(e.target.value); }}
                    placeholder="Type your starting city..."
                    className={`${inputCls} pl-12 text-base`}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {filteredFromLocations.slice(0, 6).map(loc => (
                    <button key={loc.label} onClick={() => { setFrom(loc.city); setFromQuery(""); }}
                      className={`py-3 px-3 rounded-2xl text-left transition-all border ${from === loc.city ? "bg-cyan/20 border-cyan text-white" : "bg-white/[0.04] border-white/10 text-white/60 hover:bg-white/[0.08] hover:text-white"}`}>
                      <div className="text-sm font-bold truncate">{loc.city}</div>
                      <div className="text-[10px] opacity-70 truncate">{loc.state}, {loc.country}</div>
                    </button>
                  ))}
                </div>
                {from && (
                  <div className="flex items-center gap-2 py-3 px-4 rounded-2xl bg-cyan/10 border border-cyan/20">
                    <Check className="h-4 w-4 text-cyan" />
                    <span className="text-sm text-cyan font-bold">Starting from: {from}</span>
                  </div>
                )}
              </motion.div>
            )}

            {/* ── STEP 2: To ── */}
            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <div className="flex items-center gap-2 mb-2 text-sm text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 text-cyan" /> From <span className="text-cyan font-bold">{from}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-violet" />
                  <input
                    autoFocus
                    value={toQuery || to}
                    onChange={e => { setToQuery(e.target.value); setTo(e.target.value); }}
                    placeholder="Type your destination..."
                    className={`${inputCls} pl-12 text-base`}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {filteredToLocations.slice(0, 6).map(loc => (
                    <button key={loc.label} onClick={() => { setTo(loc.city); setToQuery(""); }}
                      className={`py-3 px-3 rounded-2xl text-left transition-all border ${to === loc.city ? "bg-violet/20 border-violet text-white" : "bg-white/[0.04] border-white/10 text-white/60 hover:bg-white/[0.08] hover:text-white"}`}>
                      <div className="text-sm font-bold truncate">{loc.city}</div>
                      <div className="text-[10px] opacity-70 truncate">{loc.state}, {loc.country}</div>
                    </button>
                  ))}
                </div>
                {to && (
                  <div className="flex items-center gap-2 py-3 px-4 rounded-2xl bg-violet/10 border border-violet/20">
                    <Check className="h-4 w-4 text-violet" />
                    <span className="text-sm text-violet font-bold">Destination: {to}</span>
                  </div>
                )}
              </motion.div>
            )}

            {/* ── STEP 3: Travel Mode ── */}
            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-3">
                <p className="text-sm text-muted-foreground mb-4">{from} → {to}</p>
                {TRAVEL_MODES.map(mode => {
                  const Icon = mode.icon;
                  return (
                    <button key={mode.id} onClick={() => setTravelMode(mode.id)}
                      className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl border text-left transition-all ${travelMode === mode.id ? mode.color : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"}`}>
                      <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${travelMode === mode.id ? "bg-white/20" : "bg-white/5"}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-white">{mode.label}</p>
                        <p className="text-xs text-muted-foreground">{mode.sub}</p>
                      </div>
                      {travelMode === mode.id && <Check className="h-5 w-5 text-white" />}
                    </button>
                  );
                })}
              </motion.div>
            )}

            {/* ── STEP 4: Budget & Duration ── */}
            {step === 4 && (
              <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">Duration</p>
                  <div className="flex gap-2">
                    {DAYS_OPTIONS.map(d => (
                      <button key={d} onClick={() => setDays(d)}
                        className={`flex-1 py-3 rounded-2xl text-sm font-bold transition-all border ${days === d ? "bg-cyan text-white border-cyan" : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10"}`}>
                        {d}d
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">Budget</p>
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {BUDGET_PRESETS.map(p => (
                      <button key={p.tag} onClick={() => setBudget(p.amount)}
                        className={`py-3 px-4 rounded-2xl text-sm font-bold transition-all border ${budget === p.amount ? "bg-emerald/20 border-emerald/40 text-emerald" : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10"}`}>
                        <div>{p.tag}</div>
                        <div className="text-[10px] font-normal opacity-70">{p.label}</div>
                      </button>
                    ))}
                  </div>
                  <div className="relative">
                    <Wallet className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald" />
                    <input type="number" value={budget} onChange={e => setBudget(Number(e.target.value))}
                      className={`${inputCls} pl-12 text-emerald font-bold`} placeholder="Custom amount..." />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] text-sm text-muted-foreground">
                  <div className="flex justify-between mb-2">
                    <span>Route</span><span className="text-white font-bold">{from} → {to}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span>Mode</span><span className="text-white font-bold capitalize">{travelMode}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span>Duration</span><span className="text-white font-bold">{days} days</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Max Budget</span><span className="text-emerald font-bold">₹{budget.toLocaleString()}</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── STEP 5: AI Predictions ── */}
            {step === 5 && (
              <motion.div key="step5" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                {predicting ? (
                  <div className="flex flex-col items-center justify-center py-20 gap-4">
                    <div className="relative">
                      <div className="h-16 w-16 rounded-full border-2 border-cyan/30 border-t-cyan animate-spin" />
                      <Sparkles className="h-6 w-6 text-cyan absolute inset-0 m-auto" />
                    </div>
                    <p className="text-white font-bold">AI analyzing 10,000 records...</p>
                    <p className="text-sm text-muted-foreground">Flight costs · Hotel pricing · Food index</p>
                  </div>
                ) : prediction ? (
                  <>
                    {/* Budget status banner */}
                    <div className={`flex items-center gap-3 px-5 py-4 rounded-2xl border ${prediction.withinBudget ? "bg-emerald/10 border-emerald/30" : "bg-red-500/10 border-red-500/30"}`}>
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center ${prediction.withinBudget ? "bg-emerald/20" : "bg-red-500/20"}`}>
                        {prediction.withinBudget ? <Check className="h-4 w-4 text-emerald" /> : <X className="h-4 w-4 text-red-400" />}
                      </div>
                      <div>
                        <p className={`font-bold text-sm ${prediction.withinBudget ? "text-emerald" : "text-red-400"}`}>
                          {prediction.withinBudget ? "Within your budget!" : "Exceeds your budget"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          AI estimate: ₹{prediction.aiTotal.toLocaleString()} · Budget: ₹{budget.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    {/* AI cost breakdown */}
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { label: "✈ Flight", val: prediction.flight.predictedCost, color: "text-cyan", conf: prediction.flight.confidence },
                        { label: "🏨 Hotel", val: prediction.hotel.totalCost, color: "text-violet", conf: prediction.hotel.confidence },
                        { label: "🍜 Food", val: prediction.food.totalCost, color: "text-amber", conf: prediction.food.confidence },
                      ].map(item => (
                        <div key={item.label} className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.06]">
                          <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-2">{item.label}</p>
                          <p className={`text-xl font-bold ${item.color}`}>₹{item.val.toLocaleString()}</p>
                          <p className="text-[10px] text-muted-foreground mt-1">{(item.conf * 100).toFixed(0)}% conf.</p>
                        </div>
                      ))}
                    </div>

                    {/* AI insight */}
                    <div className="flex items-start gap-3 px-4 py-3 rounded-2xl bg-violet/5 border border-violet/20">
                      <Sparkles className="h-4 w-4 text-violet mt-0.5 shrink-0" />
                      <p className="text-xs text-muted-foreground italic">{prediction.flight.insight}</p>
                    </div>

                    {/* Provider flights */}
                    {prediction.providerFlights?.length > 0 && (
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">Available Flights — Provider Listings</p>
                        <div className="space-y-2">
                          {prediction.providerFlights.slice(0, 3).map((fl: any) => (
                            <div key={fl.id} className="flex items-center justify-between px-4 py-3 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:border-cyan/30 transition-all">
                              <div>
                                <p className="text-sm font-bold">{fl.airline} <span className="text-xs text-muted-foreground">{fl.flightNo}</span></p>
                                <p className="text-xs text-muted-foreground">{fl.departTime} → {fl.arrivalTime} · {fl.duration}</p>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="text-lg font-bold text-cyan">₹{fl.price.toLocaleString()}</span>
                                <Button onClick={() => handleCreateTrip(fl)} disabled={creating} size="sm"
                                  className="rounded-xl bg-cyan/10 border border-cyan/20 text-cyan hover:bg-cyan hover:text-white text-xs font-bold transition-all">
                                  {creating ? <Loader2 className="h-3 w-3 animate-spin" /> : "Select"}
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Provider hotels */}
                    {prediction.providerHotels?.length > 0 && (
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">Hotels in {to}</p>
                        <div className="space-y-2">
                          {prediction.providerHotels.slice(0, 2).map((ht: any) => (
                            <div key={ht.id} className="flex items-center justify-between px-4 py-3 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:border-violet/30 transition-all">
                              <div>
                                <p className="text-sm font-bold">{ht.hotelName} <span className="text-amber text-xs">{"★".repeat(ht.stars)}</span></p>
                                <p className="text-xs text-muted-foreground">₹{ht.pricePerNight.toLocaleString()}/night · {days} nights total</p>
                              </div>
                              <span className="text-lg font-bold text-violet">₹{(ht.pricePerNight * days).toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Provider Restaurants */}
                    {prediction.providerRestaurants?.length > 0 && (
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">Top Restaurants</p>
                        <div className="space-y-2">
                          {prediction.providerRestaurants.slice(0, 2).map((rest: any) => (
                            <div key={rest.id} className="flex items-center justify-between px-4 py-3 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:border-amber/30 transition-all">
                              <div>
                                <p className="text-sm font-bold">{rest.name} <span className="text-xs text-amber font-medium">★ {rest.rating}</span></p>
                                <p className="text-xs text-muted-foreground">{rest.cuisine} · {"$".repeat(rest.priceLevel)}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Provider Attractions */}
                    {prediction.providerAttractions?.length > 0 && (
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">Places to Visit</p>
                        <div className="space-y-2">
                          {prediction.providerAttractions.slice(0, 2).map((attr: any) => (
                            <div key={attr.id} className="flex items-center justify-between px-4 py-3 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:border-emerald/30 transition-all">
                              <div>
                                <p className="text-sm font-bold">{attr.name} <span className="text-xs text-emerald font-medium">★ {attr.rating}</span></p>
                                <p className="text-xs text-muted-foreground">{attr.category} · {attr.duration}</p>
                              </div>
                              {attr.ticketPrice > 0 ? (
                                <span className="text-sm font-bold text-emerald">₹{attr.ticketPrice}</span>
                              ) : (
                                <span className="text-xs font-bold text-emerald/70 uppercase tracking-wider">Free</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : null}
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="px-8 py-5 border-t border-white/[0.06] flex gap-3">
          {step < 5 ? (
            <Button
              onClick={handleNext}
              disabled={!canNext()}
              className="flex-1 h-12 rounded-2xl bg-gradient-to-r from-cyan to-violet font-bold text-base gap-2 disabled:opacity-40"
            >
              {step === 4 ? (
                predicting ? <><Loader2 className="h-4 w-4 animate-spin" /> Predicting...</> : <><Sparkles className="h-4 w-4" /> Predict & Continue</>
              ) : (
                <>Continue <ArrowRight className="h-4 w-4" /></>
              )}
            </Button>
          ) : (
            <>
              <Button onClick={() => handleCreateTrip()} disabled={creating || predicting}
                className="flex-1 h-12 rounded-2xl bg-white/10 border border-white/10 hover:bg-white hover:text-black font-bold gap-2 transition-all">
                {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
                {creating ? "Creating..." : "Create Trip (AI Plan)"}
              </Button>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
