import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plane, Hotel, UtensilsCrossed, MapPin, TrendingUp, Plus, Database, Loader2, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";

export default function ProviderOverview() {
  const { user } = useUser();
  const [stats, setStats] = useState({ flights: 0, hotels: 0, restaurants: 0, attractions: 0 });
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [fl, ht, rs, at] = await Promise.all([
        api.get("/admin/flights"),
        api.get("/admin/hotels"),
        api.get("/admin/restaurants"),
        api.get("/admin/attractions"),
      ]);
      setStats({ flights: fl.length, hotels: ht.length, restaurants: rs.length, attractions: at.length });
    } catch {
      toast.error("Failed to load stats");
    } finally {
      setLoading(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const result = await api.post("/admin/seed", {});
      toast.success(`Demo data seeded: ${result.flights} flights, ${result.hotels} hotels, ${result.restaurants} restaurants, ${result.attractions} attractions`);
      await fetchStats();
    } catch {
      toast.error("Seed failed — data may already exist");
    } finally {
      setSeeding(false);
    }
  };

  const cards = [
    { label: "Flight Listings", value: stats.flights, icon: Plane, color: "text-blue-400", border: "border-blue-400/20", bg: "bg-blue-400/5", path: "/provider/flights" },
    { label: "Hotel Listings", value: stats.hotels, icon: Hotel, color: "text-violet", border: "border-violet/20", bg: "bg-violet/5", path: "/provider/hotels" },
    { label: "Restaurants", value: stats.restaurants, icon: UtensilsCrossed, color: "text-amber", border: "border-amber/20", bg: "bg-amber/5", path: "/provider/restaurants" },
    { label: "Attractions", value: stats.attractions, icon: MapPin, color: "text-emerald", border: "border-emerald/20", bg: "bg-emerald/5", path: "/provider/attractions" },
  ];

  const quickActions = [
    { label: "Add Flight", path: "/provider/flights", color: "bg-blue-400/10 border-blue-400/20 text-blue-400 hover:bg-blue-400/20" },
    { label: "Add Hotel", path: "/provider/hotels", color: "bg-violet/10 border-violet/20 text-violet hover:bg-violet/20" },
    { label: "Add Restaurant", path: "/provider/restaurants", color: "bg-amber/10 border-amber/20 text-amber hover:bg-amber/20" },
    { label: "Add Attraction", path: "/provider/attractions", color: "bg-emerald/10 border-emerald/20 text-emerald hover:bg-emerald/20" },
  ];

  return (
    <div className="p-10 text-white min-h-screen">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              Welcome, {user?.firstName || "Provider"}
            </h1>
            <p className="text-muted-foreground">
              Manage your travel listings and reach thousands of travelers on Traveloop.
            </p>
          </div>
          <Button
            onClick={handleSeed}
            disabled={seeding}
            variant="outline"
            className="rounded-2xl border-violet/30 text-violet gap-2 hover:bg-violet/10"
          >
            {seeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />}
            {seeding ? "Seeding..." : "Load Demo Data"}
          </Button>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {cards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Link to={card.path} className={`block rounded-[2rem] border ${card.border} ${card.bg} p-7 hover:scale-[1.02] transition-transform`}>
              <card.icon className={`h-7 w-7 ${card.color} mb-4`} />
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">{card.label}</p>
              {loading ? (
                <div className="h-10 w-20 bg-white/5 rounded-lg animate-pulse" />
              ) : (
                <p className={`text-5xl font-bold ${card.color}`}>{card.value}</p>
              )}
              <div className={`flex items-center gap-1 mt-2 text-xs ${card.color} opacity-60`}>
                <span>Manage</span>
                <ArrowRight className="h-3 w-3" />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="rounded-[2rem] border border-white/5 bg-white/[0.02] p-8 mb-8">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <Plus className="h-5 w-5 text-cyan" /> Quick Actions
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map(action => (
            <Link key={action.label} to={action.path}>
              <button className={`w-full py-4 px-6 rounded-2xl border text-sm font-bold transition-all flex items-center gap-2 justify-center ${action.color}`}>
                <Plus className="h-4 w-4" /> {action.label}
              </button>
            </Link>
          ))}
        </div>
      </div>

      {/* Tips */}
      <div className="rounded-[2rem] border border-white/5 bg-gradient-to-br from-violet/5 to-transparent p-8">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-violet" /> Provider Tips
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: "Complete listings get 3x more visibility", desc: "Fill in all fields including photos, amenities, and descriptions for higher placement." },
            { title: "Competitive pricing wins bookings", desc: "Check AI predictions in the Explore section to set competitive rates." },
            { title: "Keep availability up to date", desc: "Active listings with current availability show up higher in traveler searches." },
          ].map(tip => (
            <div key={tip.title} className="space-y-2">
              <p className="text-sm font-bold text-white">{tip.title}</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{tip.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
