import { Link } from "react-router-dom";
import { CalendarClock, CheckCircle2, ChevronRight, Wallet } from "lucide-react";
import { PaymentQrSection } from "../../components/PaymentQrSection";
import { StatusBadge } from "../../components/StatusBadge";
import { useLoanSummaries } from "../../hooks/useLoans";
import { formatDate, formatInterestRate, formatPHP } from "../../lib/loanMath";

export function MyLoans() {
  const { loans, loading, error } = useLoanSummaries();

  const totalRemaining = loans.reduce((sum, l) => sum + Number(l.remaining_balance), 0);
  const totalPaid = loans.reduce((sum, l) => sum + Number(l.total_paid), 0);
  const nextDue = loans
    .filter((l) => l.next_due_date)
    .map((l) => l.next_due_date!)
    .sort()[0] ?? null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">My Loans</h1>
        <p className="mt-0.5 text-sm text-slate-600">Your loan balances, due dates, and payment status.</p>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="ui-card p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Remaining Balance
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-700">
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 tabular-nums">
            {formatPHP(totalRemaining)}
          </div>
        </div>

        <div className="ui-card p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Total Paid
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-100 bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-semibold tracking-tight text-emerald-700 tabular-nums">
            {formatPHP(totalPaid)}
          </div>
        </div>

        <div className="ui-card p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Next Due Date
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-blue-100 bg-blue-50 text-blue-900">
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 tabular-nums">
            {formatDate(nextDue)}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2].map((n) => (
            <div key={n} className="ui-card space-y-3 p-5">
              <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
              <div className="h-3 w-48 animate-pulse rounded bg-slate-100" />
              <div className="h-2 w-full animate-pulse rounded-full bg-slate-100" />
            </div>
          ))}
        </div>
      ) : loans.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          You have no loans on record yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {loans.map((loan) => {
            const totalPayable = Number(loan.total_payable);
            const paid = Number(loan.total_paid);
            const pct = totalPayable > 0 ? Math.min(100, Math.round((paid / totalPayable) * 100)) : 0;

            return (
              <Link
                key={loan.id}
                to={`/my-loans/${loan.id}`}
                className="group ui-card block p-5 transition-all duration-150 hover:border-slate-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-lg font-semibold text-slate-950 tabular-nums">
                      <span>{formatPHP(Number(loan.principal))}</span>
                      <ChevronRight
                        className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-slate-700"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {loan.term_months} months · {formatInterestRate(loan.interest_rate, loan.interest_rate_period)} · Started{" "}
                      {formatDate(loan.start_date)}
                    </div>
                  </div>
                  <StatusBadge status={loan.effective_status} />
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Repayment progress</span>
                    <span className="font-semibold text-slate-700 tabular-nums">{pct}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-xs">
                  <div>
                    <dt className="text-slate-500">Paid</dt>
                    <dd className="mt-0.5 font-semibold text-emerald-700 tabular-nums">
                      {formatPHP(paid)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Remaining</dt>
                    <dd className="mt-0.5 font-semibold text-slate-950 tabular-nums">
                      {formatPHP(Number(loan.remaining_balance))}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Next due</dt>
                    <dd className="mt-0.5 font-semibold text-slate-800 tabular-nums">
                      {formatDate(loan.next_due_date)}
                    </dd>
                  </div>
                </dl>
              </Link>
            );
          })}
        </div>
      )}

      <PaymentQrSection />
    </div>
  );
}
