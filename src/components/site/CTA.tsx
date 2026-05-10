import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function CTA() {
  return (
    <section id="pricing" className="py-32">
      <div className="container-tight">
        <div className="relative overflow-hidden rounded-[2.5rem] p-10 md:p-16 text-center bg-night text-white shadow-float">
          <div className="absolute inset-0 -z-0 opacity-50">
            <div className="absolute -top-24 left-1/4 h-[24rem] w-[24rem] rounded-full bg-violet/40 blur-3xl animate-drift" />
            <div className="absolute -bottom-24 right-1/4 h-[24rem] w-[24rem] rounded-full bg-cyan/40 blur-3xl animate-drift [animation-delay:-7s]" />
          </div>
          <div className="relative">
            <h2 className="font-display text-4xl md:text-6xl font-semibold tracking-tight">
              Your next trip is <span className="text-gradient">already waiting</span>.
            </h2>
            <p className="mt-5 text-white/70 max-w-xl mx-auto">
              Free to start. No credit card. Bring your dreams, we&apos;ll bring the canvas.
            </p>
            <div className="mt-8 flex justify-center">
              <Button asChild variant="hero" size="xl">
                <Link to="/auth?mode=signup">
                  Plan my first trip <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
