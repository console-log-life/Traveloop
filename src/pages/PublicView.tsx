import { MapPreview } from "@/components/itinerary/MapPreview";
import { motion } from "framer-motion";
import { Compass, Calendar, MapPin, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/logo.png";

export default function PublicView() {
  return (
    <main className="min-h-screen bg-night text-white pb-20">
      <nav className="border-b border-white/5 bg-white/5 backdrop-blur-xl">
        <div className="container-tight h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-full overflow-hidden">
              <img src={logo} alt="Traveloop Logo" className="h-full w-full object-cover scale-150" />
            </span>
            <span className="font-display text-lg font-semibold tracking-tight">Traveloop</span>
          </div>
          <Button variant="glass" size="sm" className="gap-2">
            <Share2 className="h-3.5 w-3.5" /> Share
          </Button>
        </div>
      </nav>

      <section className="container-tight pt-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="font-display text-5xl font-bold tracking-tight mb-4">Japan Spring Explorer</h1>
          <div className="flex items-center justify-center gap-6 text-muted-foreground">
            <span className="flex items-center gap-2"><Calendar className="h-4 w-4" /> 10 Days</span>
            <span className="flex items-center gap-2"><MapPin className="h-4 w-4" /> 3 Cities</span>
          </div>
        </motion.div>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-6">
            {[
              { city: "Tokyo", desc: "Arrival and exploring Shinjuku night life.", time: "Day 1-3" },
              { city: "Kyoto", desc: "Ancient temples and traditional tea ceremonies.", time: "Day 4-7" },
              { city: "Osaka", desc: "Street food heaven and Dotonbori canals.", time: "Day 8-10" },
            ].map((stop, i) => (
              <motion.div
                key={stop.city}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass-strong rounded-3xl p-6 flex items-center justify-between"
              >
                <div>
                  <h3 className="text-xl font-semibold mb-1">{stop.city}</h3>
                  <p className="text-sm text-muted-foreground">{stop.desc}</p>
                </div>
                <span className="text-xs font-medium text-cyan bg-cyan/10 px-3 py-1 rounded-full whitespace-nowrap">
                  {stop.time}
                </span>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="aspect-square lg:aspect-auto h-full min-h-[400px]"
          >
            <MapPreview />
          </motion.div>
        </div>
      </section>
    </main>
  );
}
