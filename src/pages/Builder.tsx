import { TripBuilder } from "@/components/itinerary/TripBuilder";
import { PackingList } from "@/components/itinerary/PackingList";
import { MapPreview } from "@/components/itinerary/MapPreview";
import { WeatherWidget } from "@/components/itinerary/WeatherWidget";
import { motion, AnimatePresence } from "framer-motion";
import { Navigation, Sparkles, Map as MapIcon, Briefcase, BarChart3, ArrowLeft, Edit2, Check, X } from "lucide-react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const BUDGET_TREND = [
  { day: "Day 1", spend: 4200 }, { day: "Day 2", spend: 3800 },
  { day: "Day 3", spend: 6100 }, { day: "Day 4", spend: 2900 },
  { day: "Day 5", spend: 5400 },
];

export default function BuilderPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const tripId = params.get("id");

  const [trip, setTrip] = useState<any>(null);
  const [stops, setStops] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");

  // Guard: if no tripId in URL, redirect to dashboard
  useEffect(() => {
    if (!tripId) {
      navigate("/dashboard");
      return;
    }
    fetchTripDetails();
  }, [tripId]);

  const fetchTripDetails = async () => {
    try {
      setLoading(true);
      const currentTrip = await api.get(`/trips/${tripId}`);
      if (!currentTrip || !currentTrip.id) throw new Error("Trip not found");
      setTrip(currentTrip);
      setStops(currentTrip.stops || []);
    } catch {
      toast.error("Failed to load trip. Redirecting...");
      setTimeout(() => navigate("/dashboard"), 1500);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTitle = async () => {
    try {
      await api.patch(`/trips/${tripId}`, { title: titleDraft });
      setTrip({ ...trip, title: titleDraft });
      setEditingTitle(false);
      toast.success("Title updated");
    } catch {
      toast.error("Failed to update title");
    }
  };

  const totalSpend = stops.reduce((acc: number, s: any) => {
    const activities = s.activities || [];
    return acc + activities.reduce((a: number, act: any) => a + (act.cost || 0), 0);
  }, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030408] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-12 w-12 rounded-full border-2 border-cyan border-t-transparent animate-spin mx-auto" />
          <p className="text-muted-foreground text-sm">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="min-h-screen bg-[#030408] flex items-center justify-center text-white">
        <div className="text-center space-y-4">
          <p className="text-2xl font-bold">Trip not found</p>
          <button onClick={() => navigate("/dashboard")} className="text-cyan hover:underline text-sm">← Back to Dashboard</button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#030408] text-white">
      <div className="max-w-7xl mx-auto px-8 py-10">

        {/* Back nav */}
        <button onClick={() => navigate("/dashboard")} className="flex items-center gap-2 text-muted-foreground hover:text-white transition-colors text-sm mb-8">
          <ArrowLeft className="h-4 w-4" /> My Journeys
        </button>

        {/* Header Banner */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[2.5rem] p-8 mb-10 border border-white/5 bg-gradient-to-br from-white/[0.04] to-transparent relative overflow-hidden"
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-3 py-1 rounded-lg bg-cyan/10 border border-cyan/20 text-[10px] font-bold text-cyan uppercase tracking-widest flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3" /> AI Workspace
                </span>
              </div>

              {editingTitle ? (
                <div className="flex items-center gap-3">
                  <input
                    autoFocus
                    aria-label="Trip title"
                    value={titleDraft}
                    onChange={e => setTitleDraft(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleSaveTitle()}
                    className="text-4xl font-bold bg-white/10 border border-cyan/30 rounded-2xl px-4 py-2 focus:outline-none w-full"
                  />
                  <button onClick={handleSaveTitle} title="Save title" className="p-3 rounded-xl bg-cyan text-white shrink-0"><Check className="h-5 w-5" /></button>
                  <button onClick={() => setEditingTitle(false)} title="Cancel" className="p-3 rounded-xl bg-white/10 shrink-0"><X className="h-5 w-5" /></button>
                </div>
              ) : (
                <div className="flex items-center gap-3 group/title">
                  <h1 className="text-4xl font-bold tracking-tight truncate">{trip.title}</h1>
                  <button onClick={() => { setEditingTitle(true); setTitleDraft(trip.title); }} title="Edit title" className="opacity-0 group-hover/title:opacity-100 transition-opacity p-2 rounded-xl hover:bg-white/10">
                    <Edit2 className="h-5 w-5 text-muted-foreground" />
                  </button>
                </div>
              )}
              <p className="text-muted-foreground mt-2">{trip.description}</p>
            </div>

            {/* Stats */}
            <div className="flex gap-4 shrink-0">
              {stops.length > 2 ? (
                <div className="text-center px-6 py-4 rounded-2xl bg-white/5 border border-white/10 min-w-[110px]">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">Stops</p>
                  <p className="text-3xl font-bold">{stops.length}</p>
                </div>
              ) : stops.length === 2 ? (
                <div className="text-center px-6 py-4 rounded-2xl bg-white/5 border border-white/10 min-w-[110px] flex flex-col justify-center">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">Route</p>
                  <p className="text-sm font-bold truncate max-w-[120px]">{stops[0]?.cityName} → {stops[1]?.cityName}</p>
                </div>
              ) : (
                <div className="text-center px-6 py-4 rounded-2xl bg-white/5 border border-white/10 min-w-[110px]">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">Destinations</p>
                  <p className="text-3xl font-bold">{stops.length}</p>
                </div>
              )}
              <div className="text-center px-6 py-4 rounded-2xl bg-cyan/5 border border-cyan/20 min-w-[130px]">
                <p className="text-[10px] uppercase font-bold text-cyan/70 tracking-widest mb-1">Logged Spend</p>
                <p className="text-3xl font-bold text-cyan">₹{totalSpend.toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-16 -right-16 h-48 w-48 bg-cyan/5 blur-3xl rounded-full pointer-events-none" />
        </motion.div>

        {/* Tabs */}
        <Tabs defaultValue="itinerary" className="w-full">
          <TabsList className="bg-white/5 border border-white/10 rounded-2xl p-1.5 h-14 mb-10 w-full md:w-auto">
            <TabsTrigger value="itinerary" className="rounded-xl px-6 h-11 data-[state=active]:bg-cyan data-[state=active]:text-white gap-2 text-sm font-medium">
              <Navigation className="h-4 w-4" /> Itinerary
            </TabsTrigger>
            <TabsTrigger value="map" className="rounded-xl px-6 h-11 data-[state=active]:bg-violet data-[state=active]:text-white gap-2 text-sm font-medium">
              <MapIcon className="h-4 w-4" /> Map
            </TabsTrigger>
            <TabsTrigger value="packing" className="rounded-xl px-6 h-11 data-[state=active]:bg-amber data-[state=active]:text-white gap-2 text-sm font-medium">
              <Briefcase className="h-4 w-4" /> Packing
            </TabsTrigger>
            <TabsTrigger value="analytics" className="rounded-xl px-6 h-11 data-[state=active]:bg-emerald data-[state=active]:text-white gap-2 text-sm font-medium">
              <BarChart3 className="h-4 w-4" /> Analytics
            </TabsTrigger>
          </TabsList>

          <AnimatePresence mode="wait">
            <TabsContent value="itinerary" key="itinerary">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <TripBuilder initialStops={stops} tripId={trip.id} onUpdateStops={setStops} />
                </div>
                <div className="space-y-6">
                  <WeatherWidget city={stops[0]?.cityName || "Tokyo"} />
                  <div className="rounded-[2rem] border border-white/5 bg-gradient-to-br from-violet/5 to-transparent p-6">
                    <h3 className="text-base font-bold mb-3 flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-violet" /> AI Suggestion
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {stops.length > 0
                        ? `Based on ${stops.length} stop${stops.length > 1 ? "s" : ""}, consider a 1-day buffer in ${stops[0]?.cityName || "your first city"} for jet-lag recovery.`
                        : "Add your first destination to unlock AI travel suggestions."
                      }
                    </p>
                  </div>
                </div>
              </motion.div>
            </TabsContent>

            <TabsContent value="map" key="map">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="rounded-[2.5rem] border border-white/5 overflow-hidden h-[600px]">
                <MapPreview stops={stops} />
              </motion.div>
            </TabsContent>

            <TabsContent value="packing" key="packing">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="max-w-2xl mx-auto">
                <PackingList initialItems={trip.packingItems || []} tripId={trip.id} />
              </motion.div>
            </TabsContent>

            <TabsContent value="analytics" key="analytics">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="rounded-[2rem] border border-cyan/20 bg-cyan/5 p-6 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-cyan/70 mb-1">Total Logged</p>
                    <p className="text-4xl font-bold text-cyan">₹{totalSpend.toLocaleString()}</p>
                  </div>
                  <div className="rounded-[2rem] border border-white/5 bg-white/[0.03] p-6 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Destinations</p>
                    <p className="text-4xl font-bold">{stops.length}</p>
                  </div>
                  <div className="rounded-[2rem] border border-emerald/20 bg-emerald/5 p-6 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-emerald/70 mb-1">AI Confidence</p>
                    <p className="text-4xl font-bold text-emerald">94%</p>
                  </div>
                </div>
                <div className="rounded-[2rem] border border-white/5 bg-white/[0.03] p-8">
                  <h3 className="text-lg font-bold mb-6">Spending Trend</h3>
                  <div className="h-[260px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={BUDGET_TREND}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0a" />
                        <XAxis dataKey="day" stroke="#666" tick={{ fontSize: 11 }} />
                        <YAxis stroke="#666" tick={{ fontSize: 11 }} />
                        <Tooltip contentStyle={{ backgroundColor: "#0A0C14", border: "1px solid #ffffff15", borderRadius: "1rem", fontSize: 12 }} />
                        <Line type="monotone" dataKey="spend" stroke="#00F3FF" strokeWidth={2.5} dot={{ fill: "#00F3FF", r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </motion.div>
            </TabsContent>
          </AnimatePresence>
        </Tabs>
      </div>
    </main>
  );
}
