import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Landmark, LayoutDashboard, Loader2, LogOut, Menu, ReceiptText, User, Users, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { AuthTransitionScreen } from "./AuthTransitionScreen";

const ADMIN_LINKS = [
  { to: "/admin", label: "Dashboard", end: true, Icon: LayoutDashboard },
  { to: "/admin/clients", label: "Clients", end: false, Icon: Users },
  { to: "/admin/loans", label: "Loans", end: false, Icon: ReceiptText },
];

const CLIENT_LINKS = [
  { to: "/my-loans", label: "My Loans", end: false, Icon: ReceiptText },
  { to: "/profile", label: "Profile", end: true, Icon: User },
];

export function Layout() {
  const { profile, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutStep, setSignOutStep] = useState("Signing out securely...");

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    setSignOutStep("Signing out securely...");
    try {
      await new Promise((r) => setTimeout(r, 500));
      setSignOutStep("Clearing session...");
      await new Promise((r) => setTimeout(r, 500));
      await signOut();
    } finally {
      setSigningOut(false);
    }
  };

  const links = profile?.role === "admin" ? ADMIN_LINKS : CLIENT_LINKS;
  const homePath = profile?.role === "admin" ? "/admin" : "/my-loans";
  const roleLabel = profile?.role === "admin" ? "Lender Admin" : "Borrower";

  return (
    <div className="min-h-screen bg-canvas text-slate-950 flex flex-col">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="h-0.5 w-full bg-gradient-to-r from-slate-900 via-blue-900 to-amber-700" />
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-7">
            <NavLink
              to={homePath}
              className="flex items-center gap-2.5 font-semibold text-slate-950 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white shadow-xs">
                <Landmark className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="tracking-tight text-base">Loan Monitor</span>
            </NavLink>

            <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
              {links.map(({ to, label, end, Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 ${
                      isActive
                        ? "bg-slate-900 text-white shadow-xs"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <div className="flex items-center gap-2.5 border-r border-slate-200 pr-3">
              <div className="text-right">
                <div className="text-sm font-medium text-slate-900 leading-tight">{profile?.full_name}</div>
                <div className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  {roleLabel}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              disabled={signingOut}
              aria-busy={signingOut}
              className="ui-btn-secondary py-1.5 px-3"
            >
              {signingOut ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{signingOut ? "Signing out..." : "Sign out"}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile">
              {links.map(({ to, label, end, Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium ${
                      isActive ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
            <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
              <div>
                <div className="text-sm font-medium text-slate-900">{profile?.full_name}</div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500">{roleLabel}</div>
              </div>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                disabled={signingOut}
                aria-busy={signingOut}
                className="ui-btn-secondary py-1.5 px-3"
              >
                {signingOut ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{signingOut ? "Signing out..." : "Sign out"}</span>
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>

      {signingOut && (
        <AuthTransitionScreen
          title="Loan Monitor"
          message={signOutStep}
          subtext="Closing active session and returning to sign in"
        />
      )}
    </div>
  );
}
