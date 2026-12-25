import { Home, Navigation, Store } from "lucide-react";

interface TrackingMapProps {
  restaurantName: string;
  destinationLabel: string;
  progress: number;
  etaMinutes: number;
  partnerName?: string;
}

export function TrackingMap({
  restaurantName,
  destinationLabel,
  progress,
  etaMinutes,
  partnerName,
}: TrackingMapProps) {
  const clamped = Math.max(0, Math.min(100, progress));
  const t = clamped / 100;
  // Quadratic Bezier interpolation from (65,165) via (240,30) to (435,145)
  const p0 = { x: 65, y: 165 };
  const p1 = { x: 240, y: 30 };
  const p2 = { x: 435, y: 145 };
  const riderX = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x;
  const riderY = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-slate-50 via-orange-50/40 to-slate-100 dark:from-slate-900 dark:via-slate-800/80 dark:to-slate-900">
      <div className="absolute left-3 top-3 z-10 flex items-center gap-2 rounded-full bg-background/90 px-3 py-1 text-xs font-medium shadow-sm backdrop-blur border border-border/70">
        <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
        Simulated Route View · Demo Coordinates
      </div>
      {etaMinutes > 0 && (
        <div className="absolute right-3 top-3 z-10 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground shadow-sm">
          ETA ~{etaMinutes} min
        </div>
      )}

      <svg viewBox="0 0 500 220" className="h-56 w-full sm:h-64" role="img" aria-label="Simulated delivery route map">
        {/* Decorative city grid */}
        <defs>
          <pattern id="fr-grid" width="36" height="36" patternUnits="userSpaceOnUse">
            <path d="M 36 0 L 0 0 0 36" fill="none" stroke="currentColor" className="text-slate-300/60 dark:text-slate-700/60" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="500" height="220" fill="url(#fr-grid)" />
        {/* Stylized avenues */}
        <path d="M 0 110 Q 170 90 500 120" stroke="currentColor" className="text-white dark:text-slate-700/70" strokeWidth="12" fill="none" />
        <path d="M 140 0 L 185 220" stroke="currentColor" className="text-white dark:text-slate-700/70" strokeWidth="10" fill="none" />
        <path d="M 340 0 L 315 220" stroke="currentColor" className="text-white dark:text-slate-700/70" strokeWidth="8" fill="none" />

        {/* Full planned route */}
        <path
          d="M 65 165 Q 240 30 435 145"
          stroke="currentColor"
          className="text-slate-300 dark:text-slate-600"
          strokeWidth="5"
          strokeDasharray="8 8"
          fill="none"
          strokeLinecap="round"
        />
        {/* Active progress route */}
        <path
          d="M 65 165 Q 240 30 435 145"
          stroke="#ea580c"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${clamped} 100`}
        />

        {/* Restaurant pin */}
        <g transform="translate(65, 165)">
          <circle r="16" className="fill-primary/15" />
          <circle r="10" className="fill-white stroke-primary" strokeWidth="3" />
        </g>

        {/* Customer pin */}
        <g transform="translate(435, 145)">
          <circle r="16" className="fill-emerald-500/15" />
          <circle r="10" className="fill-white stroke-emerald-600" strokeWidth="3" />
        </g>

        {/* Moving rider marker */}
        <g transform={`translate(${riderX}, ${riderY})`} className="transition-all duration-700 ease-out">
          <circle r="18" className="fill-primary/20 animate-ping" />
          <circle r="12" className="fill-primary shadow-md" />
          <circle r="4" className="fill-white" />
        </g>
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-card/80 px-4 py-2.5 text-xs">
        <span className="flex items-center gap-1.5 font-medium text-foreground">
          <Store className="size-3.5 text-primary" />
          {restaurantName}
        </span>
        {partnerName && (
          <span className="flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 font-medium text-primary">
            <Navigation className="size-3" />
            {partnerName} · {clamped}% complete
          </span>
        )}
        <span className="flex items-center gap-1.5 font-medium text-foreground truncate max-w-[210px]">
          <Home className="size-3.5 text-emerald-600 shrink-0" />
          {destinationLabel}
        </span>
      </div>
    </div>
  );
}
