import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, MapPin, Star, Clock, Filter, UtensilsCrossed, Search, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { toast } from "sonner";

type Tab = "attractions" | "restaurants";

const CATEGORY_COLORS: Record<string, string> = {
  Museum: "bg-blue-400/10 text-blue-400 border-blue-400/20",
  Monument: "bg-violet/10 text-violet border-violet/20",
  Nature: "bg-emerald/10 text-emerald border-emerald/20",
  Adventure: "bg-orange-400/10 text-orange-400 border-orange-400/20",
  Heritage: "bg-amber/10 text-amber border-amber/20",
  Art: "bg-pink-400/10 text-pink-400 border-pink-400/20",
  Beach: "bg-cyan/10 text-cyan border-cyan/20",
  General: "bg-white/5 text-muted-foreground border-white/10",
};

const PRICE_LABELS = ["", "Budget ₹", "Moderate ₹₹", "Upscale ₹₹₹", "Fine Dining ₹₹₹₹"];
const PRICE_COLORS = ["", "text-emerald", "text-cyan", "text-violet", "text-amber"];

// Fallback curated activities when database is empty
const FALLBACK_ATTRACTIONS = [
  { id: "f1", name: "Shibuya Sky Night View", city: "Tokyo", category: "Viewpoint", ticketPrice: 2200, rating: 4.9, duration: "2-3 hours" },
  { id: "f2", name: "Louvre Museum Full Tour", city: "Paris", category: "Museum", ticketPrice: 4500, rating: 4.8, duration: "4-5 hours" },
  { id: "f3", name: "Bali Jungle Swing", city: "Bali", category: "Adventure", ticketPrice: 1200, rating: 4.7, duration: "1-2 hours" },
  { id: "f4", name: "Taj Mahal Sunrise Visit", city: "Agra", category: "Monument", ticketPrice: 1300, rating: 5.0, duration: "3-4 hours" },
  { id: "f5", name: "Santorini Caldera View", city: "Santorini", category: "Viewpoint", ticketPrice: 0, rating: 4.9, duration: "2 hours" },
  { id: "f6", name: "Safari at Masai Mara", city: "Kenya", category: "Nature", ticketPrice: 12000, rating: 5.0, duration: "Full day" },
  { id: "f7", name: "Colosseum Underground", city: "Rome", category: "Heritage", ticketPrice: 3800, rating: 4.8, duration: "2-3 hours" },
  { id: "f8", name: "Tokyo Tsukiji Market Walk", city: "Tokyo", category: "General", ticketPrice: 0, rating: 4.6, duration: "2 hours" },
];

const FALLBACK_RESTAURANTS = [
  { id: "r1", name: "Sukiyabashi Jiro", city: "Tokyo", cuisine: "Omakase Sushi", priceLevel: 4, rating: 4.9, address: "Ginza" },
  { id: "r2", name: "Le Jules Verne", city: "Paris", cuisine: "French Haute Cuisine", priceLevel: 4, rating: 4.7, address: "Eiffel Tower" },
  { id: "r3", name: "Warung Ibu Oka", city: "Bali", cuisine: "Balinese", priceLevel: 1, rating: 4.8, address: "Ubud" },
  { id: "r4", name: "Trishna", city: "Mumbai", cuisine: "Coastal Seafood", priceLevel: 3, rating: 4.8, address: "Fort, CST Area" },
  { id: "r5", name: "Boragó", city: "Santiago", cuisine: "Modern Chilean", priceLevel: 4, rating: 4.9, address: "Vitacura" },
  { id: "r6", name: "Noma", city: "Copenhagen", cuisine: "New Nordic", priceLevel: 4, rating: 5.0, address: "Christianshavn" },
  { id: "r7", name: "The Bombay Canteen", city: "Mumbai", cuisine: "Modern Indian", priceLevel: 3, rating: 4.8, address: "Lower Parel" },
  { id: "r8", name: "Bademiya", city: "Mumbai", cuisine: "Mughlai Street Food", priceLevel: 1, rating: 4.5, address: "Colaba" },
];

