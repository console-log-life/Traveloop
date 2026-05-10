import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Share2, Link as LinkIcon, Eye, Copy, Check, Globe, Lock, ExternalLink, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface Trip {
  id: string;
  title: string;
  description?: string;
  stops?: { cityName: string }[];
  createdAt?: string;
}

export default function SharedTrips() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [sharedIds, setSharedIds] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    api.get("/trips").then(data => {
      setTrips(data);
      setLoading(false);
    }).catch(() => {
      toast.error("Failed to load trips");
      setLoading(false);
    });
    const saved = localStorage.getItem("traveloop_shared_trips");
    if (saved) setSharedIds(new Set(JSON.parse(saved)));
  }, []);

  const getShareUrl = (tripId: string) => `${window.location.origin}/share/${tripId}`;

  const toggleShare = (tripId: string) => {
    setSharedIds(prev => {
      const next = new Set(prev);
      if (next.has(tripId)) { next.delete(tripId); toast.success("Sharing disabled"); }
      else { next.add(tripId); toast.success("Trip is now publicly shareable!"); }
      localStorage.setItem("traveloop_shared_trips", JSON.stringify([...next]));
      return next;
    });
  };

  const copyLink = async (tripId: string) => {
    const url = getShareUrl(tripId);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(tripId);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error("Failed to copy — try manually: " + url);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6 md:p-10 text-foreground">
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <h1 className="text-4xl font-display font-bold tracking-tight mb-2 flex items-center gap-3">
          <Share2 className="h-9 w-9 text-emerald" /> Shared Trips
        </h1>
        <p className="text-muted-foreground">Share your itineraries with friends, family, or the world.</p>
      </motion.div>

      {/* Info card */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="rounded-[2rem] bg-gradient-to-br from-emerald/5 to-cyan/5 border border-emerald/20 p-6 mb-8">
        <div className="flex items-start gap-4">
          <div className="h-10 w-10 rounded-2xl bg-emerald/10 border border-emerald/20 flex items-center justify-center shrink-0">
            <Globe className="h-5 w-5 text-emerald" />
          </div>
          <div>
            <h3 className="font-bold mb-1">How Sharing Works</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Enable sharing for any trip to generate a public link. Anyone with the link can view your itinerary — they won't be able to edit it.
              You can disable sharing at any time.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8 max-w-xl">
        <div className="rounded-2xl border border-border/30 bg-card/30 p-5 text-center">
          <p className="text-3xl font-bold text-foreground">{trips.length}</p>
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mt-1">Total Trips</p>
        </div>
        <div className="rounded-2xl border border-emerald/20 bg-emerald/5 p-5 text-center">
          <p className="text-3xl font-bold text-emerald">{sharedIds.size}</p>
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mt-1">Shared</p>
        </div>
        <div className="rounded-2xl border border-border/30 bg-card/30 p-5 text-center">
          <p className="text-3xl font-bold text-foreground">{trips.length - sharedIds.size}</p>
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mt-1">Private</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-emerald" />
        </div>
      ) : trips.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground">
          <Share2 className="h-20 w-20 mx-auto mb-4 opacity-10" />
          <p className="text-2xl font-bold text-foreground/30 mb-2">No trips to share</p>
          <p className="text-sm">Create a trip from the Dashboard first.</p>
        </div>
      ) : (
        <div className="space-y-4 max-w-3xl">
          <AnimatePresence>
            {trips.map((trip, i) => {
              const isShared = sharedIds.has(trip.id);
              const isCopied = copiedId === trip.id;
              return (
                <motion.div key={trip.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                  className="rounded-[2rem] border border-border/50 bg-card/40 backdrop-blur-sm p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <div className={`h-12 w-12 rounded-2xl border flex items-center justify-center shrink-0 transition-all ${
                        isShared ? "bg-emerald/10 border-emerald/20" : "bg-white/[0.03] border-border/30"
                      }`}>
                        {isShared ? <Globe className="h-5 w-5 text-emerald" /> : <Lock className="h-5 w-5 text-muted-foreground" />}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-lg truncate">{trip.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {trip.stops?.slice(0, 3).map((s: any) => s.cityName).join(" → ") || "No stops added"}
                        </p>
                        {isShared && (
                          <p className="text-xs text-emerald mt-1 flex items-center gap-1">
                            <Globe className="h-3 w-3" /> Publicly accessible
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {isShared && (
                        <>
                          <a href={getShareUrl(trip.id)} target="_blank" rel="noopener noreferrer" title="Open share link"
                            className="p-2 rounded-xl text-muted-foreground hover:text-white hover:bg-white/5 transition-all">
                            <ExternalLink className="h-4 w-4" />
                          </a>
                          <Button onClick={() => copyLink(trip.id)} size="sm" variant="outline"
                            className={`rounded-xl gap-1.5 text-xs font-bold transition-all border ${isCopied ? "border-emerald/30 text-emerald bg-emerald/5" : "border-white/10 hover:border-emerald/30 hover:text-emerald"}`}>
                            {isCopied ? <><Check className="h-3.5 w-3.5" /> Copied!</> : <><Copy className="h-3.5 w-3.5" /> Copy Link</>}
                          </Button>
                        </>
                      )}
                      <Button onClick={() => toggleShare(trip.id)} size="sm"
                        className={`rounded-xl gap-1.5 text-xs font-bold transition-all ${
                          isShared
                            ? "bg-emerald/10 border border-emerald/20 text-emerald hover:bg-red-500/10 hover:border-red-500/20 hover:text-red-400"
                            : "bg-emerald/10 border border-emerald/20 text-emerald hover:bg-emerald/20"
                        }`}>
                        {isShared ? <><Lock className="h-3.5 w-3.5" /> Disable</> : <><Share2 className="h-3.5 w-3.5" /> Share</>}
                      </Button>
                    </div>
                  </div>

                  {/* Share URL preview */}
                  {isShared && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                      className="mt-4 pt-4 border-t border-border/30">
                      <div className="flex items-center gap-2 bg-white/[0.03] border border-border/20 rounded-xl px-4 py-2.5">
                        <LinkIcon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <p className="text-xs text-muted-foreground truncate flex-1 font-mono">{getShareUrl(trip.id)}</p>
                        <button onClick={() => copyLink(trip.id)} className="text-xs text-emerald hover:text-emerald/80 font-bold shrink-0">
                          {isCopied ? "Copied!" : "Copy"}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
