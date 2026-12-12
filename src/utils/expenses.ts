import {
  CategoryMeta,
  Expense,
  ExpenseCategory,
  ExpenseSource,
  SourceMeta,
} from '@/types/expense';

export type { Expense, ExpenseCategory, ExpenseSource };

export const DEFAULT_MONTHLY_BUDGET = 3_000_000;
export const DEFAULT_DAILY_LIMIT = 100_000;

export const CATEGORY_META: Record<ExpenseCategory, CategoryMeta> = {
  food: {
    id: 'food',
    label: 'Ăn uống',
    icon: 'restaurant-outline',
    bgColor: '#FEF3C7',
    color: '#D97706',
  },
  drink: {
    id: 'drink',
    label: 'Cà phê & Nước',
    icon: 'cafe-outline',
    bgColor: '#FCE7F3',
    color: '#DB2777',
  },
  transport: {
    id: 'transport',
    label: 'Di chuyển',
    icon: 'bus-outline',
    bgColor: '#DBEAFE',
    color: '#2563EB',
  },
  shopping: {
    id: 'shopping',
    label: 'Mua sắm',
    icon: 'bag-handle-outline',
    bgColor: '#EDE9FE',
    color: '#7C3AED',
  },
  bills: {
    id: 'bills',
    label: 'Hóa đơn',
    icon: 'receipt-outline',
    bgColor: '#DCFCE7',
    color: '#059669',
  },
  education: {
    id: 'education',
    label: 'Học tập',
    icon: 'book-outline',
    bgColor: '#E0F2FE',
    color: '#0284C7',
  },
  entertainment: {
    id: 'entertainment',
    label: 'Giải trí & Khác',
    icon: 'sparkles-outline',
    bgColor: '#FFE4E6',
    color: '#E11D48',
  },
};

export const CATEGORY_LIST: CategoryMeta[] = Object.values(CATEGORY_META);

export const SOURCE_META: Record<ExpenseSource, SourceMeta> = {
  'quick-add': {
    id: 'quick-add',
    label: '1 chạm',
    icon: 'flash-outline',
  },
  ocr: {
    id: 'ocr',
    label: 'Quét OCR',
    icon: 'scan-outline',
  },
  voice: {
    id: 'voice',
    label: 'Giọng nói',
    icon: 'mic-outline',
  },
  manual: {
    id: 'manual',
    label: 'Nhập tay',
    icon: 'create-outline',
  },
};

export function toISODateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function calculateTotalExpenses(expenses: readonly Pick<Expense, 'amount'>[]): number {
  return expenses.reduce((sum, item) => sum + item.amount, 0);
}

export function formatVND(amount: number, options?: { signed?: boolean }): string {
  const rounded = Math.round(Math.abs(amount));
  const grouped = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  if (options?.signed && rounded > 0) {
    return `-${grouped} ₫`;
  }
  if (amount < 0) {
    return `-${grouped} ₫`;
  }
  return `${grouped} ₫`;
}

export function formatCurrency(amount: number, currency = 'VND', locale = 'vi-VN'): string {
  if (currency === 'VND') {
    return formatVND(amount);
  }
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount);
}

export function formatCompactVND(amount: number): string {
  if (amount <= 0) {
    return '';
  }
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    const formatted = millions % 1 === 0 ? millions.toFixed(0) : millions.toFixed(1).replace(/\.0$/, '');
    return `${formatted}tr`;
  }
  if (amount >= 1_000) {
    return `${Math.round(amount / 1_000)}k`;
  }
  return `${Math.round(amount)}đ`;
}

export function filterExpensesByMonth(
  expenses: readonly Expense[],
  year: number,
  month: number
): Expense[] {
  const prefix = `${year}-${String(month).padStart(2, '0')}-`;
  return expenses.filter((item) => item.date.startsWith(prefix));
}

export type BudgetProgressLevel = 'safe' | 'warning' | 'danger';

export interface MonthlyProgressSummary {
  spent: number;
  budget: number;
  remaining: number;
  ratio: number;
  percentage: number;
  level: BudgetProgressLevel;
}

export function getMonthlyProgressSummary(
  spent: number,
  budget = DEFAULT_MONTHLY_BUDGET
): MonthlyProgressSummary {
  const safeBudget = budget > 0 ? budget : DEFAULT_MONTHLY_BUDGET;
  const ratio = spent / safeBudget;
  const percentage = Math.round(ratio * 100);
  let level: BudgetProgressLevel = 'safe';
  if (percentage > 90) {
    level = 'danger';
  } else if (percentage >= 70) {
    level = 'warning';
  }
  return {
    spent,
    budget: safeBudget,
    remaining: safeBudget - spent,
    ratio: Math.min(Math.max(ratio, 0), 1),
    percentage,
    level,
  };
}

export type DailyBudgetLevel = 'none' | 'under' | 'near' | 'over';

export function getDailyBudgetLevel(
  amount: number,
  dailyLimit = DEFAULT_DAILY_LIMIT
): DailyBudgetLevel {
  if (amount <= 0) {
    return 'none';
  }
  if (amount <= dailyLimit) {
    return 'under';
  }
  if (amount <= dailyLimit * 1.5) {
    return 'near';
  }
  return 'over';
}

