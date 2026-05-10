import { useState } from "react";
import { motion } from "framer-motion";
import { Wallet, TrendingUp, AlertTriangle, CheckCircle2, Sparkles } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

const MOCK_ANALYTICS = [
  { name: "Tokyo", cost: 45000, prediction: 42000 },
  { name: "Paris", cost: 38000, prediction: 40000 },
  { name: "Bali", cost: 12000, prediction: 15000 },
  { name: "Mumbai", cost: 8000, prediction: 7500 },
];

export default function BudgetAnalyticsPage() {
  return (
    <div className="p-10 text-white min-h-screen">
      <div className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Budget Intelligence</h1>
        <p className="text-muted-foreground italic">Powered by the Elite 10,000 Record Synthetic Engine</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        <div className="lg:col-span-2 glass-strong p-8 rounded-[2.5rem] border border-white/5">
          <h3 className="text-xl font-bold mb-6">Price Volatility Index (Next 6 Months)</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MOCK_ANALYTICS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="name" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip contentStyle={{ backgroundColor: "#0A0C14", border: "1px solid #ffffff20", borderRadius: "1rem" }} />
                <Line type="monotone" dataKey="cost" stroke="#00F3FF" strokeWidth={3} dot={{ fill: "#00F3FF" }} />
                <Line type="monotone" dataKey="prediction" stroke="#8B5CF6" strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-strong p-6 rounded-3xl border border-emerald/20 bg-emerald/5">
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle2 className="text-emerald h-5 w-5" />
              <p className="text-sm font-bold text-emerald uppercase tracking-widest">Saving Alert</p>
            </div>
            <p className="text-2xl font-bold text-white">₹12,400 Saved</p>
            <p className="text-xs text-muted-foreground mt-1">AI optimized your Tokyo stay for off-peak dates.</p>
          </div>
          
          <div className="glass-strong p-6 rounded-3xl border border-amber/20 bg-amber/5">
            <div className="flex items-center gap-3 mb-2">
              <AlertTriangle className="text-amber h-5 w-5" />
              <p className="text-sm font-bold text-amber uppercase tracking-widest">Surge Warning</p>
            </div>
            <p className="text-2xl font-bold text-white">1.8x Inflation</p>
            <p className="text-xs text-muted-foreground mt-1">Paris Olympics surge detected. Recommending alternative dates.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
