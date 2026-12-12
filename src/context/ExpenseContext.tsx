import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createInitialMockExpenses } from '@/data/mockExpenses';
import { Expense, ExpenseCategory, ExpenseSource } from '@/types/expense';
import {
  DEFAULT_DAILY_LIMIT,
  DEFAULT_MONTHLY_BUDGET,
  toISODateString,
} from '@/utils/expenses';

const STORAGE_KEY_EXPENSES = '@auto_chi_tieu/expenses_v1';
const STORAGE_KEY_BUDGET = '@auto_chi_tieu/monthly_budget_v1';

export interface NewExpenseInput {
  title: string;
  amount: number;
  category: ExpenseCategory;
  date?: string;
  source: ExpenseSource;
}

interface ExpenseContextValue {
  expenses: Expense[];
  monthlyBudget: number;
  dailyLimit: number;
  isHydrated: boolean;
  todayStr: string;
  addExpense: (input: NewExpenseInput) => Expense;
  deleteExpense: (id: string) => void;
  setMonthlyBudget: (budget: number) => void;
  resetToSampleData: () => void;
}

const ExpenseContext = createContext<ExpenseContextValue | undefined>(undefined);

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  const todayStr = useMemo(() => toISODateString(new Date()), []);
  const [expenses, setExpenses] = useState<Expense[]>(() => createInitialMockExpenses());
  const [monthlyBudget, setMonthlyBudgetState] = useState<number>(DEFAULT_MONTHLY_BUDGET);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    async function hydrate() {
      try {
        const [rawExpenses, rawBudget] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY_EXPENSES),
          AsyncStorage.getItem(STORAGE_KEY_BUDGET),
        ]);

        if (!isMounted) {
          return;
        }

        if (rawExpenses) {
          const parsed = JSON.parse(rawExpenses) as Expense[];
          if (Array.isArray(parsed)) {
            setExpenses(parsed);
          }
        } else {
          const initial = createInitialMockExpenses();
          setExpenses(initial);
          await AsyncStorage.setItem(STORAGE_KEY_EXPENSES, JSON.stringify(initial));
        }

        if (rawBudget) {
          const parsedBudget = Number(rawBudget);
          if (!Number.isNaN(parsedBudget) && parsedBudget > 0) {
            setMonthlyBudgetState(parsedBudget);
          }
        }
      } catch {
        // Keep in-memory initial mock data if storage read fails
      } finally {
        if (isMounted) {
          setIsHydrated(true);
        }
      }
    }

    void hydrate();
    return () => {
      isMounted = false;
    };
  }, []);

  const persistExpenses = useCallback((next: Expense[]) => {
    void AsyncStorage.setItem(STORAGE_KEY_EXPENSES, JSON.stringify(next)).catch(() => {});
  }, []);

  const addExpense = useCallback(
    (input: NewExpenseInput): Expense => {
      const nowIso = new Date().toISOString();
      const newItem: Expense = {
        id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: input.title.trim(),
        amount: Math.round(input.amount),
        category: input.category,
        date: input.date ?? todayStr,
        source: input.source,
        createdAt: nowIso,
      };

      setExpenses((prev) => {
        const next = [newItem, ...prev];
        persistExpenses(next);
        return next;
      });

      return newItem;
    },
    [persistExpenses, todayStr]
  );

  const deleteExpense = useCallback(
    (id: string) => {
      setExpenses((prev) => {
        const next = prev.filter((item) => item.id !== id);
        persistExpenses(next);
        return next;
      });
    },
    [persistExpenses]
  );

  const setMonthlyBudget = useCallback((budget: number) => {
    const safe = Math.max(100_000, Math.round(budget));
    setMonthlyBudgetState(safe);
    void AsyncStorage.setItem(STORAGE_KEY_BUDGET, String(safe)).catch(() => {});
  }, []);

  const resetToSampleData = useCallback(() => {
    const initial = createInitialMockExpenses();
    setExpenses(initial);
    persistExpenses(initial);
  }, [persistExpenses]);

  const dailyLimit = useMemo(() => {
    // Keep 100.000đ/day default when monthly budget is 3.000.000đ, or scale proportionally
    return monthlyBudget === DEFAULT_MONTHLY_BUDGET
      ? DEFAULT_DAILY_LIMIT
      : Math.round(monthlyBudget / 30);
  }, [monthlyBudget]);

  const value = useMemo<ExpenseContextValue>(
    () => ({
      expenses,
      monthlyBudget,
      dailyLimit,
      isHydrated,
      todayStr,
      addExpense,
      deleteExpense,
      setMonthlyBudget,
      resetToSampleData,
    }),
    [
      addExpense,
      dailyLimit,
      deleteExpense,
      expenses,
      isHydrated,
      monthlyBudget,
      resetToSampleData,
      setMonthlyBudget,
      todayStr,
    ]
  );

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
}

export function useExpenses(): ExpenseContextValue {
  const ctx = useContext(ExpenseContext);
  if (!ctx) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return ctx;
}
