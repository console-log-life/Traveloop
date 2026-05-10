import { Sparkles, MapPin, Star, Clock, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";

const MOCK_ACTIVITIES = [
  { name: "Shibuya Sky Night View", city: "Tokyo", rating: 4.9, cost: "₹2,200", tag: "Photography" },
  { name: "Louvre Midnight Tour", city: "Paris", rating: 4.8, cost: "₹4,500", tag: "Art" },
  { name: "Bali Jungle Swing", city: "Bali", rating: 4.7, cost: "₹1,200", tag: "Adventure" },
  { name: "Street Food Crawl", city: "Mumbai", rating: 4.9, cost: "₹800", tag: "Food" },
];

export default function ActivitiesPage() {
  return (
    <div className="p-10 text-white min-h-screen">
      <div className="flex items-center justify-between mb-12">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2 flex items-center gap-3">
            <Sparkles className="text-cyan h-8 w-8 animate-pulse" /> Curated Experiences
          </h1>
          <p className="text-muted-foreground">AI-recommended activities based on your travel personality.</p>
        </div>
        <Button variant="outline" className="rounded-2xl border-white/10 gap-2"><Filter className="h-4 w-4" /> Filter Interests</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {MOCK_ACTIVITIES.map((act, i) => (
          <div key={i} className="glass-strong rounded-[2rem] p-6 border border-white/5 hover:border-cyan/30 transition-all group overflow-hidden relative">
            <div className="flex justify-between items-start mb-4">
              <span className="px-3 py-1 rounded-full bg-white/5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{act.tag}</span>
              <div className="flex items-center gap-1 text-amber text-xs font-bold"><Star className="h-3 w-3 fill-amber" /> {act.rating}</div>
            </div>
            <h3 className="text-xl font-bold mb-2 group-hover:text-cyan transition-colors">{act.name}</h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
              <MapPin className="h-4 w-4" /> {act.city}
            </div>
            <div className="flex items-center justify-between mt-auto">
              <p className="text-lg font-bold text-cyan">{act.cost}</p>
              <button title="Add to itinerary" className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-cyan hover:text-white transition-all"><Clock className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
