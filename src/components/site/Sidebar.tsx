import { LayoutDashboard, Sparkles, Wallet, Briefcase, BookOpen, Share2, User, LogOut, ChevronRight, PlusCircle, Zap, Building2 } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useUser, SignOutButton } from "@clerk/clerk-react";
import { api } from "@/lib/api";
import { useState, useEffect } from "react";
import { NewTripModal } from "@/components/NewTripModal";

const NAV_SECTIONS = [
  {
    label: "Plan",
    items: [
      { icon: LayoutDashboard, label: "My Trips", path: "/dashboard", color: "text-cyan" },
      { icon: Zap, label: "Discover & Plan", path: "/explore", color: "text-violet" },
      { icon: Sparkles, label: "Activities", path: "/activities", color: "text-pink-400" },
    ]
  },
  {
    label: "Manage",
    items: [
      { icon: Wallet, label: "Budget", path: "/budget", color: "text-emerald" },
      { icon: Briefcase, label: "Packing", path: "/packing", color: "text-amber" },
      { icon: BookOpen, label: "Journal", path: "/journal", color: "text-rose" },
      { icon: Share2, label: "Shared Trips", path: "/shared", color: "text-indigo" },
    ]
  },
  {
    label: "Account",
    items: [
      { icon: User, label: "Profile", path: "/profile", color: "text-sky" },
      { icon: Settings, label: "Admin", path: "/admin", color: "text-slate-400" },
    ]
  }
];

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useUser();
  const [trips, setTrips] = useState<any[]>([]);
  const [tripsExpanded, setTripsExpanded] = useState(true);
  const [showNewTripModal, setShowNewTripModal] = useState(false);

  useEffect(() => {
    api.get("/trips").then(setTrips).catch(() => {});
  }, [location.pathname]);

  const isActive = (path: string) => {
    if (path === "/dashboard") return location.pathname === "/dashboard" || location.pathname === "/";
    if (path === "/builder") return location.pathname === "/builder";
    return location.pathname === path;
  };

  return (
    <>
    <aside className="fixed left-0 top-0 h-screen w-[260px] bg-[#08090E] border-r border-white/[0.06] flex flex-col z-[100] overflow-y-auto">
      {/* Branding */}
      <div className="flex items-center gap-3 px-5 pt-6 pb-5">
        <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-cyan to-violet flex items-center justify-center shrink-0">
          <Sparkles className="text-white h-4 w-4" />
        </div>
        <span className="text-lg font-bold tracking-tight text-white">Traveloop</span>
      </div>

      {/* Quick Create Trip Button */}
      <div className="px-3 mb-3">
        <button
          onClick={() => setShowNewTripModal(true)}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan/20 to-violet/20 border border-cyan/20 text-white text-sm font-bold hover:from-cyan/30 hover:to-violet/30 transition-all"
        >
          <PlusCircle className="h-4 w-4 text-cyan" />
          New Trip
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-5 py-2">
        {NAV_SECTIONS.map(section => (
          <div key={section.label}>
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/20 px-3 mb-1.5">{section.label}</p>
            <div className="space-y-0.5">
              {section.items.map(item => {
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
                      <motion.div layoutId="nav-pill" className="absolute left-0 w-[3px] h-4 bg-cyan rounded-full" />
                    )}
                    <item.icon className={`h-4 w-4 shrink-0 transition-colors ${active ? item.color : ""}`} />
                    {item.label}
                    {active && <ChevronRight className="ml-auto h-3 w-3 text-white/20" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

        {/* Recent Trips */}
        {trips.length > 0 && (
          <div>
            <button
              onClick={() => setTripsExpanded(v => !v)}
              className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-white/20 px-3 mb-1.5 hover:text-white/40 transition-colors w-full"
            >
              Recent Trips
              <ChevronRight className={`h-2.5 w-2.5 transition-transform ${tripsExpanded ? "rotate-90" : ""}`} />
            </button>
            <AnimatePresence>
              {tripsExpanded && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="space-y-0.5 overflow-hidden">
                  {trips.slice(0, 6).map(trip => {
                    const active = location.search.includes(trip.id);
                    return (
                      <Link
                        key={trip.id}
                        to={`/builder?id=${trip.id}`}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12px] font-medium transition-all ${
                          active ? "bg-white/[0.08] text-white" : "text-white/35 hover:bg-white/[0.04] hover:text-white/70"
                        }`}
                      >
                        <div className="h-1.5 w-1.5 rounded-full bg-cyan/50 shrink-0" />
                        <span className="truncate">{trip.title}</span>
                      </Link>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </nav>

      {/* User Card */}
      <div className="p-3 mt-auto">
        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-cyan/30 to-violet/30 border border-white/20 overflow-hidden flex items-center justify-center shrink-0">
              {user?.imageUrl
                ? <img src={user.imageUrl} alt={user.firstName || "Avatar"} className="h-full w-full object-cover" />
                : <span className="font-bold text-cyan text-xs">{user?.firstName?.[0] ?? "A"}</span>
              }
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold text-white truncate">{user?.fullName ?? "Aashuti Gambhir"}</p>
              <p className="text-[9px] font-bold text-cyan uppercase tracking-widest">Active Voyager</p>
            </div>
          </div>
          <SignOutButton>
            <button className="w-full mt-3 py-1.5 rounded-xl border border-white/10 text-[11px] font-bold text-white/35 hover:text-white hover:bg-white/5 transition-all flex items-center justify-center gap-1.5">
              <LogOut className="h-3 w-3" /> Sign Out
            </button>
          </SignOutButton>
        </div>
      </div>
    </aside>

    {/* New Trip Modal — rendered outside <aside> so it overlays the full screen */}
    <AnimatePresence>
      {showNewTripModal && (
        <NewTripModal onClose={() => {
          setShowNewTripModal(false);
          // Refresh recent trips after creating
          api.get("/trips").then(setTrips).catch(() => {});
        }} />
      )}
    </AnimatePresence>
    </>
  );
}
