import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ClerkProvider } from "@clerk/clerk-react";
import { Sidebar } from "@/components/site/Sidebar";

import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Builder from "./pages/Builder";
import PublicView from "./pages/PublicView";
import NotFound from "./pages/NotFound";
import Explore from "./pages/Explore";
import BudgetAnalytics from "./pages/BudgetAnalytics";
import Activities from "./pages/Activities";
import AdminPage from "./pages/Admin";

// ─── Admin Dashboard ──────────────────────────────────────────────
const AdminDashboard = () => (
  <div className="p-10 text-white min-h-screen">
    <div className="mb-12">
      <h1 className="text-4xl font-bold tracking-tight mb-2">Admin: System Intelligence</h1>
      <p className="text-muted-foreground">Monitor AI engine performance and dataset health</p>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
      {[
        { label: "Synthetic Records", value: "10,000", color: "cyan" },
        { label: "AI Confidence Score", value: "94.2%", color: "violet" },
        { label: "Economic Engine", value: "Active", color: "emerald" },
      ].map(({ label, value, color }) => (
        <div key={label} className={`rounded-[2rem] border border-${color}/20 bg-${color}/5 p-8 relative overflow-hidden`}>
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">{label}</p>
          <p className={`text-5xl font-bold text-${color}`}>{value}</p>
        </div>
      ))}
    </div>
    <div className="rounded-[2rem] border border-white/5 bg-white/[0.02] p-8">
      <h2 className="text-xl font-bold mb-6">User Mode vs Admin Mode</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-cyan uppercase tracking-widest">User Access</h3>
          {["Dashboard — My Trips", "Explore — Search by Budget", "Builder — Plan Itinerary", "Packing — Smart Lists", "Budget — AI Estimates"].map(f => (
            <div key={f} className="flex items-center gap-3 text-sm text-muted-foreground">
              <div className="h-1.5 w-1.5 rounded-full bg-cyan" />{f}
            </div>
          ))}
        </div>
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-violet uppercase tracking-widest">Admin Access</h3>
          {["System Intelligence Dashboard", "Dataset Performance Monitor", "AI Prediction Accuracy Metrics", "Economic Simulation Controls", "User Activity Overview"].map(f => (
            <div key={f} className="flex items-center gap-3 text-sm text-muted-foreground">
              <div className="h-1.5 w-1.5 rounded-full bg-violet" />{f}
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

// ─── Stub Pages for remaining sidebar items ────────────────────────
const JournalPage = () => (
  <div className="p-10 text-white min-h-screen">
    <div className="mb-12">
      <h1 className="text-4xl font-bold mb-2">Travel Journal</h1>
      <p className="text-muted-foreground">Your memories, notes, and reflections</p>
    </div>
    <div className="rounded-[2.5rem] border-2 border-dashed border-white/10 flex flex-col items-center justify-center py-40">
      <div className="text-6xl mb-6">📓</div>
      <p className="text-xl font-bold mb-2">Start Writing</p>
      <p className="text-muted-foreground text-sm">Add notes while planning your trips — they sync automatically.</p>
    </div>
  </div>
);

const SharedTripsPage = () => (
  <div className="p-10 text-white min-h-screen">
    <h1 className="text-4xl font-bold mb-2">Shared Trips</h1>
    <p className="text-muted-foreground mb-12">Collaborating with travel companions</p>
    <div className="rounded-[2.5rem] border-2 border-dashed border-white/10 flex flex-col items-center justify-center py-40">
      <div className="text-6xl mb-6">🤝</div>
      <p className="text-xl font-bold mb-2">No Shared Trips Yet</p>
      <p className="text-muted-foreground text-sm">Open a trip in the Builder and hit the Share button to invite collaborators.</p>
    </div>
  </div>
);

const ProfilePage = () => (
  <div className="p-10 text-white min-h-screen">
    <h1 className="text-4xl font-bold mb-2">Profile</h1>
    <p className="text-muted-foreground mb-12">Your travel persona and preferences</p>
    <div className="max-w-xl rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 space-y-4">
      {["Budget Style: Mid-Range Traveler", "Preferred Climate: Temperate", "Top Destination: East Asia", "AI Preference: Balanced Suggestions"].map(item => (
        <div key={item} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
          <span className="text-sm text-muted-foreground">{item.split(":")[0]}</span>
          <span className="text-sm font-bold">{item.split(":")[1]}</span>
        </div>
      ))}
    </div>
  </div>
);

const PackingPage = () => (
  <div className="p-10 text-white min-h-screen">
    <h1 className="text-4xl font-bold mb-2">Packing Lists</h1>
    <p className="text-muted-foreground mb-12">Access your packing list through the Builder for any trip.</p>
    <div className="rounded-[2.5rem] border-2 border-dashed border-white/10 flex flex-col items-center justify-center py-40">
      <div className="text-6xl mb-6">🧳</div>
      <p className="text-xl font-bold">Open a Trip Builder</p>
      <p className="text-muted-foreground text-sm mt-2">Navigate to a trip and switch to the Packing tab.</p>
    </div>
  </div>
);

// ─── App ─────────────────────────────────────────────────────────
const queryClient = new QueryClient();
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

const Layout = ({ children }: { children: React.ReactNode }) => (
  <div className="flex bg-[#08090E] min-h-screen">
    <Sidebar />
    <main className="flex-1 pl-[260px] overflow-x-hidden min-h-screen">{children}</main>
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Public */}
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/share/:id" element={<PublicView />} />

              {/* User Routes */}
              <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
              <Route path="/builder" element={<ProtectedRoute><Layout><Builder /></Layout></ProtectedRoute>} />
              <Route path="/explore" element={<ProtectedRoute><Layout><Explore /></Layout></ProtectedRoute>} />
              <Route path="/activities" element={<ProtectedRoute><Layout><Activities /></Layout></ProtectedRoute>} />
              <Route path="/budget" element={<ProtectedRoute><Layout><BudgetAnalytics /></Layout></ProtectedRoute>} />
              <Route path="/packing" element={<ProtectedRoute><Layout><PackingPage /></Layout></ProtectedRoute>} />
              <Route path="/journal" element={<ProtectedRoute><Layout><JournalPage /></Layout></ProtectedRoute>} />
              <Route path="/shared" element={<ProtectedRoute><Layout><SharedTripsPage /></Layout></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><Layout><ProfilePage /></Layout></ProtectedRoute>} />

              {/* Admin Route */}
              <Route path="/admin" element={<ProtectedRoute><Layout><AdminPage /></Layout></ProtectedRoute>} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </ClerkProvider>
  </QueryClientProvider>
);

export default App;
