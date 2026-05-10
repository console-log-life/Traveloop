import { useState, useEffect } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { StopCard } from "./StopCard";
import { Button } from "@/components/ui/button";
import { Plus, Sparkles, Wallet, TrendingDown, Lightbulb, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { api } from "@/lib/api";

interface TripBuilderProps {
  initialStops: any[];
  tripId: string;
  onUpdateStops: (stops: any[]) => void;
}

export function TripBuilder({ initialStops, tripId, onUpdateStops }: TripBuilderProps) {
  const [stops, setStops] = useState<any[]>(initialStops);
  const [journal, setJournal] = useState("");

  useEffect(() => {
    setStops(initialStops);
  }, [initialStops]);

  const handleAddStop = async () => {
    try {
      const newStop = await api.post(`/trips/${tripId}/stops`, {
        city: "New Destination",
      });
      const updated = [...stops, newStop];
      setStops(updated);
      onUpdateStops(updated);
      toast.success("Stop added!");
    } catch (error) {
      toast.error("Failed to add stop");
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = stops.findIndex((s) => s.id === active.id);
      const newIndex = stops.findIndex((s) => s.id === over.id);
      const newStops = arrayMove(stops, oldIndex, newIndex);
      setStops(newStops);
      onUpdateStops(newStops);
      try {
        await api.patch(`/trips/${tripId}/stops/${active.id}`, { position: newIndex + 1 });
      } catch (error) {
        toast.error("Reorder failed to sync");
      }
    }
  };

  const handleDeleteStop = async (id: string) => {
    try {
      await api.delete(`/trips/${tripId}/stops/${id}`);
      const updated = stops.filter((s) => s.id !== id);
      setStops(updated);
      onUpdateStops(updated);
      toast.success("Stop removed");
    } catch (error) {
      toast.error("Delete failed");
    }
  };

  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const totalCost = stops.reduce((acc, s) => acc + (s.cost || 0), 0);

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-12 flex items-center justify-between">
        <div>
          <h2 className="font-display text-3xl font-semibold">Itinerary Workspace</h2>
          <p className="text-muted-foreground italic">Fine-tune your segments and budgets</p>
        </div>
        <Button variant="outline" className="rounded-2xl border-cyan/30 text-cyan gap-2 hover:bg-cyan/10">
          <Sparkles className="h-4 w-4" /> AI Optimize Order
        </Button>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={stops} strategy={verticalListSortingStrategy}>
          <AnimatePresence>
            {stops.map((stop) => (
              <motion.div key={stop.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 0.95 }} layout>
                <StopCard stop={stop} onDelete={handleDeleteStop} />
              </motion.div>
            ))}
          </AnimatePresence>
        </SortableContext>
      </DndContext>

      <Button variant="outline" className="mt-4 w-full h-16 rounded-2xl border-2 border-dashed border-white/10 hover:border-cyan/50 hover:bg-cyan/5 transition-all text-muted-foreground hover:text-cyan" onClick={handleAddStop}>
        <Plus className="mr-2 h-5 w-5" /> Add Destination Segment
      </Button>

      {/* AI Tweak Engine - Suggestions after Actuals */}
      <div className="mt-16 p-8 rounded-[2.5rem] bg-gradient-to-br from-violet/10 to-transparent border border-violet/20 relative overflow-hidden">
        <div className="flex items-center gap-3 mb-6">
          <Lightbulb className="h-6 w-6 text-violet animate-pulse" />
          <h3 className="text-xl font-bold text-white">AI Budget Tweaks</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
          <div className="glass p-5 rounded-2xl border border-white/5 group hover:border-cyan/30 transition-all cursor-pointer">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-bold text-cyan uppercase tracking-widest">Transport Tweak</span>
              <span className="text-xs font-bold text-emerald">-₹4,200</span>
            </div>
            <p className="text-sm font-medium text-white mb-2">Switch Tokyo-Kyoto flight to Shinkansen</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed">Adds 2 hours to travel time but satisfies your "Budget" goal better.</p>
          </div>

          <div className="glass p-5 rounded-2xl border border-white/5 group hover:border-violet/30 transition-all cursor-pointer">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-bold text-violet uppercase tracking-widest">Stay Upgrade</span>
              <span className="text-xs font-bold text-rose">+₹2,800</span>
            </div>
            <p className="text-sm font-medium text-white mb-2">Upgrade to Boutique Ryokan in Kyoto</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed">Fits your "Luxury" preference for cultural authenticity.</p>
          </div>
        </div>

        <button className="mt-8 text-xs font-bold text-violet uppercase tracking-widest flex items-center gap-2 hover:underline">
          View all 12 suggested tweaks <ArrowRight className="h-3 w-3" />
        </button>
        <div className="absolute -bottom-10 -right-10 h-32 w-32 bg-violet/5 blur-3xl rounded-full" />
      </div>
    </div>
  );
}
