import type { ComponentProps } from 'react';
import type Ionicons from '@expo/vector-icons/Ionicons';

export type IoniconName = ComponentProps<typeof Ionicons>['name'];

export type ExpenseSource = 'quick-add' | 'ocr' | 'voice' | 'manual';

export type ExpenseCategory =
  | 'food'
  | 'drink'
  | 'transport'
  | 'shopping'
  | 'bills'
  | 'education'
  | 'entertainment';

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  /** ISO date string in YYYY-MM-DD format */
  date: string;
  source: ExpenseSource;
  createdAt?: string;
}

export interface CategoryMeta {
  id: ExpenseCategory;
  label: string;
  icon: IoniconName;
  bgColor: string;
  color: string;
}

export interface SourceMeta {
  id: ExpenseSource;
  label: string;
  icon: IoniconName;
}

export interface QuickAddPreset {
  id: string;
  title: string;
  shortAmount: string;
  amount: number;
  category: ExpenseCategory;
  icon: IoniconName;
}
