import type { LoanSummary } from "../types/database";

export interface ClientLoanGroup {
  clientId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string | null;
  loans: LoanSummary[];
  loanCount: number;
  totalRemaining: number;
}

export function groupLoansByClient(loans: LoanSummary[]): ClientLoanGroup[] {
  const map = new Map<string, ClientLoanGroup>();

  for (const loan of loans) {
    const existing = map.get(loan.client_id);
    if (existing) {
      existing.loans.push(loan);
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
  }

  return Array.from(map.values())
    .map((group) => ({
      ...group,
      loanCount: group.loans.length,
      totalRemaining: group.loans.reduce((sum, loan) => sum + Number(loan.remaining_balance), 0),
    }))
    .sort((a, b) => a.clientName.localeCompare(b.clientName));
}