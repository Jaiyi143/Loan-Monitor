import { useEffect } from "react";
import { User } from "lucide-react";
import { PasswordForm } from "../../components/PasswordForm";
import { PhoneSignInForm } from "../../components/PhoneSignInForm";
import { useAuth } from "../../context/AuthContext";

export function Profile() {
  const { profile, refreshProfile } = useAuth();

  useEffect(() => {
    refreshProfile();
    window.addEventListener("focus", refreshProfile);
    return () => window.removeEventListener("focus", refreshProfile);
  }, [refreshProfile]);

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Profile</h1>
        <p className="mt-1 text-sm text-slate-600">Your borrower account details, phone sign-in, and password.</p>
      </div>

      <div className="ui-card p-5 sm:p-6 text-sm">
        <div className="mb-4 flex items-center gap-2">
          <User className="h-4 w-4 text-slate-500" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-950">Account Details</h2>
        </div>
        <dl className="divide-y divide-slate-100">
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-slate-500">Full name</dt>
            <dd className="font-medium text-slate-950">{profile?.full_name}</dd>
          </div>
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-slate-500">Email</dt>
            <dd className="font-medium text-slate-950">{profile?.email}</dd>
          </div>
          <div className="flex justify-between gap-4 pt-2.5">
            <dt className="text-slate-500">Phone</dt>
            <dd className="font-medium text-slate-950 tabular-nums">{profile?.phone ?? "—"}</dd>
          </div>
        </dl>
      </div>

      <PhoneSignInForm
        key={`${profile?.phone ?? ""}:${profile?.sign_in_phone ?? ""}`}
        contactPhone={profile?.phone ?? null}
        signInPhone={profile?.sign_in_phone ?? null}
        onSaved={refreshProfile}
      />
      <PasswordForm />
    </div>
  );
}
