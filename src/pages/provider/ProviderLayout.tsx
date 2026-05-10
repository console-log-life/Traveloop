import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useUser, SignOutButton } from "@clerk/clerk-react";
import {
  Plane, Hotel, UtensilsCrossed, Sparkles, LayoutDashboard,
  LogOut, ChevronRight, MapPin, TrendingUp, Settings, Zap
} from "lucide-react";

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: "Overview", path: "/provider", color: "text-cyan" },
  { icon: Plane, label: "Flight Listings", path: "/provider/flights", color: "text-blue-400" },
  { icon: Hotel, label: "Hotel Listings", path: "/provider/hotels", color: "text-violet" },
  { icon: UtensilsCrossed, label: "Restaurants", path: "/provider/restaurants", color: "text-amber" },
  { icon: MapPin, label: "Attractions", path: "/provider/attractions", color: "text-emerald" },
  { icon: TrendingUp, label: "Analytics", path: "/provider/analytics", color: "text-pink-400" },
  { icon: Settings, label: "Settings", path: "/provider/settings", color: "text-slate-400" },
];

function ProviderSidebar() {
  const location = useLocation();
  const { user } = useUser();

  const isActive = (path: string) => {
    if (path === "/provider") return location.pathname === "/provider";
    return location.pathname.startsWith(path);
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-[260px] bg-[#08090E] border-r border-white/[0.06] flex flex-col z-[100] overflow-y-auto">
      {/* Branding */}
      <div className="px-5 pt-6 pb-2">
        <div className="flex items-center gap-3 mb-1">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-violet to-pink-500 flex items-center justify-center shrink-0">
            <Zap className="text-white h-4 w-4" />
          </div>
          <div>
            <span className="text-sm font-bold tracking-tight text-white">Traveloop</span>
            <p className="text-[9px] font-bold text-violet uppercase tracking-widest">Provider Portal</p>
          </div>
        </div>
      </div>

      {/* Back to traveler */}
      <div className="px-3 mb-4 mt-3">
        <Link
          to="/dashboard"
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white/50 text-xs font-bold hover:text-white hover:bg-white/[0.08] transition-all"
        >
          ← Switch to Traveler View
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-0.5 py-2">
        <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/20 px-3 mb-2 mt-2">Manage Listings</p>
        {NAV_ITEMS.map(item => {
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all relative text-[13px] font-medium ${
                active
                  ? "bg-white/[0.08] text-white"
                  : "text-white/45 hover:bg-white/[0.04] hover:text-white/80"
              }`}
            >
              {active && (
                <motion.div layoutId="provider-nav-pill" className="absolute left-0 w-[3px] h-4 bg-violet rounded-full" />
              )}
              <item.icon className={`h-4 w-4 shrink-0 transition-colors ${active ? item.color : ""}`} />
              {item.label}
              {active && <ChevronRight className="ml-auto h-3 w-3 text-white/20" />}
            </Link>
          );
        })}
      </nav>

      {/* User Card */}
      <div className="p-3 mt-auto">
        <div className="p-4 rounded-2xl bg-violet/5 border border-violet/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-violet/30 to-pink-500/30 border border-white/20 overflow-hidden flex items-center justify-center shrink-0">
              {user?.imageUrl
                ? <img src={user.imageUrl} alt={user.firstName || "Avatar"} className="h-full w-full object-cover" />
                : <span className="font-bold text-violet text-xs">{user?.firstName?.[0] ?? "P"}</span>
              }
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold text-white truncate">{user?.fullName ?? "Provider"}</p>
              <p className="text-[9px] font-bold text-violet uppercase tracking-widest">Service Provider</p>
            </div>
          </div>
          <SignOutButton>
            <button className="w-full py-1.5 rounded-xl border border-white/10 text-[11px] font-bold text-white/35 hover:text-white hover:bg-white/5 transition-all flex items-center justify-center gap-1.5">
              <LogOut className="h-3 w-3" /> Sign Out
            </button>
          </SignOutButton>
        </div>
      </div>
    </aside>
  );
}

export function ProviderLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex bg-[#08090E] min-h-screen">
      <ProviderSidebar />
      <main className="flex-1 pl-[260px] overflow-x-hidden min-h-screen">{children}</main>
    </div>
  );
}
