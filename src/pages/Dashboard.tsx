import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Calendar, MapPin, Share2, Eye, Edit3, Trash2, X, Check, Sparkles, TrendingUp, Briefcase } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useUser } from "@clerk/clerk-react";
import { NewTripModal } from "@/components/NewTripModal";

export default function DashboardPage() {
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [search, setSearch] = useState("");
  const [showNewTrip, setShowNewTrip] = useState(false);

  const { user } = useUser();
  const navigate = useNavigate();

  useEffect(() => { fetchTrips(); }, []);

  const fetchTrips = async () => {
    try {
      const data = await api.get("/trips");
      setTrips(data);
    } catch {
      toast.error("Failed to load trips");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTrip = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Delete this journey? This cannot be undone.")) return;
    try {
      await api.delete(`/trips/${id}`);
      setTrips(trips.filter(t => t.id !== id));
      toast.success("Trip deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  const handleUpdateTrip = async (id: string) => {
    if (!editTitle.trim()) return;
    try {
      await api.patch(`/trips/${id}`, { title: editTitle });
      setTrips(trips.map(t => t.id === id ? { ...t, title: editTitle } : t));
      setEditingId(null);
      toast.success("Trip updated");
    } catch {
      toast.error("Update failed");
    }
  };

  // handleCreateTrip is handled internally by NewTripModal — we only need to refresh on close
  const handleModalClose = async () => {
    setShowNewTrip(false);
    // Refresh trips after modal closes in case a trip was created
    try {
      const data = await api.get("/trips");
      setTrips(data);
    } catch { /* ignore */ }
  };

  // Filter: search + tab
  const filteredTrips = trips.filter(trip => {
    const matchSearch = !search ||
      trip.title.toLowerCase().includes(search.toLowerCase()) ||
      (trip.stops || []).some((s: any) => s.cityName?.toLowerCase().includes(search.toLowerCase())) ||
      (trip.description || "").toLowerCase().includes(search.toLowerCase());

    if (!matchSearch) return false;

    const createdWeekAgo = new Date(trip.createdAt) > new Date(Date.now() - 1000 * 60 * 60 * 24 * 7);
    if (activeTab === "Upcoming") return createdWeekAgo;
    if (activeTab === "Planning") return (trip.stops?.length || 0) < 3;
    if (activeTab === "Completed") return (trip.stops?.length || 0) >= 3;
    return true;
  });

  const TABS = [
    { label: "All", count: trips.length },
    { label: "Upcoming", count: trips.filter(t => new Date(t.createdAt) > new Date(Date.now() - 1000 * 60 * 60 * 24 * 7)).length },
    { label: "Planning", count: trips.filter(t => (t.stops?.length || 0) < 3).length },
    { label: "Completed", count: trips.filter(t => (t.stops?.length || 0) >= 3).length },
  ];

  return (
    <div className="p-6 md:p-10 text-white min-h-screen bg-background">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-12">
        <div>
          <h1 className="text-4xl font-display font-bold tracking-tight mb-2">
            Welcome back, {user?.firstName || "Traveler"} ✈️
          </h1>
          <p className="text-muted-foreground flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-cyan" /> You have {trips.length} {trips.length === 1 ? "journey" : "journeys"} in your atlas.
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/provider"
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-violet/30 text-violet hover:bg-violet/10 transition-all text-sm font-bold">
            <Briefcase className="h-4 w-4" /> Provider Portal
          </Link>
          <Button onClick={() => setShowNewTrip(true)} className="rounded-2xl h-11 px-6 bg-cyan hover:bg-cyan/80 text-white font-bold gap-2 shadow-lg shadow-cyan/20">
            <Plus className="h-5 w-5" /> New Trip
          </Button>
        </div>
      </motion.div>

      {/* Search + Filter row */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-8">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search trips, cities..."
            className="bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-3 text-sm w-full focus:outline-none focus:ring-1 focus:ring-cyan/50 transition-all text-white placeholder:text-white/30"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex gap-2">
          {TABS.map(tab => (
            <button
              key={tab.label}
              onClick={() => setActiveTab(tab.label)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-1.5 ${activeTab === tab.label ? "bg-cyan text-white shadow-lg shadow-cyan/20" : "bg-white/5 text-muted-foreground hover:bg-white/10"}`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${activeTab === tab.label ? "bg-white/20" : "bg-white/10"}`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Trips Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <div key={i} className="h-[400px] rounded-[2.5rem] bg-white/5 animate-pulse" />)}
        </div>
      ) : filteredTrips.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="text-center py-24 rounded-[2rem] border border-dashed border-border/40">
          <div className="h-24 w-24 rounded-full bg-cyan/5 border border-cyan/10 flex items-center justify-center mx-auto mb-6">
            <MapPin className="h-12 w-12 text-cyan/20" />
          </div>
          <p className="text-2xl font-bold text-foreground/30 mb-2">
            {trips.length === 0 ? "No trips yet" : "No trips match your search"}
          </p>
          <p className="text-sm text-muted-foreground mb-6">
            {trips.length === 0
              ? "Start planning your first adventure."
              : "Try different keywords or clear the search."}
          </p>
          {trips.length === 0 && (
            <Button onClick={() => setShowNewTrip(true)} className="rounded-2xl bg-cyan hover:bg-cyan/80 gap-2 text-white">
              <Plus className="h-4 w-4" /> Create Your First Trip
            </Button>
          )}
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredTrips.map((trip, i) => {
              const stopCount = trip.stops?.length || 0;
              const progress = Math.min(100, (stopCount / 5) * 100);
              const dateStr = new Date(trip.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
              const cities = (trip.stops || []).slice(0, 3).map((s: any) => s.cityName).join(", ");

              return (
                <motion.div
                  key={trip.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: Math.min(i * 0.06, 0.3) }}
                  className="group relative rounded-[2.5rem] border border-white/5 hover:border-cyan/30 transition-all overflow-hidden flex flex-col bg-white/[0.02] hover:bg-white/[0.04]"
                >
                  {/* Card Image Area */}
                  <div className="h-44 bg-gradient-to-br from-cyan/5 to-violet/5 flex items-center justify-center relative overflow-hidden">
                    <div className="h-32 w-32 rounded-full bg-cyan/5 blur-3xl absolute" />
                    <MapPin className="h-14 w-14 text-cyan/15" />
                    <div className="absolute top-5 right-5 opacity-0 group-hover:opacity-100 transition-all">
                      <button
                        onClick={(e) => handleDeleteTrip(trip.id, e)}
                        className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                        title="Delete Journey"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {cities && (
                      <div className="absolute bottom-4 left-5 px-3 py-1.5 rounded-xl bg-black/50 backdrop-blur border border-white/10 text-[11px] font-bold text-cyan/80 max-w-[70%] truncate">
                        {cities}
                      </div>
                    )}
                    {stopCount > 0 && (
                      <div className="absolute bottom-4 right-5 px-3 py-1.5 rounded-xl bg-black/50 backdrop-blur border border-cyan/10 text-[10px] font-bold text-cyan flex items-center gap-1">
                        <TrendingUp className="h-3 w-3" /> AI Optimized
                      </div>
                    )}
                  </div>

                  {/* Card Content */}
                  <div className="p-6 flex-1 flex flex-col">
                    {editingId === trip.id ? (
                      <div className="flex gap-2 mb-4">
                        <input
                          autoFocus
                          aria-label="Trip title"
                          value={editTitle}
                          onChange={e => setEditTitle(e.target.value)}
                          onKeyDown={e => e.key === "Enter" && handleUpdateTrip(trip.id)}
                          className="bg-white/10 border border-cyan/30 rounded-xl px-3 py-2 text-base font-bold w-full focus:outline-none"
                        />
                        <button onClick={() => handleUpdateTrip(trip.id)} className="p-2 rounded-xl bg-cyan text-white" title="Save">
                          <Check className="h-4 w-4" />
                        </button>
                        <button onClick={() => setEditingId(null)} className="p-2 rounded-xl bg-white/10" title="Cancel">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-bold group-hover:text-cyan transition-colors truncate pr-2">{trip.title}</h3>
                        <button
                          onClick={() => { setEditingId(trip.id); setEditTitle(trip.title); }}
                          className="p-1.5 text-muted-foreground hover:text-cyan transition-colors shrink-0"
                          title="Edit Title"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-muted-foreground text-xs mb-4">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{dateStr}</span>
                      <span className="opacity-30">·</span>
                      <span className="text-cyan font-bold">{stopCount} {stopCount === 1 ? "stop" : "stops"}</span>
                    </div>

                    {trip.description && (
                      <p className="text-xs text-muted-foreground mb-4 line-clamp-2">{trip.description}</p>
                    )}

                    <div className="mt-auto space-y-4">
                      {/* Progress bar */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                          <span className="text-muted-foreground">Planning</span>
                          <span className="text-cyan">{Math.round(progress)}%</span>
                        </div>
                        <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-cyan to-violet transition-all duration-1000 rounded-full" style={{ width: `${progress}%` }} />
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-2">
                        <Button
                          onClick={() => navigate(`/builder?id=${trip.id}`)}
                          className="flex-1 rounded-2xl h-10 bg-white/5 border border-white/10 text-sm font-bold hover:bg-white/10 hover:border-cyan/50 transition-all gap-1.5"
                        >
                          <Eye className="h-4 w-4" /> Open Builder
                        </Button>
                        <Link to="/shared-trips"
                          className="h-10 w-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 hover:border-violet/30 transition-all"
                          title="Share"
                        >
                          <Share2 className="h-4 w-4 text-muted-foreground" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* New Trip Modal */}
      <AnimatePresence>
        {showNewTrip && (
          <NewTripModal onClose={() => setShowNewTrip(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
