import { SignIn, SignUp } from "@clerk/clerk-react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Compass } from "lucide-react";

export default function AuthPage() {
  const [params] = useSearchParams();
  const mode = params.get("mode") === "signup" ? "signup" : "signin";

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-night" />
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 -left-24 h-[28rem] w-[28rem] rounded-full bg-violet/40 blur-3xl animate-drift" />
        <div className="absolute bottom-0 -right-24 h-[26rem] w-[26rem] rounded-full bg-cyan/40 blur-3xl animate-drift [animation-delay:-6s]" />
      </div>

      <div className="container-tight grid min-h-screen place-items-center py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full flex flex-col items-center"
        >
          <Link to="/" className="mb-8 flex items-center gap-2 text-white">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-aurora shadow-glow">
              <Compass className="h-4 w-4 text-white" />
            </span>
            <span className="font-display text-xl font-semibold">Traveloop</span>
          </Link>

          <div className="clerk-auth-container glass-strong rounded-[2.5rem] p-4 shadow-float">
            {mode === "signin" ? (
              <SignIn 
                appearance={{
                  elements: {
                    card: "bg-transparent shadow-none border-none",
                    headerTitle: "text-white font-display text-2xl",
                    headerSubtitle: "text-muted-foreground",
                    socialButtonsBlockButton: "bg-white/5 border-white/10 text-white hover:bg-white/10",
                    formButtonPrimary: "bg-cyan hover:bg-cyan/90 text-white shadow-glow",
                    footerActionLink: "text-cyan hover:text-cyan/80",
                    dividerLine: "bg-white/10",
                    dividerText: "text-muted-foreground",
                    formFieldLabel: "text-white/70",
                    formFieldInput: "bg-white/5 border-white/10 text-white",
                  }
                }}
                signUpUrl="/auth?mode=signup"
              />
            ) : (
              <SignUp 
                appearance={{
                  elements: {
                    card: "bg-transparent shadow-none border-none",
                    headerTitle: "text-white font-display text-2xl",
                    headerSubtitle: "text-muted-foreground",
                    socialButtonsBlockButton: "bg-white/5 border-white/10 text-white hover:bg-white/10",
                    formButtonPrimary: "bg-cyan hover:bg-cyan/90 text-white shadow-glow",
                    footerActionLink: "text-cyan hover:text-cyan/80",
                    dividerLine: "bg-white/10",
                    dividerText: "text-muted-foreground",
                    formFieldLabel: "text-white/70",
                    formFieldInput: "bg-white/5 border-white/10 text-white",
                  }
                }}
                signInUrl="/auth?mode=signin"
              />
            )}
          </div>
        </motion.div>
      </div>
    </main>
  );
}