export function getDailyTotalsMap(
  expenses: readonly Expense[],
  year: number,
  month: number
): Record<string, number> {
  const monthExpenses = filterExpensesByMonth(expenses, year, month);
  const map: Record<string, number> = {};
  for (const item of monthExpenses) {
    map[item.date] = (map[item.date] ?? 0) + item.amount;
  }
  return map;
}

export interface ExpenseDateGroup {
  date: string;
  label: string;
  total: number;
  items: Expense[];
}

export function formatRelativeDateLabel(dateStr: string, todayStr: string): string {
  if (dateStr === todayStr) {
    return 'Hôm nay';
  }
  const [ty, tm, td] = todayStr.split('-').map(Number);
  const yesterday = new Date(ty, tm - 1, td - 1);
  if (dateStr === toISODateString(yesterday)) {
    return 'Hôm qua';
  }
  const [, month, day] = dateStr.split('-');
  return `Ngày ${day}/${month}`;
}

export function groupExpensesByDate(
  expenses: readonly Expense[],
  todayStr: string
): ExpenseDateGroup[] {
  const sorted = [...expenses].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return (b.createdAt ?? '').localeCompare(a.createdAt ?? '');
  });

  const groupsMap = new Map<string, ExpenseDateGroup>();
  for (const item of sorted) {
    const existing = groupsMap.get(item.date);
    if (existing) {
      existing.items.push(item);
      existing.total += item.amount;
    } else {
      groupsMap.set(item.date, {
        date: item.date,
        label: formatRelativeDateLabel(item.date, todayStr),
        total: item.amount,
        items: [item],
      });
    }
  }

  return Array.from(groupsMap.values());
}

export interface CalendarCell {
  key: string;
  day: number | null;
  dateStr: string | null;
}

/**
 * Builds Monday-first (T2 -> CN) 7-column calendar cells for a given year & month (1..12).
 */
export function buildCalendarCells(year: number, month: number): CalendarCell[] {
  const firstDayOfMonth = new Date(year, month - 1, 1);
  const daysInMonth = new Date(year, month, 0).getDate();
  // Convert JS Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const leadingEmptyCount = (firstDayOfMonth.getDay() + 6) % 7;

  const cells: CalendarCell[] = [];
  for (let i = 0; i < leadingEmptyCount; i += 1) {
    cells.push({ key: `empty-start-${i}`, day: null, dateStr: null });
  }

  const monthPadded = String(month).padStart(2, '0');
  for (let day = 1; day <= daysInMonth; day += 1) {
    const dayPadded = String(day).padStart(2, '0');
    const dateStr = `${year}-${monthPadded}-${dayPadded}`;
    cells.push({ key: dateStr, day, dateStr });
  }

  const remainder = cells.length % 7;
  if (remainder !== 0) {
    const trailing = 7 - remainder;
    for (let i = 0; i < trailing; i += 1) {
      cells.push({ key: `empty-end-${i}`, day: null, dateStr: null });
    }
  }

  return cells;
}

export interface CategoryBreakdownItem {
  category: ExpenseCategory;
  meta: CategoryMeta;
  amount: number;
  count: number;
  percentage: number;
}

export function getCategoryBreakdown(expenses: readonly Expense[]): CategoryBreakdownItem[] {
  const total = calculateTotalExpenses(expenses);
  const totalsByCategory = new Map<ExpenseCategory, { amount: number; count: number }>();

  for (const item of expenses) {
    const prev = totalsByCategory.get(item.category) ?? { amount: 0, count: 0 };
    totalsByCategory.set(item.category, {
      amount: prev.amount + item.amount,
      count: prev.count + 1,
    });
  }

  const result: CategoryBreakdownItem[] = [];
  for (const [category, stats] of totalsByCategory.entries()) {
    result.push({
      category,
      meta: CATEGORY_META[category],
      amount: stats.amount,
      count: stats.count,
      percentage: total > 0 ? Math.round((stats.amount / total) * 100) : 0,
    });
  }

  return result.sort((a, b) => b.amount - a.amount);
}

export function autoCategorizeTitle(title: string): ExpenseCategory {
  const normalized = title.toLowerCase();
  if (
    /cà phê|cafe|coffee|highland|phúc long|trà sữa|trà đào|trà tắc|sinh tố|nước ép|matcha/.test(
      normalized
    )
  ) {
    return 'drink';
  }
  if (
    /xăng|gửi xe|metro|xe buýt|bus|grab|be |taxi|vé xe|bảo dưỡng xe|rửa xe/.test(normalized)
  ) {
    return 'transport';
  }
  if (/sách|giáo trình|học phí|khóa học|tài liệu|văn phòng phẩm|in ấn|photocopy/.test(normalized)) {
    return 'education';
  }
  if (/điện|nước|wifi|internet|4g|5g|viettel|mobifone|vinaphone|tiền nhà|rác/.test(normalized)) {
    return 'bills';
  }
  if (/xem phim|cgv|lotte|netflix|spotify|game|karaoke|du lịch|cầu lông|bóng đá/.test(normalized)) {
    return 'entertainment';
  }
  if (/siêu thị|winmart|coopmart|bách hóa|quần áo|giày|mỹ phẩm|shopee|lazada|tạp hóa/.test(normalized)) {
    return 'shopping';
  }
  return 'food';
}
