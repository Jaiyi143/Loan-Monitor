import { useEffect } from "react";
import { FileText, ShieldCheck, X } from "lucide-react";

export type LegalDocType = "terms" | "privacy";

export function LegalModal({
  doc,
  onClose,
}: {
  doc: LegalDocType | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!doc) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [doc, onClose]);

  if (!doc) return null;

  const isTerms = doc === "terms";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="ui-card w-full max-w-lg overflow-hidden shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full bg-gradient-to-r from-slate-900 via-blue-900 to-amber-700" />
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              {isTerms ? (
                <FileText className="h-4 w-4 text-slate-700" aria-hidden="true" />
              ) : (
                <ShieldCheck className="h-4 w-4 text-slate-700" aria-hidden="true" />
              )}
              <h2 id="legal-modal-title" className="text-base font-semibold text-slate-950">
                {isTerms ? "Terms of Service" : "Privacy Policy (Email & Phone)"}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 max-h-[60vh] space-y-3 overflow-y-auto pr-1 text-sm leading-relaxed text-slate-700">
            {isTerms ? (
              <>
                <p>
                  By accessing or creating an account on <strong>Loan Monitor</strong>, you agree to
                  use this portal solely for viewing and managing authorized private lending
                  schedules and payment records.
                </p>
                <div>
                  <h3 className="font-semibold text-slate-950">1. Account &amp; Contact Accuracy</h3>
                  <p className="mt-1">
                    You agree to provide a valid email address and phone number, and to keep your
                    sign-in credentials confidential.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-950">2. Loan Schedules &amp; Payments</h3>
                  <p className="mt-1">
                    Installment schedules follow the agreed flat-rate monthly terms. Payments sent
                    via GCash or MariBank are reflected in your ledger once verified by the lender.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-950">3. Authorized Access</h3>
                  <p className="mt-1">
                    Borrower accounts may only view their own loan records. Misuse or unauthorized
                    access attempts may result in account suspension.
                  </p>
                </div>
              </>
            ) : (
              <>
                <p>
                  <strong>Loan Monitor</strong> collects only the information needed to operate your
                  lending and borrower account securely.
                </p>
                <div>
                  <h3 className="font-semibold text-slate-950">1. Email Address Usage</h3>
                  <p className="mt-1">
                    Your email address is used for account verification, sign-in authentication, and
                    password reset links.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-950">2. Phone Number Usage</h3>
                  <p className="mt-1">
                    Your phone number is used as an optional sign-in identifier and so your lender
                    can contact you regarding due dates, payment confirmations, or account updates.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-950">3. Data Protection &amp; Sharing</h3>
                  <p className="mt-1">
                    Your email, phone number, and loan records are protected by encrypted sessions
                    and row-level database access controls. We never sell or share your contact
                    information with third-party marketers.
                  </p>
                </div>
              </>
            )}
          </div>

          <div className="mt-5 flex justify-end border-t border-slate-100 pt-3">
            <button type="button" onClick={onClose} className="ui-btn-primary">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
