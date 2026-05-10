import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical, MapPin, Calendar, Trash2, ChevronDown, ChevronUp,
  Plus, Plane, Hotel, UtensilsCrossed, Sparkles, Edit2, Check, X, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { FlightPicker, HotelPicker } from "@/components/marketplace/ListingPicker";

interface Activity {
  id: string;
  name: string;
  category: string;
  cost: number;
  duration?: string;
  notes?: string;
}

interface Stop {
  id: string;
  tripId: string;
  cityName?: string;
  city?: string;
  arrivalDate?: string;
  departureDate?: string;
  cost?: number;
  activities?: Activity[];
}

const CATEGORY_ICONS: Record<string, any> = {
  Flight: Plane,
  Hotel: Hotel,
  Restaurant: UtensilsCrossed,
  Activity: Sparkles,
  General: Sparkles,
};

const CATEGORY_COLORS: Record<string, string> = {
  Flight: "text-cyan border-cyan/20 bg-cyan/5",
  Hotel: "text-violet border-violet/20 bg-violet/5",
  Restaurant: "text-amber border-amber/20 bg-amber/5",
  Activity: "text-emerald border-emerald/20 bg-emerald/5",
  General: "text-slate-400 border-slate-400/20 bg-slate-400/5",
};

interface StopCardProps {
  stop: Stop;
  onDelete: (id: string) => void;
}

