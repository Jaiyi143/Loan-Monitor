import { Link, useNavigate } from "react-router-dom";
import { KeyRound, Landmark, Loader2 } from "lucide-react";
import { PasswordForm } from "../components/PasswordForm";
import { useAuth } from "../context/AuthContext";

export function ResetPassword() {
  const { authLoading, isPasswordRecovery, finishPasswordRecovery } = useAuth();
  const navigate = useNavigate();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-center gap-2.5 text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
            <Landmark className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-base font-semibold tracking-tight">Loan Monitor</span>
        </div>

        {authLoading ? (
          <div className="ui-card flex items-center justify-center gap-2.5 p-6 text-center">
            <Loader2 className="h-4 w-4 animate-spin text-blue-900" aria-hidden="true" />
            <p role="status" className="text-sm text-slate-600">
              Checking reset link...
            </p>
          </div>
        ) : isPasswordRecovery ? (
          <PasswordForm
            onSuccess={() => {
              finishPasswordRecovery();
              void navigate("/", { replace: true });
            }}
          />
        ) : (
          <div className="ui-card overflow-hidden">
            <div className="h-1 w-full bg-gradient-to-r from-slate-900 via-blue-900 to-amber-700" />
            <div className="p-6">
              <div className="flex items-center gap-2.5">
                <KeyRound className="h-5 w-5 text-slate-500" aria-hidden="true" />
                <h1 className="text-base font-semibold text-slate-950">Reset link unavailable</h1>
              </div>
              <p className="mt-2 text-sm text-slate-600">
                Open a password reset link from your email to continue.
              </p>
              <Link
                to="/login?reset=1"
                className="mt-4 inline-block text-sm font-medium text-blue-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded"
              >
                Request a new reset link
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
