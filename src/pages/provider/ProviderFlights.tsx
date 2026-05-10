import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plane, Plus, Trash2, ToggleLeft, ToggleRight, Loader2, Check, X, Search } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useUser } from "@clerk/clerk-react";

const CLASS_COLORS: Record<string, string> = {
  economy: "text-cyan border-cyan/20 bg-cyan/5",
  business: "text-violet border-violet/20 bg-violet/5",
  first: "text-amber border-amber/20 bg-amber/5",
};

const inputCls = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-blue-400/50 transition-all";

export default function ProviderFlights() {
  const { user } = useUser();
  const [flights, setFlights] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [f, setF] = useState({
    airline: "", flightNo: "", fromCity: "", toCity: "",
    departDate: "", departTime: "", arrivalTime: "",
    duration: "", price: "", travelClass: "economy", seatsLeft: "50"
  });

  useEffect(() => { fetchFlights(); }, []);

  const fetchFlights = async () => {
    setLoading(true);
    try {
      const data = await api.get("/admin/flights");
      setFlights(data);
    } catch { toast.error("Failed to load flights"); }
    finally { setLoading(false); }
  };

  const handleAdd = async () => {
    if (!f.airline || !f.fromCity || !f.toCity || !f.price) { toast.error("Fill all required fields"); return; }
    setSaving(true);
    try {
      const created = await api.post("/admin/flights", { ...f, providerId: user?.id, providerName: user?.fullName || "Provider" });
      setFlights(prev => [created, ...prev]);
      setF({ airline: "", flightNo: "", fromCity: "", toCity: "", departDate: "", departTime: "", arrivalTime: "", duration: "", price: "", travelClass: "economy", seatsLeft: "50" });
      setShowForm(false);
      toast.success("Flight listing published!");
    } catch { toast.error("Failed to save flight"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this flight listing?")) return;
    try {
      await api.delete(`/admin/flights/${id}`);
      setFlights(prev => prev.filter(x => x.id !== id));
      toast.success("Listing removed");
    } catch { toast.error("Delete failed"); }
  };

  const handleToggle = async (id: string, current: boolean) => {
    try {
      await api.patch(`/admin/flights/${id}`, { isActive: !current });
      setFlights(prev => prev.map(x => x.id === id ? { ...x, isActive: !current } : x));
      toast.success(current ? "Listing deactivated" : "Listing activated");
    } catch { toast.error("Failed to update"); }
  };

  const filtered = flights.filter(fl =>
    !search || fl.airline.toLowerCase().includes(search.toLowerCase()) ||
    fl.fromCity.toLowerCase().includes(search.toLowerCase()) ||
    fl.toCity.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8 text-white min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Plane className="h-7 w-7 text-blue-400" /> Flight Listings
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Publish and manage your flight routes</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search flights..."
              className="bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400/50 w-48 text-white placeholder:text-white/30" />
          </div>
          <Button onClick={() => setShowForm(v => !v)} className="rounded-xl bg-blue-400/10 border border-blue-400/20 text-blue-400 hover:bg-blue-400/20 gap-2">
            <Plus className="h-4 w-4" /> Add Flight
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="rounded-2xl border border-blue-400/20 bg-blue-400/5 p-5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-blue-400/70 mb-1">Total Listings</p>
          <p className="text-3xl font-bold text-blue-400">{flights.length}</p>
        </div>
        <div className="rounded-2xl border border-emerald/20 bg-emerald/5 p-5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-emerald/70 mb-1">Active</p>
          <p className="text-3xl font-bold text-emerald">{flights.filter(f => f.isActive).length}</p>
        </div>
        <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Paused</p>
          <p className="text-3xl font-bold">{flights.filter(f => !f.isActive).length}</p>
        </div>
      </div>

      {/* Add Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="p-6 rounded-2xl border border-blue-400/20 bg-blue-400/5 space-y-4 mb-6">
            <p className="text-sm font-bold text-blue-400 uppercase tracking-widest">New Flight Listing</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <input className={inputCls} placeholder="Airline *" value={f.airline} onChange={e => setF(x => ({ ...x, airline: e.target.value }))} />
              <input className={inputCls} placeholder="Flight No." value={f.flightNo} onChange={e => setF(x => ({ ...x, flightNo: e.target.value }))} />
              <input className={inputCls} placeholder="From City *" value={f.fromCity} onChange={e => setF(x => ({ ...x, fromCity: e.target.value }))} />
              <input className={inputCls} placeholder="To City *" value={f.toCity} onChange={e => setF(x => ({ ...x, toCity: e.target.value }))} />
              <input className={inputCls} type="date" value={f.departDate} onChange={e => setF(x => ({ ...x, departDate: e.target.value }))} />
              <input className={inputCls} placeholder="Depart Time (06:30)" value={f.departTime} onChange={e => setF(x => ({ ...x, departTime: e.target.value }))} />
              <input className={inputCls} placeholder="Arrival Time" value={f.arrivalTime} onChange={e => setF(x => ({ ...x, arrivalTime: e.target.value }))} />
              <input className={inputCls} placeholder="Duration (2h 15m)" value={f.duration} onChange={e => setF(x => ({ ...x, duration: e.target.value }))} />
              <input className={inputCls} type="number" placeholder="Price (₹) *" value={f.price} onChange={e => setF(x => ({ ...x, price: e.target.value }))} />
              <input className={inputCls} type="number" placeholder="Seats Available" value={f.seatsLeft} onChange={e => setF(x => ({ ...x, seatsLeft: e.target.value }))} />
              <select title="Travel class" className={inputCls} value={f.travelClass} onChange={e => setF(x => ({ ...x, travelClass: e.target.value }))}>
                <option value="economy">Economy</option>
                <option value="business">Business</option>
                <option value="first">First Class</option>
              </select>
            </div>
            <div className="flex gap-3">
              <Button onClick={handleAdd} disabled={saving} className="rounded-xl bg-blue-400 hover:bg-blue-400/80 text-white gap-2 font-bold">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Publish Listing
              </Button>
              <Button variant="ghost" onClick={() => setShowForm(false)} className="rounded-xl">Cancel</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Flights List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-32 rounded-2xl bg-white/5 animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground">
          <Plane className="h-16 w-16 mx-auto mb-4 opacity-10" />
          <p className="text-xl font-bold text-white/40 mb-2">{flights.length === 0 ? "No flight listings yet" : "No results found"}</p>
          <p className="text-sm">{flights.length === 0 ? "Click 'Add Flight' to create your first listing." : "Try adjusting your search."}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence>
            {filtered.map(fl => (
              <motion.div key={fl.id} initial={{ opacity: 0 }} animate={{ opacity: fl.isActive ? 1 : 0.5 }} exit={{ opacity: 0 }}
                className="rounded-2xl border border-white/5 bg-white/[0.02] p-5 hover:border-blue-400/20 transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Plane className="h-4 w-4 text-blue-400" />
                      <span className="font-bold">{fl.airline}</span>
                      <span className="text-xs text-muted-foreground">{fl.flightNo}</span>
                      <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border ${CLASS_COLORS[fl.class] || CLASS_COLORS.economy}`}>{fl.class}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{fl.fromCity} → {fl.toCity} · {fl.departDate}</p>
                    <p className="text-xs text-muted-foreground">{fl.departTime} → {fl.arrivalTime} · {fl.duration}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-blue-400">₹{fl.price.toLocaleString()}</p>
                    <p className="text-[10px] text-muted-foreground">{fl.seatsLeft} seats left</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-2 border-t border-white/5">
                  <button onClick={() => handleToggle(fl.id, fl.isActive)} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-white transition-colors">
                    {fl.isActive ? <ToggleRight className="h-4 w-4 text-emerald" /> : <ToggleLeft className="h-4 w-4" />}
                    {fl.isActive ? "Active" : "Paused"}
                  </button>
                  <span className="text-white/10">·</span>
                  <span className="text-[10px] text-muted-foreground">{fl.providerName}</span>
                  <button onClick={() => handleDelete(fl.id)} title="Delete" className="ml-auto p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all">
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
