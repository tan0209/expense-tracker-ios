import { createInitialMockExpenses } from '@/data/mockExpenses';
import {
  autoCategorizeTitle,
  buildCalendarCells,
  calculateTotalExpenses,
  Expense,
  formatCompactVND,
  formatCurrency,
  formatVND,
  getCategoryBreakdown,
  getDailyBudgetLevel,
  getMonthlyProgressSummary,
  groupExpensesByDate,
} from '../expenses';

describe('Auto Chi Tiêu expense utilities', () => {
  const sampleExpenses: Expense[] = [
    {
      id: '1',
      title: 'Cơm tấm sườn bì',
      category: 'food',
      amount: 45_000,
      date: '2026-12-12',
      source: 'quick-add',
    },
    {
      id: '2',
      title: 'Cà phê Highland',
      category: 'drink',
      amount: 39_000,
      date: '2026-12-12',
      source: 'ocr',
    },
    {
      id: '3',
      title: 'Đổ xăng RON 95',
      category: 'transport',
      amount: 70_000,
      date: '2026-12-11',
      source: 'voice',
    },
  ];

  it('calculates total VND amount across expenses', () => {
    expect(calculateTotalExpenses(sampleExpenses)).toBe(154_000);
    expect(calculateTotalExpenses([])).toBe(0);
  });

  it('formats standard and compact VND strings accurately', () => {
    expect(formatVND(45_000)).toBe('45.000 ₫');
    expect(formatVND(45_000, { signed: true })).toBe('-45.000 ₫');
    expect(formatVND(3_000_000)).toBe('3.000.000 ₫');
    expect(formatCurrency(120_000)).toBe('120.000 ₫');

    expect(formatCompactVND(0)).toBe('');
    expect(formatCompactVND(85_000)).toBe('85k');
    expect(formatCompactVND(1_200_000)).toBe('1.2tr');
    expect(formatCompactVND(2_000_000)).toBe('2tr');
  });

  it('computes monthly budget progress tiers (<70%, 70-90%, >90%)', () => {
    expect(getMonthlyProgressSummary(1_500_000, 3_000_000).level).toBe('safe');
    expect(getMonthlyProgressSummary(2_400_000, 3_000_000).level).toBe('warning');
    expect(getMonthlyProgressSummary(2_850_000, 3_000_000).level).toBe('danger');
  });

  it('computes 4-tier daily budget heatmap levels around 100k limit', () => {
    expect(getDailyBudgetLevel(0, 100_000)).toBe('none');
    expect(getDailyBudgetLevel(85_000, 100_000)).toBe('under');
    expect(getDailyBudgetLevel(100_000, 100_000)).toBe('under');
    expect(getDailyBudgetLevel(125_000, 100_000)).toBe('near');
    expect(getDailyBudgetLevel(180_000, 100_000)).toBe('over');
  });

  it('groups expenses by Hôm nay, Hôm qua, and Ngày dd/MM', () => {
    const extra: Expense = {
      id: '4',
      title: 'Mua sách giáo trình',
      category: 'education',
      amount: 120_000,
      date: '2026-12-09',
      source: 'ocr',
    };
    const groups = groupExpensesByDate([...sampleExpenses, extra], '2026-12-12');
    expect(groups.map((g) => g.label)).toEqual(['Hôm nay', 'Hôm qua', 'Ngày 09/12']);
    expect(groups[0].total).toBe(84_000);
  });

  it('builds a Monday-first 7-column calendar grid', () => {
    // Dec 1, 2026 is a Tuesday -> 1 leading empty cell (Monday), 31 days -> 35 cells total
    const cells = buildCalendarCells(2026, 12);
    expect(cells.length % 7).toBe(0);
    expect(cells[0].day).toBeNull();
    expect(cells[1].dateStr).toBe('2026-12-01');
    expect(cells[31].dateStr).toBe('2026-12-31');
  });

  it('aggregates category breakdown and auto-categorizes Vietnamese titles', () => {
    const breakdown = getCategoryBreakdown(sampleExpenses);
    expect(breakdown[0].category).toBe('transport');
    expect(autoCategorizeTitle('Cà phê sữa đá Highland')).toBe('drink');
    expect(autoCategorizeTitle('Vé Metro số 1')).toBe('transport');
    expect(autoCategorizeTitle('Mua sách giáo trình')).toBe('education');
  });

  it('creates 20 realistic mock expenses in the reference month', () => {
    const mock = createInitialMockExpenses(new Date(2026, 11, 12));
    expect(mock.length).toBe(20);
    expect(mock.every((item) => item.date.startsWith('2026-12-'))).toBe(true);
  });
});
