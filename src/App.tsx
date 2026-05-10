import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ClerkProvider } from "@clerk/clerk-react";
import { Sidebar } from "@/components/site/Sidebar";

// Pages
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Builder from "./pages/Builder";
import PublicView from "./pages/PublicView";
import NotFound from "./pages/NotFound";
import Explore from "./pages/Explore";
import BudgetAnalytics from "./pages/BudgetAnalytics";
import Activities from "./pages/Activities";
import Journal from "./pages/Journal";
import Profile from "./pages/Profile";
import SharedTrips from "./pages/SharedTrips";

// Provider Portal
import { ProviderLayout } from "./pages/provider/ProviderLayout";
import ProviderOverview from "./pages/provider/ProviderOverview";
import ProviderFlights from "./pages/provider/ProviderFlights";
import ProviderHotels from "./pages/provider/ProviderHotels";
import ProviderRestaurants from "./pages/provider/ProviderRestaurants";
import ProviderAttractions from "./pages/provider/ProviderAttractions";
import ProviderAnalytics from "./pages/provider/ProviderAnalytics";
import ProviderSettings from "./pages/provider/ProviderSettings";

// Packing standalone page
import { Briefcase, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const PackingPage = () => (
  <div className="p-10 text-white min-h-screen flex flex-col items-center justify-center">
    <div className="h-24 w-24 rounded-3xl bg-amber/10 border border-amber/20 flex items-center justify-center mb-6">
      <Briefcase className="h-12 w-12 text-amber/30" />
    </div>
    <h1 className="text-3xl font-bold mb-2">Packing Lists</h1>
    <p className="text-muted-foreground mb-8 text-center max-w-sm">Your packing list lives inside the Trip Builder. Open any trip and switch to the Packing tab.</p>
    <Link to="/dashboard" className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber/10 border border-amber/20 text-amber font-bold hover:bg-amber/20 transition-all">
      Go to My Trips <ArrowRight className="h-4 w-4" />
    </Link>
  </div>
);

const queryClient = new QueryClient();
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

const UserLayout = ({ children }: { children: React.ReactNode }) => (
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

              {/* ── Traveler / User Routes ─────────────────────── */}
              <Route path="/dashboard" element={<ProtectedRoute><UserLayout><Dashboard /></UserLayout></ProtectedRoute>} />
              <Route path="/builder" element={<ProtectedRoute><UserLayout><Builder /></UserLayout></ProtectedRoute>} />
              <Route path="/explore" element={<ProtectedRoute><UserLayout><Explore /></UserLayout></ProtectedRoute>} />
              <Route path="/activities" element={<ProtectedRoute><UserLayout><Activities /></UserLayout></ProtectedRoute>} />
              <Route path="/budget" element={<ProtectedRoute><UserLayout><BudgetAnalytics /></UserLayout></ProtectedRoute>} />
              <Route path="/packing" element={<ProtectedRoute><UserLayout><PackingPage /></UserLayout></ProtectedRoute>} />
              <Route path="/journal" element={<ProtectedRoute><UserLayout><Journal /></UserLayout></ProtectedRoute>} />
              <Route path="/shared-trips" element={<ProtectedRoute><UserLayout><SharedTrips /></UserLayout></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><UserLayout><Profile /></UserLayout></ProtectedRoute>} />

              {/* ── Service Provider Portal ─────────────────────── */}
              <Route path="/provider" element={<ProtectedRoute><ProviderLayout><ProviderOverview /></ProviderLayout></ProtectedRoute>} />
              <Route path="/provider/flights" element={<ProtectedRoute><ProviderLayout><ProviderFlights /></ProviderLayout></ProtectedRoute>} />
              <Route path="/provider/hotels" element={<ProtectedRoute><ProviderLayout><ProviderHotels /></ProviderLayout></ProtectedRoute>} />
              <Route path="/provider/restaurants" element={<ProtectedRoute><ProviderLayout><ProviderRestaurants /></ProviderLayout></ProtectedRoute>} />
              <Route path="/provider/attractions" element={<ProtectedRoute><ProviderLayout><ProviderAttractions /></ProviderLayout></ProtectedRoute>} />
              <Route path="/provider/analytics" element={<ProtectedRoute><ProviderLayout><ProviderAnalytics /></ProviderLayout></ProtectedRoute>} />
              <Route path="/provider/settings" element={<ProtectedRoute><ProviderLayout><ProviderSettings /></ProviderLayout></ProtectedRoute>} />

              {/* Redirect old /admin to /provider */}
              <Route path="/admin" element={<ProtectedRoute><ProviderLayout><ProviderOverview /></ProviderLayout></ProtectedRoute>} />
              <Route path="/shared" element={<ProtectedRoute><UserLayout><SharedTrips /></UserLayout></ProtectedRoute>} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </ClerkProvider>
  </QueryClientProvider>
);

export default App;
