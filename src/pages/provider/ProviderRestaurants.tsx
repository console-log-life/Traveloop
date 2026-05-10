import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UtensilsCrossed, Plus, Trash2, Loader2, Check, Search, Star } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useUser } from "@clerk/clerk-react";

const inputCls = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-amber/50 transition-all";

export default function ProviderRestaurants() {
  const { user } = useUser();
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [f, setF] = useState({ name: "", city: "", cuisine: "", priceLevel: "2", rating: "4.0", address: "" });

  useEffect(() => { fetchData(); }, []);
  const fetchData = async () => {
    setLoading(true);
    try { setRestaurants(await api.get("/admin/restaurants")); }
    catch { toast.error("Failed to load restaurants"); }
    finally { setLoading(false); }
  };

  const handleAdd = async () => {
    if (!f.name || !f.city) { toast.error("Name and city required"); return; }
    setSaving(true);
    try {
      const created = await api.post("/admin/restaurants", { ...f, providerId: user?.id, providerName: user?.fullName || "Provider" });
      setRestaurants(prev => [created, ...prev]);
      setF({ name: "", city: "", cuisine: "", priceLevel: "2", rating: "4.0", address: "" });
      setShowForm(false);
      toast.success("Restaurant listed!");
    } catch { toast.error("Failed to save"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this restaurant?")) return;
    try { await api.delete(`/admin/restaurants/${id}`); setRestaurants(prev => prev.filter(x => x.id !== id)); toast.success("Removed"); }
    catch { toast.error("Delete failed"); }
  };

  const filtered = restaurants.filter(r =>
    !search || r.name.toLowerCase().includes(search.toLowerCase()) || r.city.toLowerCase().includes(search.toLowerCase())
  );

  const PRICE_LABELS = ["", "Budget", "Moderate", "Upscale", "Fine Dining"];
  const PRICE_COLORS = ["", "text-emerald", "text-cyan", "text-violet", "text-amber"];

  return (
    <div className="p-8 text-white min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3"><UtensilsCrossed className="h-7 w-7 text-amber" /> Restaurant Listings</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your dining and food service listings</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search restaurants..."
              className="bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm w-48 text-white placeholder:text-white/30 focus:outline-none" />
          </div>
          <Button onClick={() => setShowForm(v => !v)} className="rounded-xl bg-amber/10 border border-amber/20 text-amber hover:bg-amber/20 gap-2">
            <Plus className="h-4 w-4" /> Add Restaurant
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="p-6 rounded-2xl border border-amber/20 bg-amber/5 space-y-4 mb-6">
            <p className="text-sm font-bold text-amber uppercase tracking-widest">New Restaurant Listing</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <input className={inputCls} placeholder="Restaurant Name *" value={f.name} onChange={e => setF(x => ({ ...x, name: e.target.value }))} />
              <input className={inputCls} placeholder="City *" value={f.city} onChange={e => setF(x => ({ ...x, city: e.target.value }))} />
              <input className={inputCls} placeholder="Address" value={f.address} onChange={e => setF(x => ({ ...x, address: e.target.value }))} />
              <input className={inputCls} placeholder="Cuisine (Italian, Indian...)" value={f.cuisine} onChange={e => setF(x => ({ ...x, cuisine: e.target.value }))} />
              <select title="Price Level" className={inputCls} value={f.priceLevel} onChange={e => setF(x => ({ ...x, priceLevel: e.target.value }))}>
                <option value="1">$ Budget</option>
                <option value="2">$$ Moderate</option>
                <option value="3">$$$ Upscale</option>
                <option value="4">$$$$ Fine Dining</option>
              </select>
              <input className={inputCls} type="number" min="1" max="5" step="0.1" placeholder="Rating (1-5)" value={f.rating} onChange={e => setF(x => ({ ...x, rating: e.target.value }))} />
            </div>
            <div className="flex gap-3">
              <Button onClick={handleAdd} disabled={saving} className="rounded-xl bg-amber hover:bg-amber/80 text-black gap-2 font-bold">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Publish
              </Button>
              <Button variant="ghost" onClick={() => setShowForm(false)} className="rounded-xl">Cancel</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{[1,2,3].map(i => <div key={i} className="h-28 rounded-2xl bg-white/5 animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground">
          <UtensilsCrossed className="h-16 w-16 mx-auto mb-4 opacity-10" />
          <p className="text-xl font-bold text-white/40 mb-2">{restaurants.length === 0 ? "No restaurants listed" : "No results found"}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence>
            {filtered.map(r => (
              <motion.div key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="rounded-2xl border border-white/5 bg-white/[0.02] p-5 hover:border-amber/20 transition-all">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <UtensilsCrossed className="h-4 w-4 text-amber" />
                      <span className="font-bold">{r.name}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{r.city} · {r.address}</p>
                    <p className="text-xs text-muted-foreground">{r.cuisine}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 justify-end mb-1">
                      <Star className="h-3.5 w-3.5 text-amber fill-amber" />
                      <span className="font-bold text-amber">{r.rating.toFixed(1)}</span>
                    </div>
                    <span className={`text-xs font-bold ${PRICE_COLORS[r.priceLevel] || "text-cyan"}`}>{PRICE_LABELS[r.priceLevel]}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-2 border-t border-white/5">
                  <span className="text-[10px] text-muted-foreground">{r.providerName}</span>
                  <button onClick={() => handleDelete(r.id)} title="Delete" className="ml-auto p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
