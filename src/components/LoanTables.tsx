import {
  allocateWaterfall,
  formatDate,
  formatPHP,
  getAllocationStatus,
  getEffectiveScheduleStatus,
} from "../lib/loanMath";
import type { PaymentRow, PaymentScheduleRow } from "../types/database";
import { StatusBadge } from "./StatusBadge";

const METHOD_LABELS: Record<PaymentRow["method"], string> = {
  cash: "Cash",
  gcash: "GCash",
  bank_transfer: "Bank transfer",
  other: "Other",
};

export function ScheduleTable({
  schedule,
  totalPaid = 0,
}: {
  schedule: PaymentScheduleRow[];
  totalPaid?: number;
}) {
  if (schedule.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
        No scheduled installments found.
      </div>
    );
  }

  const totalPaidCents = Math.round(totalPaid * 100);
  const allocations = allocateWaterfall(
    schedule.map((row) => ({
      installmentNumber: row.installment_number,
      amountDueCents: Math.round(Number(row.amount_due) * 100),
    })),
    totalPaidCents,
  );

  return (
    <div className="ui-card overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50/90 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-4 py-3">#</th>
            <th className="px-4 py-3">Due date</th>
            <th className="px-4 py-3 text-right">Amount due</th>
            <th className="px-4 py-3 text-right">Paid</th>
            <th className="px-4 py-3 text-right">Remaining</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {schedule.map((row) => {
            const allocation = allocations.get(row.installment_number) ?? {
              paidCents: 0,
              remainingCents: Math.round(Number(row.amount_due) * 100),
            };
            const effectiveStatus = getEffectiveScheduleStatus(
              getAllocationStatus(allocation),
              row.due_date,
            );
            const isOverdue = effectiveStatus === "overdue";
            return (
              <tr
                key={row.id}
                className={`transition-colors duration-150 ${
                  isOverdue ? "bg-red-50/35 hover:bg-red-50/60" : "hover:bg-slate-50/80"
                }`}
              >
                <td className="px-4 py-3 font-medium text-slate-900 tabular-nums">
                  {row.installment_number}
                </td>
                <td className="px-4 py-3 text-slate-700 tabular-nums">{formatDate(row.due_date)}</td>
                <td className="px-4 py-3 text-right font-medium text-slate-950 tabular-nums">
                  {formatPHP(Number(row.amount_due))}
                </td>
                <td className="px-4 py-3 text-right text-emerald-700 tabular-nums">
                  {formatPHP(allocation.paidCents / 100)}
                </td>
                <td
                  className={`px-4 py-3 text-right font-medium tabular-nums ${
                    allocation.remainingCents > 0 ? "text-slate-950" : "text-slate-400"
                  }`}
                >
                  {formatPHP(allocation.remainingCents / 100)}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={effectiveStatus} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function PaymentsTable({ payments }: { payments: PaymentRow[] }) {
  if (payments.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
        No payments recorded yet.
      </div>
    );
  }

  return (
    <div className="ui-card overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50/90 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-4 py-3">Paid on</th>
            <th className="px-4 py-3">Method</th>
            <th className="px-4 py-3">Reference</th>
            <th className="px-4 py-3 text-right">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {payments.map((p) => (
            <tr key={p.id} className="transition-colors duration-150 hover:bg-slate-50/80">
              <td className="px-4 py-3 text-slate-700 tabular-nums">{formatDate(p.paid_on)}</td>
              <td className="px-4 py-3 font-medium text-slate-800">{METHOD_LABELS[p.method]}</td>
              <td className="px-4 py-3 text-slate-500">{p.reference || "—"}</td>
              <td className="px-4 py-3 text-right font-semibold text-emerald-700 tabular-nums">
                {formatPHP(Number(p.amount))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