export default function ActivitiesPage() {
  const [tab, setTab] = useState<Tab>("attractions");
  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("All");
  const [attractions, setAttractions] = useState<any[]>([]);
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [att, rest] = await Promise.all([api.get("/attractions"), api.get("/restaurants")]);
      setAttractions(att.length > 0 ? att : FALLBACK_ATTRACTIONS);
      setRestaurants(rest.length > 0 ? rest : FALLBACK_RESTAURANTS);
    } catch {
      setAttractions(FALLBACK_ATTRACTIONS);
      setRestaurants(FALLBACK_RESTAURANTS);
    }
    setLoading(false);
  };

  const data = tab === "attractions" ? attractions : restaurants;

  const cities = ["All", ...Array.from(new Set(data.map(d => d.city))).sort()];

  const filtered = data.filter(item => {
    const matchSearch = !search || item.name.toLowerCase().includes(search.toLowerCase()) || item.city.toLowerCase().includes(search.toLowerCase());
    const matchCity = cityFilter === "All" || item.city === cityFilter;
    return matchSearch && matchCity;
  });

  return (
    <div className="p-6 md:p-10 text-white min-h-screen bg-background">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-display font-bold tracking-tight mb-2 flex items-center gap-3">
              <Sparkles className="text-cyan h-8 w-8" /> Curated Experiences
            </h1>
            <p className="text-muted-foreground">AI-recommended activities and dining from around the world.</p>
          </div>
          <Button onClick={fetchData} variant="outline" className="rounded-2xl border-white/10 gap-2 self-start md:self-auto">
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
        </div>
      </motion.div>

      {/* Tabs + Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex gap-2">
          <button
            onClick={() => { setTab("attractions"); setCityFilter("All"); }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${tab === "attractions" ? "bg-cyan text-white shadow-lg shadow-cyan/20" : "bg-white/5 text-muted-foreground hover:bg-white/10"}`}
          >
            <MapPin className="h-4 w-4" /> Attractions
          </button>
          <button
            onClick={() => { setTab("restaurants"); setCityFilter("All"); }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${tab === "restaurants" ? "bg-violet text-white" : "bg-white/5 text-muted-foreground hover:bg-white/10"}`}
          >
            <UtensilsCrossed className="h-4 w-4" /> Dining
          </button>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search..."
              className="bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-cyan/50 w-44 text-white placeholder:text-white/30"
            />
          </div>
          <select
            title="Filter by city"
            value={cityFilter}
            onChange={e => setCityFilter(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none text-white"
          >
            {cities.map(c => <option key={c} value={c} className="bg-[#12131A]">{c}</option>)}
          </select>
        </div>
      </div>

      {/* Stats bar */}
      <div className="flex items-center gap-6 mb-6 text-sm text-muted-foreground">
        <span><span className="text-white font-bold">{filtered.length}</span> results</span>
        {search && <button onClick={() => setSearch("")} className="text-cyan hover:underline text-xs">Clear search</button>}
        {cityFilter !== "All" && <button onClick={() => setCityFilter("All")} className="text-cyan hover:underline text-xs">Clear city filter</button>}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-cyan" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground">
          <Sparkles className="h-16 w-16 mx-auto mb-4 opacity-10" />
          <p className="text-xl font-bold text-white/30">No results found</p>
          <p className="text-sm mt-1">Try a different search or clear filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((item, i) => (
              <motion.div
                key={item.id || i}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.04 }}
                className="group rounded-[2rem] border border-white/5 bg-white/[0.02] hover:border-cyan/30 hover:bg-white/[0.04] transition-all overflow-hidden flex flex-col"
              >
                {/* Card top */}
                <div className="h-36 bg-gradient-to-br from-cyan/5 to-violet/5 flex items-center justify-center relative">
                  <div className="h-20 w-20 rounded-full bg-cyan/5 blur-2xl absolute" />
                  {tab === "restaurants"
                    ? <UtensilsCrossed className="h-12 w-12 text-violet/20" />
                    : <MapPin className="h-12 w-12 text-cyan/20" />
                  }
                  <div className="absolute top-4 right-4 flex items-center gap-1 bg-black/40 backdrop-blur px-2.5 py-1 rounded-xl">
                    <Star className="h-3 w-3 fill-amber text-amber" />
                    <span className="text-xs font-bold text-amber">{item.rating?.toFixed(1)}</span>
                  </div>
                  {tab === "attractions" && item.category && (
                    <div className={`absolute bottom-4 left-4 text-[9px] font-bold uppercase px-2 py-1 rounded-full border ${CATEGORY_COLORS[item.category] || CATEGORY_COLORS.General}`}>
                      {item.category}
                    </div>
                  )}
                </div>

                {/* Card body */}
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="text-base font-bold mb-1 group-hover:text-cyan transition-colors line-clamp-2 leading-tight">{item.name}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-3">
                    <MapPin className="h-3 w-3 shrink-0" /> {item.city}
                    {item.address && <> · <span className="truncate">{item.address}</span></>}
                  </div>

                  {tab === "restaurants" ? (
                    <div className="mt-auto flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">{item.cuisine}</span>
                      <span className={`text-xs font-bold ${PRICE_COLORS[item.priceLevel] || "text-cyan"}`}>
                        {PRICE_LABELS[item.priceLevel]}
                      </span>
                    </div>
                  ) : (
                    <div className="mt-auto flex items-center justify-between">
                      <span className={`text-sm font-bold ${item.ticketPrice === 0 ? "text-emerald" : "text-cyan"}`}>
                        {item.ticketPrice === 0 ? "Free Entry" : `₹${item.ticketPrice.toLocaleString()}`}
                      </span>
                      {item.duration && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" /> {item.duration}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
