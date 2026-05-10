import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Wallet, TrendingUp, AlertTriangle, CheckCircle2, Sparkles, Loader2, BarChart2, MapPin, RefreshCw } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend } from "recharts";
import { api } from "@/lib/api";
import { toast } from "sonner";

const COLORS = ["#00F3FF", "#8B5CF6", "#F59E0B", "#34D399", "#F472B6"];

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0A0C14] border border-white/20 rounded-2xl p-4 shadow-xl text-xs">
      <p className="text-white/60 mb-2 font-bold uppercase tracking-widest text-[10px]">{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} style={{ color: entry.color || entry.stroke }} className="mb-0.5">
          {entry.name}: <span className="font-bold">₹{typeof entry.value === "number" ? entry.value.toLocaleString() : entry.value}</span>
        </p>
      ))}
    </div>
  );
}

export default function BudgetAnalyticsPage() {
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await api.get("/trips");
      setTrips(data);
    } catch {
      toast.error("Failed to load analytics data");
    }
    setLoading(false);
  };

  // Compute analytics from real trips
  const tripsWithBudget = trips.filter(t => t.budgets?.length > 0 || t.stops?.length > 0);

  const cityData = trips.flatMap(t => (t.stops || []).map((s: any) => ({
    city: s.cityName,
    tripId: t.id,
  }))).reduce((acc: Record<string, number>, item) => {
    acc[item.city] = (acc[item.city] || 0) + 1;
    return acc;
  }, {});

  const cityChartData = Object.entries(cityData)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([city, count]) => ({ city, visits: count }));

  const budgetData = trips
    .filter(t => t.budgets?.length > 0)
    .map(t => {
      const b = t.budgets[0];
      return {
        name: t.title.slice(0, 15),
        transport: b.transportCost,
        hotel: b.hotelCost,
        food: b.foodCost,
        activities: b.activityCost,
        misc: b.miscCost,
        total: b.totalCost,
      };
    });

  // Stops per trip chart
  const stopsChart = trips.map(t => ({
    name: t.title.slice(0, 12),
    stops: t.stops?.length || 0,
  }));

  // Pie: budget breakdown (aggregate all budgets)
  const aggregateBudget = trips.flatMap(t => t.budgets || []).reduce(
    (acc, b) => ({
      transport: acc.transport + b.transportCost,
      hotel: acc.hotel + b.hotelCost,
      food: acc.food + b.foodCost,
      activities: acc.activities + b.activityCost,
      misc: acc.misc + b.miscCost,
    }),
    { transport: 0, hotel: 0, food: 0, activities: 0, misc: 0 }
  );
  const pieData = [
    { name: "Transport", value: aggregateBudget.transport },
    { name: "Hotels", value: aggregateBudget.hotel },
    { name: "Food", value: aggregateBudget.food },
    { name: "Activities", value: aggregateBudget.activities },
    { name: "Misc", value: aggregateBudget.misc },
  ].filter(d => d.value > 0);

  const totalBudgetSpend = Object.values(aggregateBudget).reduce((a, b) => a + b, 0);
  const avgStops = trips.length ? (trips.reduce((a, t) => a + (t.stops?.length || 0), 0) / trips.length).toFixed(1) : 0;

  return (
    <div className="p-6 md:p-10 text-white min-h-screen bg-background">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-display font-bold tracking-tight mb-2 flex items-center gap-3">
              <Wallet className="h-9 w-9 text-cyan" /> Budget Intelligence
            </h1>
            <p className="text-muted-foreground italic flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-cyan" /> Powered by the Elite Synthetic Prediction Engine
            </p>
          </div>
          <button onClick={fetchData} className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm text-muted-foreground hover:text-white transition-all">
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
        </div>
      </motion.div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-cyan" />
        </div>
      ) : (
        <>
          {/* Summary stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {[
              { label: "Total Trips", value: trips.length, color: "text-cyan", border: "border-cyan/20 bg-cyan/5" },
              { label: "Total Cities", value: Object.keys(cityData).length, color: "text-violet", border: "border-violet/20 bg-violet/5" },
              { label: "Avg. Stops / Trip", value: avgStops, color: "text-amber", border: "border-amber/20 bg-amber/5" },
              { label: "Total Budget Tracked", value: totalBudgetSpend > 0 ? `₹${(totalBudgetSpend / 1000).toFixed(0)}K` : "—", color: "text-emerald", border: "border-emerald/20 bg-emerald/5" },
            ].map((stat, i) => (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                className={`rounded-[2rem] border p-6 ${stat.border}`}>
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">{stat.label}</p>
                <p className={`text-4xl font-bold ${stat.color}`}>{stat.value}</p>
              </motion.div>
            ))}
          </div>

          {/* Alerts */}
          {trips.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
              <div className="rounded-[2rem] border border-emerald/20 bg-emerald/5 p-6 flex items-center gap-4">
                <CheckCircle2 className="text-emerald h-8 w-8 shrink-0" />
                <div>
                  <p className="text-[10px] font-bold text-emerald uppercase tracking-widest mb-1">AI Insight</p>
                  <p className="text-xl font-bold">
                    {trips.length > 0 ? `${trips.length} active trip${trips.length > 1 ? "s" : ""} in planning` : "No active trips"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {Object.keys(cityData).length > 0
                      ? `Covering ${Object.keys(cityData).length} cities — great diversification!`
                      : "Add stops to your trips to see city coverage."}
                  </p>
                </div>
              </div>
              <div className="rounded-[2rem] border border-amber/20 bg-amber/5 p-6 flex items-center gap-4">
                <AlertTriangle className="text-amber h-8 w-8 shrink-0" />
                <div>
                  <p className="text-[10px] font-bold text-amber uppercase tracking-widest mb-1">Budget Tip</p>
                  <p className="text-xl font-bold">
                    {totalBudgetSpend > 0 ? "Budget entries found" : "No budget data yet"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {totalBudgetSpend > 0
                      ? `Total logged spend: ₹${totalBudgetSpend.toLocaleString()} across all trips.`
                      : "Open a trip in the Builder and use the Analytics tab to log costs."}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Charts grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* City visits */}
            <div className="rounded-[2.5rem] border border-white/5 bg-white/[0.02] p-8">
              <h3 className="text-xl font-bold mb-1 flex items-center gap-2"><MapPin className="h-5 w-5 text-cyan" /> City Coverage</h3>
              <p className="text-xs text-muted-foreground mb-6">Number of stop appearances per city</p>
              {cityChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={cityChartData} barSize={18}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                    <XAxis dataKey="city" stroke="#555" tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis stroke="#555" tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="visits" name="Visits" fill="#00F3FF" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[260px] flex flex-col items-center justify-center text-muted-foreground gap-2">
                  <MapPin className="h-12 w-12 opacity-10" />
                  <p className="text-sm">No stops added to trips yet</p>
                  <p className="text-xs">Open a trip in Builder → add city stops</p>
                </div>
              )}
            </div>

            {/* Budget breakdown */}
            <div className="rounded-[2.5rem] border border-white/5 bg-white/[0.02] p-8">
              <h3 className="text-xl font-bold mb-1 flex items-center gap-2"><Wallet className="h-5 w-5 text-violet" /> Spend Breakdown</h3>
              <p className="text-xs text-muted-foreground mb-6">Aggregate budget across all trips</p>
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                      {pieData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[260px] flex flex-col items-center justify-center text-muted-foreground gap-2">
                  <Wallet className="h-12 w-12 opacity-10" />
                  <p className="text-sm">No budget data logged</p>
                  <p className="text-xs">Use Builder → Analytics tab to add costs</p>
                </div>
              )}
            </div>
          </div>

          {/* Stops per trip */}
          {stopsChart.length > 0 && (
            <div className="rounded-[2.5rem] border border-white/5 bg-white/[0.02] p-8 mb-6">
              <h3 className="text-xl font-bold mb-1 flex items-center gap-2"><BarChart2 className="h-5 w-5 text-emerald" /> Stops Per Trip</h3>
              <p className="text-xs text-muted-foreground mb-6">How many destinations in each trip</p>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={stopsChart} barSize={24}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                  <XAxis dataKey="name" stroke="#555" tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis stroke="#555" tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="stops" name="Stops" fill="#34D399" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Budget per trip table */}
          {budgetData.length > 0 && (
            <div className="rounded-[2.5rem] border border-white/5 bg-white/[0.02] p-8">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2"><TrendingUp className="h-5 w-5 text-amber" /> Budget Per Trip</h3>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={budgetData} barSize={14}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                  <XAxis dataKey="name" stroke="#555" tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis stroke="#555" tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="transport" name="Transport" stackId="a" fill="#00F3FF" />
                  <Bar dataKey="hotel" name="Hotels" stackId="a" fill="#8B5CF6" />
                  <Bar dataKey="food" name="Food" stackId="a" fill="#F59E0B" />
                  <Bar dataKey="activities" name="Activities" stackId="a" fill="#34D399" />
                  <Bar dataKey="misc" name="Misc" stackId="a" fill="#F472B6" radius={[6, 6, 0, 0]} />
                  <Legend />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {trips.length === 0 && (
            <div className="text-center py-20 text-muted-foreground rounded-[2rem] border border-dashed border-border/40">
              <Sparkles className="h-20 w-20 mx-auto mb-4 opacity-10" />
              <p className="text-2xl font-bold text-white/20 mb-2">No trip data yet</p>
              <p className="text-sm">Create trips and add stops to see your analytics come to life.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
