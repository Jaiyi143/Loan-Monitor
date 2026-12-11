import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Info, Trash2 } from "lucide-react";
import { PaymentsTable, ScheduleTable } from "../../components/LoanTables";
import { StatusBadge } from "../../components/StatusBadge";
import { useLoanDetail } from "../../hooks/useLoans";
import { allocateWaterfall, formatDate, formatInterestRate, formatPHP, todayIsoDate } from "../../lib/loanMath";
import { supabase } from "../../lib/supabase";
import type { LoanStatus, PaymentMethod } from "../../types/database";

export function AdminLoanDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { loan, schedule, payments, loading, error, reload } = useLoanDetail(id);

  const [amount, setAmount] = useState<string>("");
  const [paidOn, setPaidOn] = useState<string>(todayIsoDate());
  const [method, setMethod] = useState<PaymentMethod>("gcash");
  const [reference, setReference] = useState<string>("");
  const [pendingAction, setPendingAction] = useState<"payment" | "status" | "delete" | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const totalPaidCents = Math.round(Number(loan?.total_paid ?? 0) * 100);
  const allocations = allocateWaterfall(
    schedule.map((row) => ({
      installmentNumber: row.installment_number,
      amountDueCents: Math.round(Number(row.amount_due) * 100),
    })),
    totalPaidCents,
  );
  const nextInstallment = [...schedule]
    .sort((a, b) => a.installment_number - b.installment_number)
    .find((row) => (allocations.get(row.installment_number)?.remainingCents ?? 0) > 0);
  const nextRemainingCents = nextInstallment
    ? (allocations.get(nextInstallment.installment_number)?.remainingCents ?? 0)
    : 0;

  useEffect(() => {
    setAmount(nextInstallment ? String(nextRemainingCents / 100) : "");
  }, [nextInstallment?.installment_number, nextRemainingCents]);

  const handleRecordPayment = async (e: FormEvent) => {
    e.preventDefault();
    if (!loan || pendingAction) return;

    const paymentAmount = Number(amount);
    const maxPayment = Math.max(0, Number(loan.remaining_balance));
    if (!(paymentAmount > 0)) {
      setActionError("Enter an amount greater than zero.");
      return;
    }
    if (paymentAmount > maxPayment + 0.001) {
      setActionError(`The most you can record is ${formatPHP(maxPayment)}.`);
      return;
    }

    setActionError(null);
    setNotice(null);
    setPendingAction("payment");

    const { error: rpcError } = await supabase.rpc("record_payment", {
      p_loan_id: loan.id,
      p_schedule_id: null,
      p_amount: paymentAmount,
      p_paid_on: paidOn,
      p_method: method,
      p_reference: reference.trim() || null,
    });

    if (rpcError) {
      setActionError(rpcError.message);
      setPendingAction(null);
      return;
    }

    setAmount("");
    setReference("");
    setNotice("Payment recorded.");
    await reload();
    setPendingAction(null);
  };

  const handleStatusChange = async (nextStatus: LoanStatus) => {
    if (!loan || pendingAction) return;
    setActionError(null);
    setPendingAction("status");
    const { error: updateError } = await supabase
      .from("loans")
      .update({ status: nextStatus })
      .eq("id", loan.id);

    if (updateError) {
      setActionError(updateError.message);
    } else {
      await reload();
    }
    setPendingAction(null);
  };

  const handleDeleteLoan = async () => {
    if (
      !loan ||
      pendingAction ||
      !window.confirm(
        `Permanently delete the ${formatPHP(Number(loan.principal))} loan for ${loan.client_name}? Its schedule and recorded payments will also be deleted.`,
      )
    )
      return;

    setActionError(null);
    setNotice(null);
    setPendingAction("delete");

    const { data, error: deleteError } = await supabase.rpc("delete_admin_loan", { p_loan_id: loan.id });

    if (deleteError || !data) {
      setActionError(deleteError?.message ?? "The loan was not deleted. It may have already been removed.");
      setPendingAction(null);
      return;
    }

    void navigate("/admin/loans", { replace: true });
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
        <div className="h-8 w-56 animate-pulse rounded bg-slate-200" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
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
          to="/admin/loans"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to loans</span>
        </Link>

        <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
                {loan.client_name}
              </h1>
              <StatusBadge status={loan.effective_status} />
            </div>
            <p className="mt-1 text-sm text-slate-600">
              {loan.client_email} {loan.client_phone ? `· ${loan.client_phone}` : ""} · Started{" "}
              {formatDate(loan.start_date)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="loan-status-select" className="text-xs font-medium text-slate-600">
              Loan status
            </label>
            <select
              id="loan-status-select"
              value={loan.status}
              disabled={pendingAction !== null}
              onChange={(e) => void handleStatusChange(e.target.value as LoanStatus)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm focus:border-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/15"
            >
              <option value="active">Active</option>
              <option value="paid">Paid</option>
              <option value="defaulted">Defaulted</option>
            </select>
            <button
              type="button"
              onClick={() => void handleDeleteLoan()}
              disabled={pendingAction !== null}
              aria-busy={pendingAction === "delete"}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-800 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {pendingAction === "delete" ? "Deleting..." : "Delete loan"}
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryTile label="Principal" value={formatPHP(Number(loan.principal))} />
        <SummaryTile
          label={`Total Payable (${formatInterestRate(loan.interest_rate, loan.interest_rate_period)})`}
          value={formatPHP(totalPayable)}
        />
        <SummaryTile label="Total Paid" value={formatPHP(totalPaid)} tone="success" />
        <SummaryTile
          label="Remaining Balance"
          value={formatPHP(Number(loan.remaining_balance))}
          tone={loan.effective_status === "overdue" ? "danger" : "neutral"}
        />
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

      {loan.notes && (
        <div className="ui-card px-4 py-3 text-sm text-slate-700">
          <span className="font-medium text-slate-950">Notes:</span> {loan.notes}
        </div>
      )}

      {notice && (
        <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          {notice}
        </div>
      )}

      {actionError && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {actionError}
        </div>
      )}

      <form onSubmit={handleRecordPayment} className="ui-card p-5 sm:p-6">
        <h2 className="text-base font-semibold text-slate-950">Record Payment</h2>

        {nextInstallment ? (
          <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="font-semibold text-slate-950">
                Month {nextInstallment.installment_number}
              </span>
              <span>· Due {formatDate(nextInstallment.due_date)}</span>
              <span>
                · Remaining{" "}
                <span className="font-semibold text-slate-950 tabular-nums">
                  {formatPHP(nextRemainingCents / 100)}
                </span>
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Payments clear the earliest unpaid month first. A partial amount reduces this month;
              the next month starts only after it is fully paid.
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
              <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Applied to the earliest unpaid month at time of recording.</span>
            </p>
          </div>
        ) : (
          <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
            All installments are settled. No payment is needed.
          </div>
        )}

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="pay-amount" className="block text-xs font-medium text-slate-700">
              Amount (₱)
            </label>
            <input
              id="pay-amount"
              type="number"
              step="0.01"
              min="0.01"
              max={Number(loan.remaining_balance) > 0 ? Number(loan.remaining_balance) : undefined}
              required
              value={amount}
              onChange={(e) => {
                const val = Number(e.target.value);
                const max = Number(loan.remaining_balance);
                if (!Number.isNaN(val) && val > max) {
                  setAmount(String(max));
                } else {
                  setAmount(e.target.value);
                }
              }}
              className="ui-input tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="pay-date" className="block text-xs font-medium text-slate-700">
              Paid on
            </label>
            <input
              id="pay-date"
              type="date"
              required
              value={paidOn}
              onChange={(e) => setPaidOn(e.target.value)}
              className="ui-input tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="pay-method" className="block text-xs font-medium text-slate-700">
              Method
            </label>
            <select
              id="pay-method"
              value={method}
              onChange={(e) => setMethod(e.target.value as PaymentMethod)}
              className="ui-input"
            >
              <option value="gcash">GCash</option>
              <option value="cash">Cash</option>
              <option value="bank_transfer">Bank transfer</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label htmlFor="pay-ref" className="block text-xs font-medium text-slate-700">
              Reference (optional)
            </label>
            <input
              id="pay-ref"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="Receipt / Ref #"
              className="ui-input"
            />
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={pendingAction !== null || !nextInstallment}
            aria-busy={pendingAction === "payment"}
            className="ui-btn-primary"
          >
            {pendingAction === "payment" ? "Recording..." : "Save payment"}
          </button>
        </div>
      </form>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-950">Payment Schedule</h2>
        <ScheduleTable schedule={schedule} totalPaid={totalPaid} />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-950">Payment History</h2>
        <PaymentsTable payments={payments} />
      </section>
    </div>
  );
}

function SummaryTile({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string;
  tone?: "neutral" | "success" | "danger";
}) {
  const color =
    tone === "danger"
      ? "text-red-700"
      : tone === "success"
        ? "text-emerald-700"
        : "text-slate-950";
  return (
    <div className="ui-card p-4 sm:p-5">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</div>
      <div className={`mt-2 text-2xl font-semibold tracking-tight tabular-nums ${color}`}>{value}</div>
    </div>
  );
}
