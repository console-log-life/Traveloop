import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Calendar, MapPin, Share2, Eye, Edit3, Trash2, X, Check, Sparkles, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useUser } from "@clerk/clerk-react";

export default function DashboardPage() {
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  
  const { user } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      const data = await api.get("/trips");
      setTrips(data);
    } catch (err) {
      toast.error("Failed to load trips");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTrip = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this journey?")) return;
    try {
      await api.delete(`/trips/${id}`);
      setTrips(trips.filter(t => t.id !== id));
      toast.success("Trip deleted");
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  const handleUpdateTrip = async (id: string) => {
    try {
      await api.patch(`/trips/${id}`, { title: editTitle });
      setTrips(trips.map(t => t.id === id ? { ...t, title: editTitle } : t));
      setEditingId(null);
      toast.success("Trip updated");
    } catch (err) {
      toast.error("Update failed");
    }
  };

  const handleCreateTrip = async () => {
    try {
      const newTrip = await api.post("/trips", {
        title: "My New Adventure",
        description: "Exploring the world...",
        userId: user?.id
      });
      navigate(`/builder?id=${newTrip.id}`);
    } catch (err) {
      toast.error("Failed to create trip");
    }
  };

  const filteredTrips = trips.filter(trip => {
    if (activeTab === "All") return true;
    const isUpcoming = new Date(trip.createdAt) > new Date(Date.now() - 1000 * 60 * 60 * 24 * 7); // Placeholder for "New"
    if (activeTab === "Upcoming") return isUpcoming;
    if (activeTab === "Planning") return (trip.stops?.length || 0) < 3;
    if (activeTab === "Past") return false;
    return true;
  });

  return (
    <div className="p-10 text-white min-h-screen bg-[#030408]">
      {/* Header */}
      <div className="flex items-center justify-between mb-12">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Welcome back, {user?.firstName || "Aashuti"}</h1>
          <p className="text-muted-foreground flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-cyan" /> You have {trips.length} active global explorations.
          </p>
        </div>
        <div className="flex gap-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-cyan transition-colors" />
            <input 
              placeholder="Search trips..." 
              className="bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-3 text-sm w-64 focus:outline-none focus:ring-1 focus:ring-cyan/50 transition-all"
            />
          </div>
          <Button onClick={handleCreateTrip} className="rounded-2xl h-12 px-8 bg-cyan hover:bg-cyan/80 text-white font-bold gap-2 shadow-glow">
            <Plus className="h-5 w-5" /> New Trip
          </Button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-4 mb-8">
        {["All", "Upcoming", "Planning", "Past"].map((tab) => (
          <button 
            key={tab} 
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === tab ? "bg-cyan text-white shadow-glow" : "bg-white/5 text-muted-foreground hover:bg-white/10"}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Elite Trip Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map(i => <div key={i} className="h-[400px] rounded-[2.5rem] bg-white/5 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence>
            {filteredTrips.map((trip, i) => {
              const stopCount = trip.stops?.length || 0;
              const progress = Math.min(100, (stopCount / 5) * 100);
              const dateStr = new Date(trip.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
              
              return (
                <motion.div 
                  key={trip.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="group relative h-[460px] rounded-[2.5rem] bg-gradient-to-b from-white/[0.05] to-transparent border border-white/5 hover:border-cyan/30 transition-all overflow-hidden flex flex-col"
                >
                  {/* Image/Map Area */}
                  <div className="h-44 bg-white/[0.02] flex items-center justify-center relative overflow-hidden">
                    <div className="h-32 w-32 rounded-full bg-cyan/5 blur-3xl absolute animate-pulse" />
                    <MapPin className="h-12 w-12 text-cyan/20" />
                    <div className="absolute top-6 right-6 flex gap-2">
                      <button 
                        onClick={(e) => handleDeleteTrip(trip.id, e)}
                        className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:text-white"
                        title="Delete Journey"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {stopCount > 0 && (
                      <div className="absolute bottom-4 left-6 px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-[10px] font-bold text-cyan flex items-center gap-2">
                        <TrendingUp className="h-3 w-3" /> AI Optimized
                      </div>
                    )}
                  </div>

                  <div className="p-8 flex-1 flex flex-col">
                    {editingId === trip.id ? (
                      <div className="flex gap-2 mb-4">
                        <input 
                          autoFocus
                          aria-label="Trip title"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="bg-white/10 border border-cyan/30 rounded-xl px-4 py-2 text-xl font-bold w-full focus:outline-none"
                        />
                        <button onClick={() => handleUpdateTrip(trip.id)} className="p-3 rounded-xl bg-cyan text-white" title="Save"><Check className="h-4 w-4"/></button>
                        <button onClick={() => setEditingId(null)} className="p-3 rounded-xl bg-white/10" title="Cancel"><X className="h-4 w-4"/></button>
                      </div>
                    ) : (
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-2xl font-bold group-hover:text-cyan transition-colors truncate">{trip.title}</h3>
                        <button 
                          onClick={() => { setEditingId(trip.id); setEditTitle(trip.title); }}
                          className="p-2 text-muted-foreground hover:text-cyan transition-colors"
                          title="Edit Title"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-2 text-muted-foreground text-sm mb-6">
                      <Calendar className="h-4 w-4" />
                      <span>{dateStr}</span>
                      <span className="mx-2 opacity-30">•</span>
                      <span className="text-cyan font-semibold">{stopCount} {stopCount === 1 ? 'Stop' : 'Stops'}</span>
                    </div>

                    <div className="mt-auto space-y-6">
                      <div className="space-y-2">
                        <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                          <span className="text-muted-foreground">Planning Accuracy</span>
                          <span className="text-cyan">{Math.round(progress)}%</span>
                        </div>
                        <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                          {/* eslint-disable-next-line react/forbid-dom-props */}
                          <div className="h-full bg-gradient-to-r from-cyan to-violet transition-all duration-1000 rounded-full" style={{ width: `${progress}%` }} />
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <Button 
                          onClick={() => navigate(`/builder?id=${trip.id}`)}
                          className="flex-1 rounded-2xl h-12 bg-white/5 border border-white/10 text-sm font-bold hover:bg-white/10 hover:border-cyan/50 transition-all gap-2"
                        >
                          <Eye className="h-4 w-4" /> Open Builder
                        </Button>
                        <button className="h-12 w-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all" title="Share">
                          <Share2 className="h-4 w-4 text-muted-foreground" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
