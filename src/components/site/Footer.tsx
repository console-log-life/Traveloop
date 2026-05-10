import logo from "@/assets/logo.png";

export function Footer() {
  return (
    <footer className="border-t border-border/60 mt-32">
      <div className="container-tight py-12 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full overflow-hidden shadow-glow">
            <img src={logo} alt="Traveloop Logo" className="h-full w-full object-cover scale-150" />
          </span>
          <span className="font-display text-lg font-semibold">Traveloop</span>
          <span className="text-xs text-muted-foreground ml-3">Personalized travel planning, made easy.</span>
        </div>
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Traveloop. Designed for explorers.</p>
      </div>
    </footer>
  );
}
