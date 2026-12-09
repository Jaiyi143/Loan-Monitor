import { useDeferredValue, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronRight, Download, Plus, Search } from "lucide-react";
import { StatusBadge } from "../../components/StatusBadge";
import { useLoanSummaries } from "../../hooks/useLoans";
import { formatDate, formatInterestRate, formatPHP, toCsv } from "../../lib/loanMath";
import type { EffectiveLoanStatus, LoanSummary } from "../../types/database";

type ClientLoanGroup = {
  clientId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string | null;
  loans: LoanSummary[];
  loanCount: number;
  totalRemaining: number;
};

const FILTERS: { value: "all" | EffectiveLoanStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "overdue", label: "Overdue" },
  { value: "paid", label: "Paid" },
  { value: "defaulted", label: "Defaulted" },
];

export function AdminLoans() {
  const { loans, loading, error } = useLoanSummaries();
  const [statusFilter, setStatusFilter] = useState<"all" | EffectiveLoanStatus>("all");
  const [search, setSearch] = useState("");
  const [expandedClients, setExpandedClients] = useState<Set<string>>(new Set());
  const deferredSearch = useDeferredValue(search);

  const visible = loans.filter((loan) => {
    if (statusFilter !== "all" && loan.effective_status !== statusFilter) return false;
    const q = deferredSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      loan.client_name.toLowerCase().includes(q) ||
      loan.client_email.toLowerCase().includes(q)
    );
  });

  const groups = Array.from(
    visible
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
            loanCount: 0,
            totalRemaining: 0,
          });
        }
        return map;
      }, new Map<string, ClientLoanGroup>())
      .values(),
  )
    .map((group) => ({
      ...group,
      loanCount: group.loans.length,
      totalRemaining: group.loans.reduce((sum, loan) => sum + Number(loan.remaining_balance), 0),
    }))
    .sort((a, b) => a.clientName.localeCompare(b.clientName));

  const allExpanded =
    groups.length > 0 && groups.every((group) => expandedClients.has(group.clientId));

  const toggleClient = (clientId: string) => {
    setExpandedClients((prev) => {
      const next = new Set(prev);
      if (next.has(clientId)) {
        next.delete(clientId);
      } else {
        next.add(clientId);
      }
      return next;
    });
  };

  const toggleAllGroups = () => {
    setExpandedClients(allExpanded ? new Set() : new Set(groups.map((group) => group.clientId)));
  };

  const handleExportCsv = () => {
    const csv = toCsv(
      [
        "Client",
        "Email",
        "Principal",
        "Interest (%)",
        "Term (Months)",
        "Total Payable",
        "Total Paid",
        "Remaining Balance",
        "Next Due Date",
        "Status",
        "Interest Rate Period",
      ],
      visible.map((l) => [
        l.client_name,
        l.client_email,
        l.principal,
        l.interest_rate,
        l.term_months,
        l.total_payable,
        l.total_paid,
        l.remaining_balance,
        l.next_due_date,
        l.effective_status,
        l.interest_rate_period,
      ]),
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "loans-export.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">All Loans</h1>
          <p className="mt-0.5 text-sm text-slate-600">Filter by status, inspect details, or export CSV.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={visible.length === 0}
            className="ui-btn-secondary"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
          <Link to="/admin/loans/new" className="ui-btn-primary">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New loan</span>
          </Link>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Status filter">
          {FILTERS.map((f) => {
            const count =
              f.value === "all"
                ? loans.length
                : loans.filter((l) => l.effective_status === f.value).length;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => setStatusFilter(f.value)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                  statusFilter === f.value
                    ? "bg-slate-900 text-white shadow-2xs"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                {f.label}{" "}
                <span className={`tabular-nums ${statusFilter === f.value ? "text-slate-300" : "text-slate-400"}`}>
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleAllGroups}
            disabled={groups.length === 0}
            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {allExpanded ? "Collapse all" : "Expand all"}
          </button>
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              type="search"
              aria-label="Filter loans by client"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search client..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-950 placeholder:text-slate-400 transition-colors focus:border-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/15"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="ui-card divide-y divide-slate-100 p-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex items-center justify-between py-3">
              <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No loans match this filter.
        </div>
      ) : (
        <div className="ui-card overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50/90 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Loan</th>
                <th className="px-4 py-3 text-right">Principal</th>
                <th className="px-4 py-3 text-right">Total payable</th>
                <th className="px-4 py-3 text-right">Paid</th>
                <th className="px-4 py-3 text-right">Remaining</th>
                <th className="px-4 py-3">Next due</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            {groups.map((group) => {
              const isExpanded = expandedClients.has(group.clientId);
              return (
                <tbody key={group.clientId} className="divide-y divide-slate-100">
                  <tr className="bg-slate-50/80">
                    <td colSpan={7} className="p-0">
                      <button
                        type="button"
                        onClick={() => toggleClient(group.clientId)}
                        aria-expanded={isExpanded}
                        className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-slate-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-900"
                      >
                        <span className="flex items-center gap-2">
                          {isExpanded ? (
                            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                          ) : (
                            <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                          )}
                          <span className="block">
                            <span className="block font-semibold text-slate-950">{group.clientName}</span>
                            <span className="block text-xs font-normal text-slate-500">
                              {group.clientEmail}
                              {group.clientPhone ? ` · ${group.clientPhone}` : ""}
                            </span>
                          </span>
                        </span>
                        <span className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                          <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-medium text-slate-700">
                            {group.loanCount} {group.loanCount === 1 ? "loan" : "loans"}
                          </span>
                          <span>
                            Remaining{" "}
                            <span className="font-semibold text-slate-950 tabular-nums">
                              {formatPHP(group.totalRemaining)}
                            </span>
                          </span>
                        </span>
                      </button>
                    </td>
                  </tr>
                  {isExpanded &&
                    group.loans.map((loan) => (
                      <tr key={loan.id} className="transition-colors duration-150 hover:bg-slate-50/80">
                        <td className="px-4 py-3 font-medium text-slate-950">
                          <Link
                            to={`/admin/loans/${loan.id}`}
                            className="hover:text-blue-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded"
                          >
                            {formatDate(loan.start_date)}
                          </Link>
                          <div className="text-xs font-normal text-slate-500">
                            {loan.term_months} mo @ {formatInterestRate(loan.interest_rate, loan.interest_rate_period)}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right text-slate-700 tabular-nums">
                          {formatPHP(Number(loan.principal))}
                        </td>
                        <td className="px-4 py-3 text-right text-slate-700 tabular-nums">
                          {formatPHP(Number(loan.total_payable))}
                        </td>
                        <td className="px-4 py-3 text-right text-emerald-700 tabular-nums">
                          {formatPHP(Number(loan.total_paid))}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-950 tabular-nums">
                          {formatPHP(Number(loan.remaining_balance))}
                        </td>
                        <td className="px-4 py-3 text-slate-700 tabular-nums">
                          {formatDate(loan.next_due_date)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={loan.effective_status} />
                        </td>
                      </tr>
                    ))}
                </tbody>
              );
            })}
          </table>
        </div>
      )}
    </div>
  );
}
