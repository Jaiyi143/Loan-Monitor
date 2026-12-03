import { useState, type FormEvent } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { Eye, EyeOff, Landmark, Loader2, Lock, ShieldCheck } from "lucide-react";
import { AuthTransitionScreen } from "../components/AuthTransitionScreen";
import { LegalModal, type LegalDocType } from "../components/LegalModal";
import { useAuth } from "../context/AuthContext";
import { normalizePhoneNumber } from "../lib/phoneNumber";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

export function Login({ createAccount = false }: { createAccount?: boolean }) {
  const { user, profile, loading } = useAuth();
  const [searchParams] = useSearchParams();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedPolicy, setAcceptedPolicy] = useState(false);
  const [legalDoc, setLegalDoc] = useState<LegalDocType | null>(null);
  const [resetMode, setResetMode] = useState(() => !createAccount && searchParams.get("reset") === "1");
  const [submitting, setSubmitting] = useState(false);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [authSubtext, setAuthSubtext] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const emailOnly = createAccount || resetMode;

  if (!resetMode && !submitting && !loading && user && profile) {
    return <Navigate to={profile.role === "admin" ? "/admin" : "/my-loans"} replace />;
  }

  const runSmoothTransition = async (
    firstMsg: string,
    firstSub: string,
    secondMsg: string,
    secondSub: string,
    elapsedMs: number,
  ) => {
    const remaining = Math.max(0, 1000 - elapsedMs);
    if (remaining === 0) return;
    setAuthMessage(firstMsg);
    setAuthSubtext(firstSub);
    const half = Math.floor(remaining / 2);
    await new Promise((r) => setTimeout(r, half));
    setAuthMessage(secondMsg);
    setAuthSubtext(secondSub);
    await new Promise((r) => setTimeout(r, remaining - half));
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const identifier = email.trim();
    const phoneNumber = identifier.includes("@") ? null : normalizePhoneNumber(identifier);
    if (!identifier.includes("@") && !phoneNumber) {
      setError("Enter your email address or a valid phone number.");
      return;
    }

    setSubmitting(true);
    setAuthMessage("Authenticating...");
    setAuthSubtext("Verifying your credentials...");
    const startedAt = Date.now();
    let succeeded = false;

    if (phoneNumber) {
      const { data, error: phoneError } = await supabase.functions.invoke<{ access_token: string; refresh_token: string }>(
        "phone-sign-in",
        { body: { phone: phoneNumber, password } },
      );
      if (phoneError || !data) {
        const status = phoneError instanceof FunctionsHttpError ? phoneError.context.status : undefined;
        setError(status === 401 ? "Invalid phone number or password."
          : status === 429 ? "Too many attempts. Try again later or sign in with email."
          : "Phone sign-in is temporarily unavailable. Try signing in with email.");
      } else {
        const { error: authError } = await supabase.auth.setSession(data);
        if (authError) setError(authError.message);
        else succeeded = true;
      }
    } else {
      const { error: authError } = await supabase.auth.signInWithPassword({ email: identifier, password });
      if (authError) setError(authError.message);
      else succeeded = true;
    }

    if (succeeded) {
      await runSmoothTransition(
        "Authenticated",
        "Credentials verified",
        "Loading your ledger...",
        "Preparing your dashboard...",
        Date.now() - startedAt,
      );
    }
    setAuthMessage(null);
    setAuthSubtext(null);
    setSubmitting(false);
  };

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/`,
    });

    if (resetError) {
      setError(resetError.message);
    } else {
      setNotice("If an account matches that email, a password reset link has been sent.");
    }
    setSubmitting(false);
  };

  const handleCreateAccount = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const name = fullName.trim();
    if (!name) {
      setError("Enter your full name.");
      return;
    }
    const contactPhone = normalizePhoneNumber(phone);
    if (!contactPhone) {
      setError("Enter a valid phone number, such as 0917 123 4567 or a number with its country code.");
      return;
    }

    setSubmitting(true);
    const { data, error: signupError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: name, contact_phone: contactPhone, borrower_registration: true },
        emailRedirectTo: `${window.location.origin}/`,
      },
    });

    if (signupError) {
      setError(signupError.message);
    } else if (!data.session) {
      setPassword("");
      setNotice("Confirm your email first, then sign in with your email or phone number.");
    }
    setSubmitting(false);
  };

  const submit = createAccount ? handleCreateAccount : resetMode ? handleReset : handleLogin;
  const actionLabel = createAccount ? "Create account" : resetMode ? "Send reset link" : "Sign in";
  const submittingLabel = createAccount
    ? "Creating account..."
    : resetMode
      ? "Sending reset link..."
      : "Authenticating...";
  const submittingSubtext = createAccount
    ? "Registering your borrower profile..."
    : resetMode
      ? "Preparing your password reset email..."
      : "Verifying credentials and loading your ledger...";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-md overflow-hidden ui-card shadow-sm">
        <div
          className={`h-1 w-full bg-gradient-to-r from-slate-900 via-blue-900 to-amber-700 ${
            submitting ? "animate-pulse" : ""
          }`}
        />
        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white shadow-xs">
              <Landmark className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-slate-950">
                {createAccount ? "Create a borrower account" : "Loan Monitor"}
              </h1>
              <p className="text-xs text-slate-500">
                {createAccount
                  ? "Register to track your loan schedule and balances"
                  : resetMode
                    ? "Reset your portal password via email"
                    : "Private lending & borrower portal"}
              </p>
            </div>
          </div>

          {!isSupabaseConfigured && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
            >
              Missing <code>VITE_SUPABASE_URL</code> or <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> in
              your environment. Copy <code>.env.example</code> to <code>.env</code> to connect.
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
            >
              {error}
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
            >
              {notice}
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4">
            {createAccount && (
              <div>
                <label htmlFor="full-name" className="block text-sm font-medium text-slate-800">
                  Full name
                </label>
                <input
                  id="full-name"
                  type="text"
                  required
                  maxLength={120}
                  autoComplete="name"
                  placeholder="Juan Dela Cruz"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="ui-input"
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-800">
                {emailOnly ? "Email address" : "Email or phone number"}
              </label>
              <input
                id="email"
                type={emailOnly ? "email" : "text"}
                required
                autoComplete={emailOnly ? "email" : "username"}
                autoCapitalize="none"
                spellCheck={false}
                placeholder={emailOnly ? "you@example.com" : "you@example.com or 0917 123 4567"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="ui-input"
              />
            </div>

            {createAccount && (
              <div>
                <label htmlFor="signup-phone" className="block text-sm font-medium text-slate-800">
                  Phone number
                </label>
                <input
                  id="signup-phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  aria-describedby="signup-phone-hint"
                  placeholder="0917 123 4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="ui-input tabular-nums"
                />
                <p id="signup-phone-hint" className="mt-1.5 text-xs text-slate-500">
                  Use a Philippine mobile number or include your country code.
                </p>
              </div>
            )}

            {!resetMode && (
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-800">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete={createAccount ? "new-password" : "current-password"}
                    minLength={createAccount ? 8 : undefined}
                    aria-describedby={createAccount ? "signup-password-hint" : undefined}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-3 pr-10 text-sm text-slate-950 transition-colors duration-150 focus:border-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3 text-slate-500 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded-r-lg"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {createAccount && (
                  <p id="signup-password-hint" className="mt-1.5 text-xs text-slate-500">
                    Use at least 8 characters.
                  </p>
                )}
              </div>
            )}

            {createAccount && (
              <label className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={acceptedPolicy}
                  onChange={(e) => setAcceptedPolicy(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <span>
                  I agree to the{" "}
                  <button
                    type="button"
                    onClick={() => setLegalDoc("terms")}
                    className="cursor-pointer font-medium text-blue-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded"
                  >
                    Terms of Service
                  </button>{" "}
                  and{" "}
                  <button
                    type="button"
                    onClick={() => setLegalDoc("privacy")}
                    className="cursor-pointer font-medium text-blue-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded"
                  >
                    Privacy Policy
                  </button>{" "}
                  for email and phone use.
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={submitting || !isSupabaseConfigured}
              aria-busy={submitting}
              className="ui-btn-primary w-full py-2.5"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Lock className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{submitting ? submittingLabel : actionLabel}</span>
            </button>

            {!createAccount && !resetMode && (
              <p className="text-center text-[11px] leading-relaxed text-slate-500">
                By signing in with your email or phone, you agree to our{" "}
                <button
                  type="button"
                  onClick={() => setLegalDoc("terms")}
                  className="cursor-pointer font-medium text-blue-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded"
                >
                  Terms
                </button>{" "}
                and{" "}
                <button
                  type="button"
                  onClick={() => setLegalDoc("privacy")}
                  className="cursor-pointer font-medium text-blue-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded"
                >
                  Privacy Policy
                </button>
                .
              </p>
            )}
          </form>

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
            {createAccount ? (
              <Link
                to="/login"
                className="font-medium text-blue-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded"
              >
                Back to sign in
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setResetMode((prev) => !prev);
                  setError(null);
                  setNotice(null);
                }}
                className="cursor-pointer font-medium text-blue-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded"
              >
                {resetMode ? "Back to sign in" : "Forgot password?"}
              </button>
            )}
            {!createAccount && !resetMode && (
              <Link
                to="/signup"
                className="font-medium text-blue-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded"
              >
                Create account
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-1.5 text-xs text-slate-500">
        <ShieldCheck className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
        <span>Encrypted session · Role-isolated ledger access</span>
      </div>

      <LegalModal doc={legalDoc} onClose={() => setLegalDoc(null)} />

      {submitting && (
        <AuthTransitionScreen
          title="Loan Monitor"
          message={authMessage ?? submittingLabel}
          subtext={authSubtext ?? submittingSubtext}
        />
      )}
    </div>
  );
}
