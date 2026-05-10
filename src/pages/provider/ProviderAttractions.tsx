import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Plus, Trash2, Loader2, Check, Search, Star, Clock } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useUser } from "@clerk/clerk-react";

const inputCls = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-emerald/50 transition-all";

const CATEGORIES = ["Museum", "Monument", "Nature", "Adventure", "Heritage", "Art", "Theme Park", "Beach", "Viewpoint", "Shopping", "General"];

export default function ProviderAttractions() {
  const { user } = useUser();
  const [attractions, setAttractions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [f, setF] = useState({ name: "", city: "", category: "General", ticketPrice: "0", rating: "4.5", duration: "" });

  useEffect(() => { fetchData(); }, []);
  const fetchData = async () => {
    setLoading(true);
    try { setAttractions(await api.get("/admin/attractions")); }
    catch { toast.error("Failed to load attractions"); }
    finally { setLoading(false); }
  };

  const handleAdd = async () => {
    if (!f.name || !f.city) { toast.error("Name and city required"); return; }
    setSaving(true);
    try {
      const created = await api.post("/admin/attractions", { ...f, providerId: user?.id, providerName: user?.fullName || "Provider" });
      setAttractions(prev => [created, ...prev]);
      setF({ name: "", city: "", category: "General", ticketPrice: "0", rating: "4.5", duration: "" });
      setShowForm(false);
      toast.success("Attraction listed!");
    } catch { toast.error("Failed to save"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this attraction?")) return;
    try { await api.delete(`/admin/attractions/${id}`); setAttractions(prev => prev.filter(x => x.id !== id)); toast.success("Removed"); }
    catch { toast.error("Delete failed"); }
  };

  const filtered = attractions.filter(a =>
    !search || a.name.toLowerCase().includes(search.toLowerCase()) || a.city.toLowerCase().includes(search.toLowerCase())
  );

  const CATEGORY_COLORS: Record<string, string> = {
    Museum: "text-blue-400", Monument: "text-violet", Nature: "text-emerald",
    Adventure: "text-orange-400", Heritage: "text-amber", Art: "text-pink-400",
    Beach: "text-cyan", General: "text-slate-400"
  };

  return (
    <div className="p-8 text-white min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3"><MapPin className="h-7 w-7 text-emerald" /> Attraction Listings</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your attractions, experiences, and tours</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search attractions..."
              className="bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm w-48 text-white placeholder:text-white/30 focus:outline-none" />
          </div>
          <Button onClick={() => setShowForm(v => !v)} className="rounded-xl bg-emerald/10 border border-emerald/20 text-emerald hover:bg-emerald/20 gap-2">
            <Plus className="h-4 w-4" /> Add Attraction
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="p-6 rounded-2xl border border-emerald/20 bg-emerald/5 space-y-4 mb-6">
            <p className="text-sm font-bold text-emerald uppercase tracking-widest">New Attraction Listing</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <input className={inputCls} placeholder="Attraction Name *" value={f.name} onChange={e => setF(x => ({ ...x, name: e.target.value }))} />
              <input className={inputCls} placeholder="City *" value={f.city} onChange={e => setF(x => ({ ...x, city: e.target.value }))} />
              <select title="Category" className={inputCls} value={f.category} onChange={e => setF(x => ({ ...x, category: e.target.value }))}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <input className={inputCls} type="number" placeholder="Ticket Price (₹, 0 = free)" value={f.ticketPrice} onChange={e => setF(x => ({ ...x, ticketPrice: e.target.value }))} />
              <input className={inputCls} type="number" min="1" max="5" step="0.1" placeholder="Rating (1-5)" value={f.rating} onChange={e => setF(x => ({ ...x, rating: e.target.value }))} />
              <input className={inputCls} placeholder="Duration (e.g. 2-3 hours)" value={f.duration} onChange={e => setF(x => ({ ...x, duration: e.target.value }))} />
            </div>
            <div className="flex gap-3">
              <Button onClick={handleAdd} disabled={saving} className="rounded-xl bg-emerald hover:bg-emerald/80 text-black gap-2 font-bold">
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
          <MapPin className="h-16 w-16 mx-auto mb-4 opacity-10" />
          <p className="text-xl font-bold text-white/40 mb-2">{attractions.length === 0 ? "No attractions listed" : "No results found"}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence>
            {filtered.map(a => (
              <motion.div key={a.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="rounded-2xl border border-white/5 bg-white/[0.02] p-5 hover:border-emerald/20 transition-all">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <MapPin className="h-4 w-4 text-emerald" />
                      <span className="font-bold">{a.name}</span>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-white/5 border border-white/10 ${CATEGORY_COLORS[a.category] || "text-slate-400"}`}>{a.category}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{a.city}</p>
                    {a.duration && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                        <Clock className="h-3 w-3" /> {a.duration}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 justify-end mb-1">
                      <Star className="h-3.5 w-3.5 text-amber fill-amber" />
                      <span className="font-bold text-amber">{a.rating.toFixed(1)}</span>
                    </div>
                    <p className="text-sm font-bold text-emerald">{a.ticketPrice === 0 ? "Free Entry" : `₹${a.ticketPrice}`}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-2 border-t border-white/5">
                  <span className="text-[10px] text-muted-foreground">{a.providerName}</span>
                  <button onClick={() => handleDelete(a.id)} title="Delete" className="ml-auto p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all">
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
