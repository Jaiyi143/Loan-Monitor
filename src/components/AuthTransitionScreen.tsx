import { Landmark, Loader2, ShieldCheck } from "lucide-react";

export function AuthTransitionScreen({
  title = "Loan Monitor",
  message = "Authenticating...",
  subtext = "Securing your session and verifying access",
}: {
  title?: string;
  message?: string;
  subtext?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-canvas/90 px-4 backdrop-blur-sm transition-opacity duration-200"
    >
      <div className="ui-card w-full max-w-xs overflow-hidden shadow-lg">
        <div className="h-1 w-full animate-pulse bg-gradient-to-r from-slate-900 via-blue-900 to-amber-700" />
        <div className="flex flex-col items-center p-6 text-center">
          <div className="relative flex h-14 w-14 items-center justify-center">
            <span
              className="absolute inset-0 animate-spin rounded-full border-2 border-slate-200 border-t-blue-900 border-r-amber-700"
              aria-hidden="true"
            />
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
              <Landmark className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>

          <div className="mt-4 flex items-center gap-1.5 text-sm font-semibold tracking-tight text-slate-950">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-900" aria-hidden="true" />
            <span>{message}</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">{subtext}</p>

          <div className="mt-4 flex items-center gap-1 text-[11px] font-medium text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{title}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
