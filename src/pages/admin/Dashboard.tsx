import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, Banknote, CheckCircle2, Plus, Wallet } from "lucide-react";
import { PaymentQrSection } from "../../components/PaymentQrSection";
import { StatusBadge } from "../../components/StatusBadge";
import { useLoanSummaries } from "../../hooks/useLoans";
import { formatDate, formatPHP } from "../../lib/loanMath";
import type { EffectiveLoanStatus, LoanSummary } from "../../types/database";

type AttentionGroup = {
  clientId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string | null;
  loans: LoanSummary[];
  totalRemaining: number;
  effectiveStatus: EffectiveLoanStatus;
};

export function AdminDashboard() {
  const { loans, loading, error } = useLoanSummaries();

  const totalLent = loans.reduce((sum, l) => sum + Number(l.principal), 0);
  const totalPayable = loans.reduce((sum, l) => sum + Number(l.total_payable), 0);
  const totalCollected = loans.reduce((sum, l) => sum + Number(l.total_paid), 0);
  const totalOutstanding = loans.reduce((sum, l) => sum + Number(l.remaining_balance), 0);
  const overdueLoans = loans.filter((l) => l.effective_status === "overdue");
  const overdueBalance = overdueLoans.reduce((sum, l) => sum + Number(l.remaining_balance), 0);

  const collectionPct = totalPayable > 0 ? Math.min(100, Math.round((totalCollected / totalPayable) * 100)) : 0;
  const overduePct = totalPayable > 0 ? Math.min(100 - collectionPct, Math.round((overdueBalance / totalPayable) * 100)) : 0;

  const attentionList = loans
    .filter((l) => l.effective_status !== "paid")
    .sort((a, b) => {
      if (a.effective_status === "overdue" && b.effective_status !== "overdue") return -1;
      if (b.effective_status === "overdue" && a.effective_status !== "overdue") return 1;
      return (a.next_due_date ?? "9999-12-31").localeCompare(b.next_due_date ?? "9999-12-31");
    })
    .slice(0, 8);

  const attentionGroups = Array.from(
    attentionList
      .reduce((map, loan) => {
        const group = map.get(loan.client_id);
        if (group) {
          group.loans.push(loan);
        } else {
          map.set(loan.client_id, {
            clientId: loan.client_id,
            clientName: loan.client_name,
            clientEmail: loan.client_email,
            clientPhone: loan.client_phone,
            loans: [loan],
            totalRemaining: 0,
            effectiveStatus: loan.effective_status,
          });
        }
        return map;
      }, new Map<string, AttentionGroup>())
      .values(),
  ).map((group) => ({
    ...group,
    totalRemaining: group.loans.reduce((sum, loan) => sum + Number(loan.remaining_balance), 0),
    effectiveStatus: group.loans.some((loan) => loan.effective_status === "overdue")
      ? ("overdue" as const)
      : group.loans.some((loan) => loan.effective_status === "defaulted")
        ? ("defaulted" as const)
        : ("active" as const),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Lender Overview</h1>
          <p className="mt-0.5 text-sm text-slate-600">Flat-rate monthly loan portfolio summary.</p>
        </div>
        <Link to="/admin/loans/new" className="ui-btn-primary">
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New loan</span>
        </Link>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Principal Lent"
          value={formatPHP(totalLent)}
          subtext={`${loans.length} total ${loans.length === 1 ? "loan" : "loans"}`}
          icon={Banknote}
        />
        <StatCard
          label="Total Collected"
          value={formatPHP(totalCollected)}
          subtext={`${collectionPct}% of total payable`}
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label="Outstanding Balance"
          value={formatPHP(totalOutstanding)}
          subtext={`${loans.filter((l) => l.effective_status !== "paid").length} open accounts`}
          icon={Wallet}
          tone="info"
        />
        <StatCard
          label={`Overdue (${overdueLoans.length})`}
          value={formatPHP(overdueBalance)}
          subtext={overdueLoans.length > 0 ? "Requires follow-up" : "All schedules current"}
          icon={AlertTriangle}
          tone={overdueLoans.length > 0 ? "danger" : "neutral"}
        />
      </div>

      {totalPayable > 0 && (
        <div className="ui-card p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold uppercase tracking-wider text-slate-500">
              Portfolio Collection Progress
            </span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {formatPHP(totalCollected)} / {formatPHP(totalPayable)} ({collectionPct}%)
            </span>
          </div>
          <div
            className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
            role="img"
            aria-label={`Collected ${collectionPct}%, Overdue ${overduePct}%`}
          >
            <div
              className="bg-emerald-600 transition-all duration-300"
              style={{ width: `${collectionPct}%` }}
            />
            {overduePct > 0 && (
              <div
                className="bg-red-500 transition-all duration-300"
                style={{ width: `${overduePct}%` }}
              />
            )}
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
              Collected ({collectionPct}%)
            </span>
            {overduePct > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-500" aria-hidden="true" />
                Overdue ({overduePct}%)
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-slate-300" aria-hidden="true" />
              Upcoming ({Math.max(0, 100 - collectionPct - overduePct)}%)
            </span>
          </div>
        </div>
      )}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-950">Active &amp; Overdue Loans</h2>
          <Link
            to="/admin/loans"
            className="inline-flex items-center gap-1 text-sm font-medium text-blue-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded"
          >
            <span>View all loans</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="ui-card divide-y divide-slate-100 p-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="flex items-center justify-between py-3">
                <div className="h-4 w-36 animate-pulse rounded bg-slate-200" />
                <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : attentionList.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-sm text-slate-600">No active loans yet.</p>
            <Link to="/admin/loans/new" className="ui-btn-secondary mt-3">
              Create first loan
            </Link>
          </div>
        ) : (
          <div className="ui-card overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50/90 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Loan</th>
                  <th className="px-4 py-3">Next due</th>
                  <th className="px-4 py-3 text-right">Paid</th>
                  <th className="px-4 py-3 text-right">Remaining</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              {attentionGroups.map((group) => (
                <tbody key={group.clientId} className="divide-y divide-slate-100">
                  <tr className="bg-slate-50/80">
                    <td colSpan={5} className="px-4 py-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold text-slate-950">{group.clientName}</div>
                          <div className="text-xs font-normal text-slate-500">
                            {group.clientEmail}
                            {group.clientPhone ? ` · ${group.clientPhone}` : ""}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                          <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-medium text-slate-700">
                            {group.loans.length} {group.loans.length === 1 ? "loan" : "loans"}
                          </span>
                          <span>
                            Remaining{" "}
                            <span className="font-semibold text-slate-950 tabular-nums">
                              {formatPHP(group.totalRemaining)}
                            </span>
                          </span>
                          <StatusBadge status={group.effectiveStatus} />
                        </div>
                      </div>
                    </td>
                  </tr>
                  {group.loans.map((loan) => (
                    <tr key={loan.id} className="transition-colors duration-150 hover:bg-slate-50/80">
                      <td className="px-4 py-3 font-medium text-slate-900">
                        <Link
                          to={`/admin/loans/${loan.id}`}
                          className="hover:text-blue-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded"
                        >
                          {formatDate(loan.start_date)}
                        </Link>
                        <div className="text-xs font-normal text-slate-500">
                          {formatPHP(Number(loan.principal))} · {loan.term_months} mo
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-700 tabular-nums">
                        {formatDate(loan.next_due_date)}
                      </td>
                      <td className="px-4 py-3 text-right text-emerald-700 tabular-nums">
                        {formatPHP(Number(loan.total_paid))}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-950 tabular-nums">
                        {formatPHP(Number(loan.remaining_balance))}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={loan.effective_status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        )}
      </section>

      <PaymentQrSection compact />
    </div>
  );
}

function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = "neutral",
}: {
  label: string;
  value: string;
  subtext: string;
  icon: typeof Banknote;
  tone?: "neutral" | "success" | "danger" | "info";
}) {
  const styles =
    tone === "danger"
      ? { value: "text-red-700", badge: "bg-red-50 text-red-700 border-red-100" }
      : tone === "success"
        ? { value: "text-emerald-700", badge: "bg-emerald-50 text-emerald-700 border-emerald-100" }
        : tone === "info"
          ? { value: "text-blue-950", badge: "bg-blue-50 text-blue-900 border-blue-100" }
          : { value: "text-slate-950", badge: "bg-slate-100 text-slate-700 border-slate-200" };

  return (
    <div className="ui-card p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</span>
        <span className={`flex h-7 w-7 items-center justify-center rounded-lg border ${styles.badge}`}>
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
      <div className={`mt-2.5 text-2xl font-semibold tracking-tight tabular-nums ${styles.value}`}>
        {value}
      </div>
      <div className="mt-1 text-xs text-slate-500 tabular-nums">{subtext}</div>
    </div>
  );
}
