import { calculateTotalExpenses, Expense, formatCurrency } from '../expenses';

describe('expenses utilities', () => {
  const sampleExpenses: Expense[] = [
    { id: '1', title: 'Coffee', category: 'Food & Drink', amount: 4.5, date: '2026-12-12' },
    { id: '2', title: 'Groceries', category: 'Shopping', amount: 42.25, date: '2026-12-12' },
  ];

  it('calculates the total amount across expenses', () => {
    expect(calculateTotalExpenses(sampleExpenses)).toBeCloseTo(46.75);
    expect(calculateTotalExpenses([])).toBe(0);
  });

  it('formats currency amounts cleanly', () => {
    expect(formatCurrency(46.75, 'USD', 'en-US')).toBe('$46.75');
  });
});
