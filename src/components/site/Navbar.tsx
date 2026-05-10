import { Link, NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/ThemeProvider";
import { useAuth } from "@clerk/clerk-react";
import logo from "@/assets/logo.png";

export function Navbar() {
  const { theme, toggle } = useTheme();
  const { isSignedIn } = useAuth();

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50 px-4 pt-4"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between rounded-full glass px-5 py-3 shadow-soft">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-transparent overflow-hidden shadow-glow">
            <img src={logo} alt="Traveloop Logo" className="h-full w-full object-cover scale-150" />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight">Traveloop</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {[
            { to: "/#features", label: "Features" },
            { to: "/#how", label: "How it works" },
            { to: "/#pricing", label: "Pricing" },
          ].map((l) => (
            <a
              key={l.label}
              href={l.to}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme" className="rounded-full">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          {isSignedIn ? (
            <Button asChild variant="hero" size="sm">
              <NavLink to="/dashboard">Dashboard</NavLink>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link to="/auth">Sign in</Link>
              </Button>
              <Button asChild variant="hero" size="sm">
                <Link to="/auth?mode=signup">Start planning</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </motion.header>
  );
}
