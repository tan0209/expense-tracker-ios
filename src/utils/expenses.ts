export interface Expense {
  id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
}

export function calculateTotalExpenses(expenses: readonly Expense[]): number {
  return expenses.reduce((sum, item) => sum + item.amount, 0);
}

export function formatCurrency(amount: number, currency = 'USD', locale = 'en-US'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount);
}
