import { useEffect, useState } from "react";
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

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const handleSignOut = async () => {
    if (signingOut) return;
    setMobileOpen(false);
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
  const portalLabel = profile?.role === "admin" ? "Admin Portal" : "Borrower Portal";

  const renderSidebarBody = (navLabel: string, onNavigate?: () => void) => (
    <>
      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label={navLabel}>
        <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {portalLabel}
        </div>
        <div className="flex flex-col gap-1">
          {links.map(({ to, label, end, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 ${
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
        </div>
      </nav>

      <div className="mt-auto border-t border-slate-200 p-4 space-y-3">
        <div className="min-w-0">
          <div className="truncate text-sm font-medium text-slate-900 leading-tight">{profile?.full_name}</div>
          <div className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">
            {roleLabel}
          </div>
        </div>
        <button
          type="button"
          onClick={() => void handleSignOut()}
          disabled={signingOut}
          aria-busy={signingOut}
          className="ui-btn-secondary w-full py-2 px-3"
        >
          {signingOut ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{signingOut ? "Signing out..." : "Sign out"}</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-canvas text-slate-950 flex flex-col md:flex-row">
      {/* Desktop sidebar */}
      <aside
        aria-label="Sidebar"
        className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-60 lg:w-64 md:shrink-0 md:flex-col border-r border-slate-200 bg-white"
      >
        <div className="h-0.5 w-full shrink-0 bg-gradient-to-r from-slate-900 via-blue-900 to-amber-700" />
        <div className="flex items-center border-b border-slate-100 px-4 py-4">
          <NavLink
            to={homePath}
            className="flex items-center gap-2.5 font-semibold text-slate-950 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white shadow-xs">
              <Landmark className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="tracking-tight text-base">Loan Monitor</span>
          </NavLink>
        </div>

        {renderSidebarBody("Primary")}
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-sm md:hidden">
        <div className="h-0.5 w-full bg-gradient-to-r from-slate-900 via-blue-900 to-amber-700" />
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <NavLink
            to={homePath}
            className="flex items-center gap-2.5 font-semibold text-slate-950 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white shadow-xs">
              <Landmark className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="tracking-tight text-base">Loan Monitor</span>
          </NavLink>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-controls="mobile-sidebar"
            aria-expanded={mobileOpen}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile sidebar drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
          />
          <aside
            id="mobile-sidebar"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-xl"
          >
            <div className="h-0.5 w-full shrink-0 bg-gradient-to-r from-slate-900 via-blue-900 to-amber-700" />
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3.5">
              <NavLink
                to={homePath}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 font-semibold text-slate-950 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white shadow-xs">
                  <Landmark className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="tracking-tight text-base">Loan Monitor</span>
              </NavLink>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {renderSidebarBody("Mobile", () => setMobileOpen(false))}
          </aside>
        </div>
      )}

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="mx-auto w-full max-w-6xl">
          <Outlet />
        </div>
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
