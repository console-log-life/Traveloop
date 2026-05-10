import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Hotel, Plus, Trash2, ToggleLeft, ToggleRight, Loader2, Check, Search } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useUser } from "@clerk/clerk-react";

const inputCls = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-violet/50 transition-all";
const STAR_COLORS: Record<number, string> = { 1: "text-slate-400", 2: "text-slate-300", 3: "text-amber", 4: "text-amber", 5: "text-amber" };

export default function ProviderHotels() {
  const { user } = useUser();
  const [hotels, setHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [f, setF] = useState({
    hotelName: "", city: "", address: "", stars: "3",
    pricePerNight: "", amenities: "", availFrom: "", availTo: "", roomsLeft: "20"
  });

  useEffect(() => { fetchHotels(); }, []);

  const fetchHotels = async () => {
    setLoading(true);
    try { setHotels(await api.get("/admin/hotels")); }
    catch { toast.error("Failed to load hotels"); }
    finally { setLoading(false); }
  };

  const handleAdd = async () => {
    if (!f.hotelName || !f.city || !f.pricePerNight) { toast.error("Fill all required fields"); return; }
    setSaving(true);
    try {
      const created = await api.post("/admin/hotels", { ...f, providerId: user?.id, providerName: user?.fullName || "Provider" });
      setHotels(prev => [created, ...prev]);
      setF({ hotelName: "", city: "", address: "", stars: "3", pricePerNight: "", amenities: "", availFrom: "", availTo: "", roomsLeft: "20" });
      setShowForm(false);
      toast.success("Hotel listing published!");
    } catch { toast.error("Failed to save hotel"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this hotel listing?")) return;
    try { await api.delete(`/admin/hotels/${id}`); setHotels(prev => prev.filter(x => x.id !== id)); toast.success("Listing removed"); }
    catch { toast.error("Delete failed"); }
  };

  const handleToggle = async (id: string, current: boolean) => {
    try {
      await api.patch(`/admin/hotels/${id}`, { isActive: !current });
      setHotels(prev => prev.map(x => x.id === id ? { ...x, isActive: !current } : x));
      toast.success(current ? "Listing deactivated" : "Listing activated");
    } catch { toast.error("Failed to update"); }
  };

  const filtered = hotels.filter(h =>
    !search || h.hotelName.toLowerCase().includes(search.toLowerCase()) || h.city.toLowerCase().includes(search.toLowerCase())
  );

  const renderStars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);

  return (
    <div className="p-8 text-white min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3"><Hotel className="h-7 w-7 text-violet" /> Hotel Listings</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your hotel and accommodation properties</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search hotels..."
              className="bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none w-48 text-white placeholder:text-white/30" />
          </div>
          <Button onClick={() => setShowForm(v => !v)} className="rounded-xl bg-violet/10 border border-violet/20 text-violet hover:bg-violet/20 gap-2">
            <Plus className="h-4 w-4" /> Add Hotel
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="rounded-2xl border border-violet/20 bg-violet/5 p-5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-violet/70 mb-1">Total Properties</p>
          <p className="text-3xl font-bold text-violet">{hotels.length}</p>
        </div>
        <div className="rounded-2xl border border-emerald/20 bg-emerald/5 p-5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-emerald/70 mb-1">Active</p>
          <p className="text-3xl font-bold text-emerald">{hotels.filter(h => h.isActive).length}</p>
        </div>
        <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Avg. Price/Night</p>
          <p className="text-3xl font-bold">₹{hotels.length ? Math.round(hotels.reduce((a, h) => a + h.pricePerNight, 0) / hotels.length).toLocaleString() : 0}</p>
        </div>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="p-6 rounded-2xl border border-violet/20 bg-violet/5 space-y-4 mb-6">
            <p className="text-sm font-bold text-violet uppercase tracking-widest">New Hotel Listing</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <input className={inputCls} placeholder="Hotel Name *" value={f.hotelName} onChange={e => setF(x => ({ ...x, hotelName: e.target.value }))} />
              <input className={inputCls} placeholder="City *" value={f.city} onChange={e => setF(x => ({ ...x, city: e.target.value }))} />
              <input className={inputCls} placeholder="Address" value={f.address} onChange={e => setF(x => ({ ...x, address: e.target.value }))} />
              <input className={inputCls} type="number" placeholder="Price per Night (₹) *" value={f.pricePerNight} onChange={e => setF(x => ({ ...x, pricePerNight: e.target.value }))} />
              <select title="Stars" className={inputCls} value={f.stars} onChange={e => setF(x => ({ ...x, stars: e.target.value }))}>
                {[1,2,3,4,5].map(s => <option key={s} value={s}>{s} Star{s > 1 ? "s" : ""}</option>)}
              </select>
              <input className={inputCls} type="number" placeholder="Rooms Available" value={f.roomsLeft} onChange={e => setF(x => ({ ...x, roomsLeft: e.target.value }))} />
              <input className={inputCls} placeholder="Amenities (Pool, Spa, WiFi...)" value={f.amenities} onChange={e => setF(x => ({ ...x, amenities: e.target.value }))} />
              <input className={inputCls} type="date" value={f.availFrom} onChange={e => setF(x => ({ ...x, availFrom: e.target.value }))} />
              <input className={inputCls} type="date" value={f.availTo} onChange={e => setF(x => ({ ...x, availTo: e.target.value }))} />
            </div>
            <div className="flex gap-3">
              <Button onClick={handleAdd} disabled={saving} className="rounded-xl bg-violet hover:bg-violet/80 text-white gap-2 font-bold">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Publish Listing
              </Button>
              <Button variant="ghost" onClick={() => setShowForm(false)} className="rounded-xl">Cancel</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{[1,2,3].map(i => <div key={i} className="h-32 rounded-2xl bg-white/5 animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground">
          <Hotel className="h-16 w-16 mx-auto mb-4 opacity-10" />
          <p className="text-xl font-bold text-white/40 mb-2">{hotels.length === 0 ? "No hotel listings yet" : "No results found"}</p>
          <p className="text-sm">{hotels.length === 0 ? "Add your first property to start receiving bookings." : "Try adjusting your search."}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence>
            {filtered.map(h => (
              <motion.div key={h.id} initial={{ opacity: 0 }} animate={{ opacity: h.isActive ? 1 : 0.5 }} exit={{ opacity: 0 }}
                className="rounded-2xl border border-white/5 bg-white/[0.02] p-5 hover:border-violet/20 transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Hotel className="h-4 w-4 text-violet" />
                      <span className="font-bold">{h.hotelName}</span>
                      <span className={`text-sm ${STAR_COLORS[h.stars] || "text-amber"}`}>{renderStars(h.stars)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{h.city} · {h.address}</p>
                    {h.amenities && <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{h.amenities}</p>}
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-violet">₹{h.pricePerNight.toLocaleString()}</p>
                    <p className="text-[10px] text-muted-foreground">per night · {h.roomsLeft} rooms</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-2 border-t border-white/5">
                  <button onClick={() => handleToggle(h.id, h.isActive)} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-white transition-colors">
                    {h.isActive ? <ToggleRight className="h-4 w-4 text-emerald" /> : <ToggleLeft className="h-4 w-4" />}
                    {h.isActive ? "Active" : "Paused"}
                  </button>
                  <span className="text-white/10">·</span>
                  <span className="text-[10px] text-muted-foreground">{h.providerName}</span>
                  <button onClick={() => handleDelete(h.id)} title="Delete" className="ml-auto p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all">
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
