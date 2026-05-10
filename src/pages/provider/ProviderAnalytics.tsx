import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { TrendingUp, BarChart2, Plane, Hotel, UtensilsCrossed, MapPin, Loader2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { api } from "@/lib/api";
import { toast } from "sonner";

const CHART_COLORS = ["#818CF8", "#38BDF8", "#F59E0B", "#34D399", "#F472B6"];

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#12131A] border border-white/10 rounded-xl p-3 text-xs">
      <p className="text-white/60 mb-1">{label}</p>
      {payload.map((entry: any) => (
        <p key={entry.name} style={{ color: entry.color }}>{entry.name}: {entry.value}</p>
      ))}
    </div>
  );
}

export default function ProviderAnalytics() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/admin/flights"),
      api.get("/admin/hotels"),
      api.get("/admin/restaurants"),
      api.get("/admin/attractions"),
    ]).then(([flights, hotels, restaurants, attractions]) => {
      const pieData = [
        { name: "Flights", value: flights.length },
        { name: "Hotels", value: hotels.length },
        { name: "Restaurants", value: restaurants.length },
        { name: "Attractions", value: attractions.length },
      ].filter(d => d.value > 0);

      // Build city bar chart
      const cityMap: Record<string, number> = {};
      [...flights.map((f: any) => f.toCity), ...hotels.map((h: any) => h.city),
       ...restaurants.map((r: any) => r.city), ...attractions.map((a: any) => a.city)]
        .forEach(city => { if (city) cityMap[city] = (cityMap[city] || 0) + 1; });
      const cityData = Object.entries(cityMap).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([city, count]) => ({ city, count }));

      const activeFl = flights.filter((f: any) => f.isActive).length;
      const activeHt = hotels.filter((h: any) => h.isActive).length;
      const totalRevenue = flights.reduce((a: number, f: any) => a + f.price, 0) + hotels.reduce((a: number, h: any) => a + h.pricePerNight * 10, 0);

      setData({ flights, hotels, restaurants, attractions, pieData, cityData, activeFl, activeHt, totalRevenue });
    }).catch(() => toast.error("Failed to load analytics")).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen text-white">
        <Loader2 className="h-8 w-8 animate-spin text-violet" />
      </div>
    );
  }

  if (!data) return null;

  const statCards = [
    { label: "Total Listings", value: data.flights.length + data.hotels.length + data.restaurants.length + data.attractions.length, icon: BarChart2, color: "text-violet" },
    { label: "Active Flights", value: data.activeFl, icon: Plane, color: "text-blue-400" },
    { label: "Active Hotels", value: data.activeHt, icon: Hotel, color: "text-violet" },
    { label: "Est. Revenue Potential", value: `₹${(data.totalRevenue / 1000).toFixed(0)}K`, icon: TrendingUp, color: "text-emerald" },
  ];

  return (
    <div className="p-8 text-white min-h-screen">
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <TrendingUp className="h-7 w-7 text-pink-400" /> Provider Analytics
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Overview of your listings performance</p>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {statCards.map((card, i) => (
          <motion.div key={card.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="rounded-[2rem] border border-white/5 bg-white/[0.02] p-6">
            <card.icon className={`h-6 w-6 ${card.color} mb-4`} />
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">{card.label}</p>
            <p className={`text-4xl font-bold ${card.color}`}>{card.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Pie chart */}
        <div className="rounded-[2rem] border border-white/5 bg-white/[0.02] p-6">
          <h2 className="text-lg font-bold mb-6 flex items-center gap-2"><BarChart2 className="h-5 w-5 text-violet" /> Listings by Type</h2>
          {data.pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={data.pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                  {data.pieData.map((_: any, index: number) => <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[260px] flex items-center justify-center text-muted-foreground">
              <p className="text-sm">No listing data yet. Add some listings to see analytics.</p>
            </div>
          )}
        </div>

        {/* Bar chart by city */}
        <div className="rounded-[2rem] border border-white/5 bg-white/[0.02] p-6">
          <h2 className="text-lg font-bold mb-6 flex items-center gap-2"><MapPin className="h-5 w-5 text-emerald" /> Coverage by City</h2>
          {data.cityData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={data.cityData} barSize={20}>
                <XAxis dataKey="city" tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Listings" fill="#818CF8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[260px] flex items-center justify-center text-muted-foreground">
              <p className="text-sm">No data. Seed demo data from the Overview page.</p>
            </div>
          )}
        </div>
      </div>

      {/* Category breakdown */}
      <div className="rounded-[2rem] border border-white/5 bg-white/[0.02] p-6">
        <h2 className="text-lg font-bold mb-6">Listing Breakdown</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Flights", count: data.flights.length, active: data.activeFl, icon: Plane, color: "text-blue-400", bg: "bg-blue-400/5 border-blue-400/20" },
            { label: "Hotels", count: data.hotels.length, active: data.activeHt, icon: Hotel, color: "text-violet", bg: "bg-violet/5 border-violet/20" },
            { label: "Restaurants", count: data.restaurants.length, active: data.restaurants.length, icon: UtensilsCrossed, color: "text-amber", bg: "bg-amber/5 border-amber/20" },
            { label: "Attractions", count: data.attractions.length, active: data.attractions.length, icon: MapPin, color: "text-emerald", bg: "bg-emerald/5 border-emerald/20" },
          ].map(item => (
            <div key={item.label} className={`rounded-2xl border p-5 ${item.bg}`}>
              <item.icon className={`h-5 w-5 ${item.color} mb-3`} />
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">{item.label}</p>
              <p className={`text-3xl font-bold ${item.color}`}>{item.count}</p>
              <p className="text-xs text-muted-foreground mt-1">{item.active} active</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
