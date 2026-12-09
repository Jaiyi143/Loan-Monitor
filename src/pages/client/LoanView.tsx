import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { PaymentsTable, ScheduleTable } from "../../components/LoanTables";
import { PaymentQrSection } from "../../components/PaymentQrSection";
import { StatusBadge } from "../../components/StatusBadge";
import { useLoanDetail } from "../../hooks/useLoans";
import { formatDate, formatInterestRate, formatPHP } from "../../lib/loanMath";

export function ClientLoanView() {
  const { id } = useParams();
  const { loan, schedule, payments, loading, error } = useLoanDetail(id);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
        <div className="h-8 w-56 animate-pulse rounded bg-slate-200" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="ui-card h-20 animate-pulse bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !loan) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        {error ?? "Loan not found."}
      </div>
    );
  }

  const totalPayable = Number(loan.total_payable);
  const totalPaid = Number(loan.total_paid);
  const pct = totalPayable > 0 ? Math.min(100, Math.round((totalPaid / totalPayable) * 100)) : 0;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/my-loans"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to my loans</span>
        </Link>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-950 tabular-nums">
              {formatPHP(Number(loan.principal))} Loan
            </h1>
            <p className="mt-0.5 text-sm text-slate-600">
              {loan.term_months} months @ {formatInterestRate(loan.interest_rate, loan.interest_rate_period)} · Started{" "}
              {formatDate(loan.start_date)}
            </p>
          </div>
          <StatusBadge status={loan.effective_status} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="ui-card p-4 sm:p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Total Payable
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-950 tabular-nums">
            {formatPHP(totalPayable)}
          </div>
        </div>
        <div className="ui-card p-4 sm:p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Total Paid</div>
          <div className="mt-2 text-2xl font-semibold text-emerald-700 tabular-nums">
            {formatPHP(totalPaid)}
          </div>
        </div>
        <div className="ui-card p-4 sm:p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Remaining Balance
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-950 tabular-nums">
            {formatPHP(Number(loan.remaining_balance))}
          </div>
        </div>
      </div>

      <div className="ui-card p-4 sm:p-5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold uppercase tracking-wider text-slate-500">Repayment Progress</span>
          <span className="font-semibold text-slate-900 tabular-nums">{pct}% settled</span>
        </div>
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-950">Monthly Schedule</h2>
        <ScheduleTable schedule={schedule} totalPaid={totalPaid} />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-950">Payment History</h2>
        <PaymentsTable payments={payments} />
      </section>

      <PaymentQrSection compact />
    </div>
  );
}
