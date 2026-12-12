import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AddExpenseSheet } from '@/components/AddExpenseSheet';
import { BudgetSummaryCard } from '@/components/BudgetSummaryCard';
import { ExpenseItem } from '@/components/ExpenseItem';
import { QuickAddGrid } from '@/components/QuickAddGrid';
import { NewExpenseInput, useExpenses } from '@/context/ExpenseContext';
import { Expense, QuickAddPreset } from '@/types/expense';
import {
  calculateTotalExpenses,
  filterExpensesByMonth,
  formatVND,
  groupExpensesByDate,
} from '@/utils/expenses';

interface FeedbackToast {
  message: string;
  undoAction?: () => void;
}

export default function OverviewScreen() {
  const {
    expenses,
    monthlyBudget,
    todayStr,
    addExpense,
    deleteExpense,
    resetToSampleData,
  } = useExpenses();

  const [isSheetVisible, setIsSheetVisible] = useState(false);
  const [toast, setToast] = useState<FeedbackToast | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [currentYear, currentMonth] = useMemo(() => {
    const [y, m] = todayStr.split('-').map(Number);
    return [y, m];
  }, [todayStr]);

  const currentMonthExpenses = useMemo(
    () => filterExpensesByMonth(expenses, currentYear, currentMonth),
    [currentMonth, currentYear, expenses]
  );

  const monthTotalSpent = useMemo(
    () => calculateTotalExpenses(currentMonthExpenses),
    [currentMonthExpenses]
  );

  const groupedRecentExpenses = useMemo(
    () => groupExpensesByDate(currentMonthExpenses, todayStr),
    [currentMonthExpenses, todayStr]
  );

  const showFeedback = (nextToast: FeedbackToast) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast(nextToast);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const handleQuickAdd = (preset: QuickAddPreset) => {
    const created = addExpense({
      title: preset.title,
      amount: preset.amount,
      category: preset.category,
      date: todayStr,
      source: 'quick-add',
    });

    showFeedback({
      message: `Đã ghi nhanh: ${preset.title} (-${formatVND(preset.amount)})`,
      undoAction: () => {
        deleteExpense(created.id);
        setToast(null);
      },
    });
  };

  const handleCustomSubmit = (input: NewExpenseInput) => {
    const created = addExpense(input);
    showFeedback({
      message: `Đã lưu: ${created.title} (-${formatVND(created.amount)})`,
      undoAction: () => {
        deleteExpense(created.id);
        setToast(null);
      },
    });
  };

  const handleDeleteExpense = (item: Expense) => {
    deleteExpense(item.id);
    showFeedback({
      message: `Đã xóa: ${item.title}`,
      undoAction: () => {
        addExpense({
          title: item.title,
          amount: item.amount,
          category: item.category,
          date: item.date,
          source: item.source,
        });
        setToast(null);
      },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <BudgetSummaryCard
          month={currentMonth}
          year={currentYear}
          totalSpent={monthTotalSpent}
          monthlyBudget={monthlyBudget}
          transactionCount={currentMonthExpenses.length}
        />

        {toast ? (
          <View style={styles.toastBanner}>
            <View style={styles.toastLeft}>
              <Ionicons name="checkmark-circle" size={17} color="#10B981" />
              <Text style={styles.toastText} numberOfLines={1}>
                {toast.message}
              </Text>
            </View>
            {toast.undoAction ? (
              <Pressable onPress={toast.undoAction} hitSlop={8}>
                <Text style={styles.toastUndo}>Hoàn tác</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}

        <QuickAddGrid
          onQuickAdd={handleQuickAdd}
          onOpenCustomModal={() => setIsSheetVisible(true)}
        />

        <View style={styles.recentHeader}>
          <View style={styles.recentTitleRow}>
            <Ionicons name="time-outline" size={18} color="#0F172A" />
            <Text style={styles.recentTitle}>Giao dịch gần đây</Text>
          </View>
          <Text style={styles.recentHint}>Vuốt trái hoặc chạm thùng rác để xóa</Text>
        </View>

        {groupedRecentExpenses.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="sparkles-outline" size={24} color="#059669" />
            </View>
            <Text style={styles.emptyTitle}>Chưa có giao dịch trong tháng này</Text>
            <Text style={styles.emptySub}>
              Chạm vào các nút 1 chạm phía trên để ghi chi tiêu ngay không cần gõ phím.
            </Text>
            <Pressable onPress={resetToSampleData} style={styles.restoreBtn}>
              <Ionicons name="refresh-outline" size={15} color="#059669" />
              <Text style={styles.restoreBtnText}>Nạp lại dữ liệu mẫu</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.groupsList}>
            {groupedRecentExpenses.map((group) => (
              <View key={group.date} style={styles.dateGroup}>
                <View style={styles.dateHeaderRow}>
                  <Text style={styles.dateLabel}>{group.label}</Text>
                  <Text style={styles.dateTotal}>
                    {formatVND(group.total, { signed: true })}
                  </Text>
                </View>

                <View style={styles.groupItems}>
                  {group.items.map((item) => (
                    <ExpenseItem
                      key={item.id}
                      expense={item}
                      onDelete={handleDeleteExpense}
                    />
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <AddExpenseSheet
        visible={isSheetVisible}
        targetDate={todayStr}
        todayStr={todayStr}
        onClose={() => setIsSheetVisible(false)}
        onSubmit={handleCustomSubmit}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 32,
  },
  toastBanner: {
    backgroundColor: '#0F172A',
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 16,
  },
  toastLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  toastText: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  toastUndo: {
    color: '#34D399',
    fontSize: 13,
    fontWeight: '700',
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  recentTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  recentTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  recentHint: {
    fontSize: 11,
    color: '#94A3B8',
  },
  groupsList: {
    gap: 18,
  },
  dateGroup: {
    gap: 8,
  },
  dateHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  dateLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  dateTotal: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
    fontVariant: ['tabular-nums'],
  },
  groupItems: {
    gap: 8,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 26,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  emptyIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 14,
  },
  restoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  restoreBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#059669',
  },
});
