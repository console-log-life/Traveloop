import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plane, Hotel, Plus, Trash2, Check, X, Loader2,
  Users, ToggleLeft, ToggleRight, AlertCircle, Database, Sparkles
} from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useUser } from "@clerk/clerk-react";

const CLASS_COLORS: Record<string, string> = {
  economy: "text-cyan border-cyan/20 bg-cyan/5",
  business: "text-violet border-violet/20 bg-violet/5",
  first: "text-amber border-amber/20 bg-amber/5",
};

const STARS: Record<number, string> = { 1: "★", 2: "★★", 3: "★★★", 4: "★★★★", 5: "★★★★★" };

export default function AdminPage() {
  const { user } = useUser();
  const [tab, setTab] = useState<"flights" | "hotels">("flights");
  const [flights, setFlights] = useState<any[]>([]);
  const [hotels, setHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFlightForm, setShowFlightForm] = useState(false);
  const [showHotelForm, setShowHotelForm] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [saving, setSaving] = useState(false);

  // Flight form state
  const [f, setF] = useState({ airline: "", flightNo: "", fromCity: "", toCity: "", departDate: "", departTime: "", arrivalTime: "", duration: "", price: "", travelClass: "economy", seatsLeft: "50" });

  // Hotel form state
  const [h, setH] = useState({ hotelName: "", city: "", address: "", stars: "3", pricePerNight: "", amenities: "", availFrom: "", availTo: "", roomsLeft: "20" });

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [fl, ht] = await Promise.all([api.get("/admin/flights"), api.get("/admin/hotels")]);
      setFlights(fl);
      setHotels(ht);
    } catch { toast.error("Failed to load listings"); }
    finally { setLoading(false); }
  };

  const handleSeedDemo = async () => {
    setSeeding(true);
    try {
      const result = await api.post("/admin/seed", {});
      toast.success(`Seeded ${result.flights} flights + ${result.hotels} hotels`);
      await fetchAll();
    } catch (e: any) {
      toast.error("Seed failed — data may already exist");
    } finally { setSeeding(false); }
  };

  const handleAddFlight = async () => {
    if (!f.airline || !f.fromCity || !f.toCity || !f.price) { toast.error("Fill all required fields"); return; }
    setSaving(true);
    try {
      const created = await api.post("/admin/flights", { ...f, providerId: user?.id, providerName: user?.fullName || "Admin" });
      setFlights(prev => [created, ...prev]);
      setF({ airline: "", flightNo: "", fromCity: "", toCity: "", departDate: "", departTime: "", arrivalTime: "", duration: "", price: "", travelClass: "economy", seatsLeft: "50" });
      setShowFlightForm(false);
      toast.success("Flight listing created!");
    } catch { toast.error("Failed to save flight"); }
    finally { setSaving(false); }
  };

  const handleAddHotel = async () => {
    if (!h.hotelName || !h.city || !h.pricePerNight) { toast.error("Fill all required fields"); return; }
    setSaving(true);
    try {
      const created = await api.post("/admin/hotels", { ...h, providerId: user?.id, providerName: user?.fullName || "Admin" });
      setHotels(prev => [created, ...prev]);
      setH({ hotelName: "", city: "", address: "", stars: "3", pricePerNight: "", amenities: "", availFrom: "", availTo: "", roomsLeft: "20" });
      setShowHotelForm(false);
      toast.success("Hotel listing created!");
    } catch { toast.error("Failed to save hotel"); }
    finally { setSaving(false); }
  };

  const handleDeleteFlight = async (id: string) => {
    try {
      await api.delete(`/admin/flights/${id}`);
      setFlights(prev => prev.filter(x => x.id !== id));
      toast.success("Listing removed");
    } catch { toast.error("Delete failed"); }
  };

  const handleDeleteHotel = async (id: string) => {
    try {
      await api.delete(`/admin/hotels/${id}`);
      setHotels(prev => prev.filter(x => x.id !== id));
      toast.success("Listing removed");
    } catch { toast.error("Delete failed"); }
  };

  const toggleFlight = async (id: string, current: boolean) => {
    await api.patch(`/admin/flights/${id}`, { isActive: !current });
    setFlights(prev => prev.map(x => x.id === id ? { ...x, isActive: !current } : x));
  };

  const inputCls = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-cyan";

  return (
    <div className="p-8 text-white min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Admin: Marketplace</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage flight and hotel listings visible to travelers</p>
        </div>
        <Button onClick={handleSeedDemo} disabled={seeding} variant="outline" className="rounded-2xl border-violet/30 text-violet gap-2 hover:bg-violet/10">
          {seeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />}
          {seeding ? "Seeding..." : "Seed Demo Data"}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="rounded-2xl border border-cyan/20 bg-cyan/5 p-5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-cyan/70 mb-1">Active Flights</p>
          <p className="text-3xl font-bold text-cyan">{flights.filter(f => f.isActive).length}</p>
        </div>
        <div className="rounded-2xl border border-violet/20 bg-violet/5 p-5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-violet/70 mb-1">Hotel Listings</p>
          <p className="text-3xl font-bold text-violet">{hotels.filter(h => h.isActive).length}</p>
        </div>
        <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">AI Dataset</p>
          <p className="text-3xl font-bold text-emerald">10,000</p>
        </div>
      </div>

      {/* Tab selector */}
      <div className="flex gap-3 mb-6">
        <button onClick={() => setTab("flights")} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${tab === "flights" ? "bg-cyan text-white" : "bg-white/5 text-muted-foreground hover:bg-white/10"}`}>
          <Plane className="h-4 w-4" /> Flights ({flights.length})
        </button>
        <button onClick={() => setTab("hotels")} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${tab === "hotels" ? "bg-violet text-white" : "bg-white/5 text-muted-foreground hover:bg-white/10"}`}>
          <Hotel className="h-4 w-4" /> Hotels ({hotels.length})
        </button>
      </div>

      {/* ── FLIGHTS TAB ── */}
      {tab === "flights" && (
        <div className="space-y-4">
          <Button onClick={() => setShowFlightForm(v => !v)} className="rounded-2xl bg-cyan/10 border border-cyan/20 text-cyan hover:bg-cyan/20 gap-2">
            <Plus className="h-4 w-4" /> Add Flight Listing
          </Button>

          <AnimatePresence>
            {showFlightForm && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="p-6 rounded-2xl border border-cyan/20 bg-cyan/5 space-y-4">
                <p className="text-sm font-bold text-cyan uppercase tracking-widest">New Flight Listing</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <input className={inputCls} placeholder="Airline *" value={f.airline} onChange={e => setF(x => ({ ...x, airline: e.target.value }))} />
                  <input className={inputCls} placeholder="Flight No." value={f.flightNo} onChange={e => setF(x => ({ ...x, flightNo: e.target.value }))} />
                  <input className={inputCls} placeholder="From City *" value={f.fromCity} onChange={e => setF(x => ({ ...x, fromCity: e.target.value }))} />
                  <input className={inputCls} placeholder="To City *" value={f.toCity} onChange={e => setF(x => ({ ...x, toCity: e.target.value }))} />
                  <input className={inputCls} type="date" placeholder="Depart Date" value={f.departDate} onChange={e => setF(x => ({ ...x, departDate: e.target.value }))} />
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
                  <Button onClick={handleAddFlight} disabled={saving} className="rounded-xl bg-cyan hover:bg-cyan/80 gap-2 font-bold">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Publish Listing
                  </Button>
                  <Button variant="ghost" onClick={() => setShowFlightForm(false)} className="rounded-xl">Cancel</Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3].map(i => <div key={i} className="h-24 rounded-2xl bg-white/5 animate-pulse" />)}
            </div>
          ) : flights.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <Plane className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p>No flight listings yet. Seed demo data or add one manually.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {flights.map(fl => (
                <div key={fl.id} className={`rounded-2xl border p-5 flex flex-col gap-3 transition-all ${fl.isActive ? "border-white/5 bg-white/[0.02]" : "border-white/[0.03] bg-white/[0.01] opacity-50"}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Plane className="h-4 w-4 text-cyan" />
                        <span className="font-bold">{fl.airline}</span>
                        <span className="text-xs text-muted-foreground">{fl.flightNo}</span>
                        <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border ${CLASS_COLORS[fl.class]}`}>{fl.class}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">{fl.fromCity} → {fl.toCity} · {fl.departDate}</p>
                      <p className="text-xs text-muted-foreground">{fl.departTime} → {fl.arrivalTime} · {fl.duration}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-cyan">₹{fl.price.toLocaleString()}</p>
                      <p className="text-[10px] text-muted-foreground">{fl.seatsLeft} seats left</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <button onClick={() => toggleFlight(fl.id, fl.isActive)} title="Toggle active" className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-white transition-colors">
                      {fl.isActive ? <ToggleRight className="h-4 w-4 text-emerald" /> : <ToggleLeft className="h-4 w-4" />}
                      {fl.isActive ? "Active" : "Inactive"}
                    </button>
                    <span className="text-white/10">·</span>
                    <span className="text-[10px] text-muted-foreground">by {fl.providerName}</span>
                    <button onClick={() => handleDeleteFlight(fl.id)} title="Delete listing" className="ml-auto p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── HOTELS TAB ── */}
      {tab === "hotels" && (
        <div className="space-y-4">
          <Button onClick={() => setShowHotelForm(v => !v)} className="rounded-2xl bg-violet/10 border border-violet/20 text-violet hover:bg-violet/20 gap-2">
            <Plus className="h-4 w-4" /> Add Hotel Listing
          </Button>

          <AnimatePresence>
            {showHotelForm && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="p-6 rounded-2xl border border-violet/20 bg-violet/5 space-y-4">
                <p className="text-sm font-bold text-violet uppercase tracking-widest">New Hotel Listing</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <input className={inputCls} placeholder="Hotel Name *" value={h.hotelName} onChange={e => setH(x => ({ ...x, hotelName: e.target.value }))} />
                  <input className={inputCls} placeholder="City *" value={h.city} onChange={e => setH(x => ({ ...x, city: e.target.value }))} />
                  <input className={inputCls} placeholder="Address" value={h.address} onChange={e => setH(x => ({ ...x, address: e.target.value }))} />
                  <select title="Star rating" className={inputCls} value={h.stars} onChange={e => setH(x => ({ ...x, stars: e.target.value }))}>
                    {[1,2,3,4,5].map(s => <option key={s} value={s}>{s} Star{s > 1 ? "s" : ""}</option>)}
                  </select>
                  <input className={inputCls} type="number" placeholder="Price/Night (₹) *" value={h.pricePerNight} onChange={e => setH(x => ({ ...x, pricePerNight: e.target.value }))} />
                  <input className={inputCls} placeholder="Amenities (comma-sep)" value={h.amenities} onChange={e => setH(x => ({ ...x, amenities: e.target.value }))} />
                  <input className={inputCls} type="date" placeholder="Available From" value={h.availFrom} onChange={e => setH(x => ({ ...x, availFrom: e.target.value }))} />
                  <input className={inputCls} type="date" placeholder="Available To" value={h.availTo} onChange={e => setH(x => ({ ...x, availTo: e.target.value }))} />
                  <input className={inputCls} type="number" placeholder="Rooms Available" value={h.roomsLeft} onChange={e => setH(x => ({ ...x, roomsLeft: e.target.value }))} />
                </div>
                <div className="flex gap-3">
                  <Button onClick={handleAddHotel} disabled={saving} className="rounded-xl bg-violet hover:bg-violet/80 gap-2 font-bold">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Publish Hotel
                  </Button>
                  <Button variant="ghost" onClick={() => setShowHotelForm(false)} className="rounded-xl">Cancel</Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {hotels.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <Hotel className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p>No hotel listings yet. Seed demo data or add manually.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {hotels.map(ht => (
                <div key={ht.id} className="rounded-2xl border border-white/5 bg-white/[0.02] p-5 flex flex-col gap-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Hotel className="h-4 w-4 text-violet" />
                        <span className="font-bold">{ht.hotelName}</span>
                        <span className="text-amber text-xs">{STARS[ht.stars]}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">{ht.city} {ht.address ? `· ${ht.address}` : ""}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {(ht.amenities || "").split(",").filter(Boolean).map((am: string) => (
                          <span key={am} className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-muted-foreground">{am.trim()}</span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-violet">₹{ht.pricePerNight.toLocaleString()}</p>
                      <p className="text-[10px] text-muted-foreground">per night · {ht.roomsLeft} rooms</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground">by {ht.providerName}</span>
                    <button onClick={() => handleDeleteHotel(ht.id)} title="Delete listing" className="ml-auto p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
