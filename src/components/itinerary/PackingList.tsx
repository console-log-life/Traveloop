import { useState, useEffect } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { motion, AnimatePresence } from "framer-motion";
import { Briefcase, Plus, Trash2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { toast } from "sonner";

const DEFAULT_ITEMS = [
  { id: "d1", name: "Passport & Visa Documents", category: "Documents", packed: false },
  { id: "d2", name: "Travel Insurance Card", category: "Documents", packed: false },
  { id: "d3", name: "Universal Power Adapter", category: "Electronics", packed: false },
  { id: "d4", name: "Phone + Charger", category: "Electronics", packed: false },
  { id: "d5", name: "Medications (7-day supply)", category: "Health", packed: false },
  { id: "d6", name: "Comfortable Walking Shoes", category: "Clothing", packed: false },
  { id: "d7", name: "Weather-Appropriate Jacket", category: "Clothing", packed: false },
  { id: "d8", name: "Sunscreen & Toiletries", category: "Health", packed: false },
];

interface PackingListProps {
  initialItems: any[];
  tripId: string;
}

export function PackingList({ initialItems, tripId }: PackingListProps) {
  const [items, setItems] = useState<any[]>(
    initialItems.length > 0 ? initialItems : DEFAULT_ITEMS
  );
  const [newItem, setNewItem] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (initialItems.length > 0) setItems(initialItems);
  }, [initialItems]);

  const toggleItem = (id: string) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, packed: !item.packed } : item));
  };

  const handleAddItem = async () => {
    if (!newItem.trim()) return;
    const tempItem = { id: `temp-${Date.now()}`, name: newItem, category: "General", packed: false };
    setItems(prev => [...prev, tempItem]);
    setNewItem("");
    setAdding(false);
    try {
      await api.post(`/trips/${tripId}/packing`, { itemName: newItem, category: "General" });
      toast.success("Item added");
    } catch {
      // Keep the optimistic item even if save fails
    }
  };

  const handleDeleteItem = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const packedCount = items.filter(i => i.packed).length;
  const progress = items.length > 0 ? (packedCount / items.length) * 100 : 0;

  const grouped = items.reduce((acc: Record<string, any[]>, item) => {
    const cat = item.category || "General";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  return (
    <div className="rounded-[2rem] border border-white/5 bg-white/[0.02] p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-amber" /> Packing Intelligence
          </h3>
          <p className="text-sm text-muted-foreground mt-1">{packedCount} of {items.length} items packed</p>
        </div>
        <div className="text-right">
          <span className="text-3xl font-bold text-cyan">{Math.round(progress)}%</span>
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Ready</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full bg-white/5 rounded-full mb-8 overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-cyan to-violet rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>

      {/* Grouped Items */}
      <div className="space-y-6">
        {Object.entries(grouped).map(([category, catItems]) => (
          <div key={category}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">{category}</p>
            <div className="space-y-2">
              <AnimatePresence>
                {catItems.map((item: any) => (
                  <motion.div key={item.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 group transition-colors">
                    <Checkbox
                      id={item.id}
                      checked={item.packed ?? item.isPacked ?? false}
                      onCheckedChange={() => toggleItem(item.id)}
                      className="h-5 w-5 rounded-md border-white/20 data-[state=checked]:bg-cyan data-[state=checked]:border-cyan"
                    />
                    <Label htmlFor={item.id} className={`flex-1 text-sm font-medium cursor-pointer transition-colors ${(item.packed || item.isPacked) ? "line-through text-muted-foreground" : "text-white"}`}>
                      {item.name || item.itemName}
                    </Label>
                    <button
                      onClick={() => handleDeleteItem(item.id)}
                      title="Remove item"
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        ))}
      </div>

      {/* Add Item */}
      <div className="mt-8 border-t border-white/5 pt-6">
        {adding ? (
          <div className="flex gap-3">
            <input
              autoFocus
              aria-label="New packing item"
              placeholder="e.g. Travel pillow"
              value={newItem}
              onChange={e => setNewItem(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleAddItem()}
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-cyan"
            />
            <Button onClick={handleAddItem} disabled={!newItem.trim()} className="rounded-xl bg-cyan hover:bg-cyan/80 gap-2 font-bold">
              <Check className="h-4 w-4" /> Add
            </Button>
            <Button variant="ghost" onClick={() => setAdding(false)} className="rounded-xl">Cancel</Button>
          </div>
        ) : (
          <button onClick={() => setAdding(true)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-cyan transition-colors w-full py-2">
            <Plus className="h-4 w-4" /> Add custom item
          </button>
        )}
      </div>
    </div>
  );
}