export function StopCard({ stop, onDelete }: StopCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [activities, setActivities] = useState<Activity[]>(stop.activities || []);
  const [addingCategory, setAddingCategory] = useState<string | null>(null);
  const [showFlightPicker, setShowFlightPicker] = useState(false);
  const [showHotelPicker, setShowHotelPicker] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCost, setNewCost] = useState("0");
  const [newDuration, setNewDuration] = useState("");
  const [editingActivity, setEditingActivity] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editCost, setEditCost] = useState("0");
  const [cityEditing, setCityEditing] = useState(false);
  const [cityName, setCityName] = useState(stop.cityName || stop.city || "New Destination");
  const [saving, setSaving] = useState(false);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: stop.id });
  const style = { transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 50 : 1 };

  const totalCost = activities.reduce((acc, a) => acc + (a.cost || 0), 0);

  const handleSaveCity = async () => {
    setSaving(true);
    try {
      await api.patch(`/trips/${stop.tripId}/stops/${stop.id}`, { city: cityName });
      setCityEditing(false);
      toast.success("City updated");
    } catch { toast.error("Failed to update city"); }
    finally { setSaving(false); }
  };

  const handleAddActivity = async (category: string) => {
    if (!newName.trim()) return;
    setSaving(true);
    try {
      const created = await api.post(`/stops/${stop.id}/activities`, {
        name: newName,
        category,
        cost: parseFloat(newCost) || 0,
        duration: newDuration || undefined,
      });
      setActivities([...activities, created]);
      setAddingCategory(null);
      setNewName(""); setNewCost("0"); setNewDuration("");
      toast.success(`${category} added!`);
    } catch { toast.error("Failed to add item"); }
    finally { setSaving(false); }
  };

  const handleDeleteActivity = async (activityId: string) => {
    try {
      await api.delete(`/stops/${stop.id}/activities/${activityId}`);
      setActivities(activities.filter(a => a.id !== activityId));
      toast.success("Removed");
    } catch { toast.error("Delete failed"); }
  };

  const handleSaveActivity = async (activityId: string) => {
    setSaving(true);
    try {
      const updated = await api.patch(`/stops/${stop.id}/activities/${activityId}`, {
        name: editName,
        cost: parseFloat(editCost) || 0,
      });
      setActivities(activities.map(a => a.id === activityId ? { ...a, name: updated.name, cost: updated.cost } : a));
      setEditingActivity(null);
      toast.success("Saved");
    } catch { toast.error("Save failed"); }
    finally { setSaving(false); }
  };

  // dnd-kit requires inline transform styles — cannot be moved to external CSS
  // eslint-disable-next-line react/forbid-dom-props
  return (
    <div ref={setNodeRef} style={style} className={`group mb-5 rounded-3xl border transition-all ${isDragging ? "border-cyan/50 shadow-glow scale-[1.02]" : "border-white/5 bg-gradient-to-br from-white/[0.04] to-transparent hover:border-white/10"}`}>
      {/* Header Row */}
      <div className="flex items-center gap-4 p-6">
        <button {...attributes} {...listeners} title="Drag to reorder" className="cursor-grab active:cursor-grabbing text-white/20 hover:text-white/60 transition-colors">
          <GripVertical className="h-5 w-5" />
        </button>

        <div className="flex-1 min-w-0">
          {cityEditing ? (
            <div className="flex items-center gap-2">
              <input
                autoFocus
                aria-label="City name"
                value={cityName}
                onChange={e => setCityName(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSaveCity()}
                className="bg-white/10 border border-cyan/30 rounded-xl px-4 py-2 text-lg font-bold w-full focus:outline-none focus:ring-1 focus:ring-cyan text-white"
              />
              <button onClick={handleSaveCity} title="Save" className="p-2.5 rounded-xl bg-cyan text-white">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}</button>
              <button onClick={() => setCityEditing(false)} title="Cancel" className="p-2.5 rounded-xl bg-white/10"><X className="h-4 w-4" /></button>
            </div>
          ) : (
            <div className="flex items-center gap-2 group/city">
              <MapPin className="h-4 w-4 text-cyan shrink-0" />
              <h4 className="font-bold text-lg text-white truncate">{cityName}</h4>
              <button onClick={() => setCityEditing(true)} title="Edit city name" className="opacity-0 group-hover/city:opacity-100 transition-opacity ml-1">
                <Edit2 className="h-3.5 w-3.5 text-muted-foreground hover:text-cyan" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-4 mt-1.5">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <span>{stop.arrivalDate ? new Date(stop.arrivalDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : "Dates TBD"}</span>
            </div>
            {totalCost > 0 && (
              <div className="text-xs font-bold text-emerald">
                ₹{totalCost.toLocaleString()} total
              </div>
            )}
            <div className="text-xs text-muted-foreground">
              {activities.length} {activities.length === 1 ? "item" : "items"}
            </div>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setExpanded(!expanded)}
            title={expanded ? "Collapse" : "Expand to edit"}
            className="h-9 w-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all text-muted-foreground hover:text-white"
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          <button
            onClick={() => onDelete(stop.id)}
            title="Delete stop"
            className="h-9 w-9 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500/70 flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-500 hover:text-white transition-all"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Expanded Edit Panel */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-white/5"
          >
            <div className="p-6 space-y-4">
              {/* Category Quick-Add Buttons */}
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Add:</span>

                {/* Flight — opens marketplace picker */}
                <button
                  onClick={() => setShowFlightPicker(true)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold transition-all hover:scale-105 ${CATEGORY_COLORS["Flight"]}`}
                >
                  <Plane className="h-3.5 w-3.5" /> Flight
                </button>

                {/* Hotel — opens marketplace picker */}
                <button
                  onClick={() => setShowHotelPicker(true)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold transition-all hover:scale-105 ${CATEGORY_COLORS["Hotel"]}`}
                >
                  <Hotel className="h-3.5 w-3.5" /> Hotel
                </button>

                {/* Restaurant & Activity — plain form */}
                {["Restaurant", "Activity"].map(cat => {
                  const Icon = CATEGORY_ICONS[cat];
                  return (
                    <button
                      key={cat}
                      onClick={() => { setAddingCategory(cat); setNewName(""); setNewCost("0"); }}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold transition-all hover:scale-105 ${CATEGORY_COLORS[cat]}`}
                    >
                      <Icon className="h-3.5 w-3.5" /> {cat}
                    </button>
                  );
                })}
              </div>

              {/* Inline Add Form */}
              <AnimatePresence>
                {addingCategory && (
                  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                    className={`p-5 rounded-2xl border ${CATEGORY_COLORS[addingCategory]} space-y-3`}
                  >
                    <p className="text-xs font-bold uppercase tracking-widest">New {addingCategory}</p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <input
                        autoFocus
                        aria-label={`${addingCategory} name`}
                        placeholder={`e.g. ${addingCategory === "Flight" ? "Air India AI-101" : addingCategory === "Hotel" ? "Park Hyatt Tokyo" : addingCategory === "Restaurant" ? "Sukiyabashi Jiro" : "Tea Ceremony"}`}
                        value={newName}
                        onChange={e => setNewName(e.target.value)}
                        className="bg-black/20 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-white/20 col-span-2"
                      />
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-bold">₹</span>
                        <input
                          type="number"
                          aria-label="Cost in rupees"
                          placeholder="Cost"
                          value={newCost}
                          onChange={e => setNewCost(e.target.value)}
                          className="w-full bg-black/20 border border-white/10 rounded-xl pl-8 pr-4 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-white/20"
                        />
                      </div>
                      <input
                        aria-label="Duration"
                        placeholder="Duration (e.g. 3h 45m)"
                        value={newDuration}
                        onChange={e => setNewDuration(e.target.value)}
                        className="bg-black/20 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-white/20"
                      />
                    </div>
                    <div className="flex gap-3">
                      <Button onClick={() => handleAddActivity(addingCategory)} disabled={!newName.trim() || saving}
                        className="rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 font-bold text-sm gap-2">
                        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Add {addingCategory}
                      </Button>
                      <Button variant="ghost" onClick={() => setAddingCategory(null)} className="rounded-xl text-muted-foreground hover:text-white">Cancel</Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Activities List */}
              {activities.length > 0 && (
                <div className="space-y-2">
                  {activities.map(activity => {
                    const Icon = CATEGORY_ICONS[activity.category] || Sparkles;
                    const colors = CATEGORY_COLORS[activity.category] || CATEGORY_COLORS["General"];
                    const isEditing = editingActivity === activity.id;

                    return (
                      <div key={activity.id} className={`flex items-center gap-4 px-5 py-3.5 rounded-2xl border ${colors} group/item`}>
                        <Icon className="h-4 w-4 shrink-0" />
                        {isEditing ? (
                          <>
                            <input
                              autoFocus
                              aria-label="Activity name"
                              value={editName}
                              onChange={e => setEditName(e.target.value)}
                              className="flex-1 bg-black/20 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none"
                            />
                            <div className="relative w-28">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">₹</span>
                              <input
                                type="number"
                                aria-label="Activity cost"
                                value={editCost}
                                onChange={e => setEditCost(e.target.value)}
                                className="w-full bg-black/20 border border-white/10 rounded-lg pl-7 pr-3 py-1.5 text-sm text-white focus:outline-none"
                              />
                            </div>
                            <button onClick={() => handleSaveActivity(activity.id)} title="Save" className="p-2 rounded-lg bg-white/10 hover:bg-white/20">{saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}</button>
                            <button onClick={() => setEditingActivity(null)} title="Cancel" className="p-2 rounded-lg bg-white/10 hover:bg-white/20"><X className="h-3.5 w-3.5" /></button>
                          </>
                        ) : (
                          <>
                            <span className="flex-1 text-sm font-medium text-white truncate">{activity.name}</span>
                            {activity.duration && <span className="text-xs text-muted-foreground">{activity.duration}</span>}
                            <span className="text-sm font-bold">₹{(activity.cost || 0).toLocaleString()}</span>
                            <div className="flex gap-1.5 opacity-0 group-hover/item:opacity-100 transition-all">
                              <button
                                onClick={() => { setEditingActivity(activity.id); setEditName(activity.name); setEditCost(String(activity.cost || 0)); }}
                                title="Edit item"
                                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                              <button onClick={() => handleDeleteActivity(activity.id)} title="Remove item" className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white transition-all">
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {activities.length === 0 && !addingCategory && (
                <div className="text-center py-6 text-muted-foreground text-sm">
                  No items yet — add your flight, hotel, or restaurants above.
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Flight Marketplace Picker Modal */}
      <AnimatePresence>
        {showFlightPicker && (
          <FlightPicker
            fromCity="Mumbai"
            toCity={cityName}
            onSelect={async (flight) => {
              const created = await api.post(`/stops/${stop.id}/activities`, {
                name: flight.name, category: "Flight", cost: flight.cost, duration: flight.duration,
              });
              setActivities(prev => [...prev, created]);
            }}
            onClose={() => setShowFlightPicker(false)}
          />
        )}
      </AnimatePresence>

      {/* Hotel Marketplace Picker Modal */}
      <AnimatePresence>
        {showHotelPicker && (
          <HotelPicker
            city={cityName}
            nights={3}
            onSelect={async (hotel) => {
              const created = await api.post(`/stops/${stop.id}/activities`, {
                name: hotel.name, category: "Hotel", cost: hotel.cost, duration: hotel.duration,
              });
              setActivities(prev => [...prev, created]);
            }}
            onClose={() => setShowHotelPicker(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
