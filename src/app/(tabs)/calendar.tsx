import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AddExpenseSheet } from '@/components/AddExpenseSheet';
import { ExpenseCalendarGrid } from '@/components/ExpenseCalendarGrid';
import { ExpenseItem } from '@/components/ExpenseItem';
import { useExpenses } from '@/context/ExpenseContext';
import { QUICK_ADD_PRESETS } from '@/data/mockExpenses';
import {
  calculateTotalExpenses,
  filterExpensesByMonth,
  formatVND,
  getDailyTotalsMap,
} from '@/utils/expenses';

export default function CalendarScreen() {
  const { expenses, dailyLimit, todayStr, addExpense, deleteExpense } = useExpenses();

  const [initialYear, initialMonth] = useMemo(() => {
    const [y, m] = todayStr.split('-').map(Number);
    return [y, m];
  }, [todayStr]);

  const [viewYear, setViewYear] = useState(initialYear);
  const [viewMonth, setViewMonth] = useState(initialMonth);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [isSheetVisible, setIsSheetVisible] = useState(false);

  const handleChangeMonth = (delta: number) => {
    const nextDate = new Date(viewYear, viewMonth - 1 + delta, 1);
    const nextYear = nextDate.getFullYear();
    const nextMonth = nextDate.getMonth() + 1;
    setViewYear(nextYear);
    setViewMonth(nextMonth);

    const monthPrefix = `${nextYear}-${String(nextMonth).padStart(2, '0')}`;
    if (todayStr.startsWith(monthPrefix)) {
      setSelectedDate(todayStr);
    } else {
      setSelectedDate(`${monthPrefix}-01`);
    }
  };

  const monthExpenses = useMemo(
    () => filterExpensesByMonth(expenses, viewYear, viewMonth),
    [expenses, viewMonth, viewYear]
  );

  const dailyTotals = useMemo(
    () => getDailyTotalsMap(expenses, viewYear, viewMonth),
    [expenses, viewMonth, viewYear]
  );

  const monthTotal = useMemo(
    () => calculateTotalExpenses(monthExpenses),
    [monthExpenses]
  );

  const averagePerDay = useMemo(() => {
    if (monthTotal === 0) {
      return 0;
    }
    const [ty, tm, td] = todayStr.split('-').map(Number);
    const daysInViewedMonth = new Date(viewYear, viewMonth, 0).getDate();
    const divisor =
      viewYear === ty && viewMonth === tm ? Math.max(1, td) : daysInViewedMonth;
    return Math.round(monthTotal / divisor);
  }, [monthTotal, todayStr, viewMonth, viewYear]);

  const selectedDayExpenses = useMemo(
    () =>
      expenses
        .filter((item) => item.date === selectedDate)
        .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')),
    [expenses, selectedDate]
  );

  const selectedDayTotal = useMemo(
    () => calculateTotalExpenses(selectedDayExpenses),
    [selectedDayExpenses]
  );

  const selectedDateDisplay = useMemo(() => {
    const [, m, d] = selectedDate.split('-');
    return `${d}/${m}`;
  }, [selectedDate]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header & Month Selector */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.screenTitle}>Lịch chi tiêu</Text>
            <Text style={styles.screenSub}>
              Hạn mức ngày: {formatVND(dailyLimit)}/ngày
            </Text>
          </View>

          <View style={styles.monthSwitcher}>
            <Pressable
              accessibilityLabel="Tháng trước"
              onPress={() => handleChangeMonth(-1)}
              style={styles.navBtn}
              hitSlop={6}
            >
              <Ionicons name="chevron-back" size={18} color="#0F172A" />
            </Pressable>
            <Text style={styles.monthTitle}>
              Tháng {viewMonth}, {viewYear}
            </Text>
            <Pressable
              accessibilityLabel="Tháng sau"
              onPress={() => handleChangeMonth(1)}
              style={styles.navBtn}
              hitSlop={6}
            >
              <Ionicons name="chevron-forward" size={18} color="#0F172A" />
            </Pressable>
          </View>
        </View>

        {/* Month Summary Cards */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <View style={styles.summaryIconRow}>
              <View style={[styles.summaryIcon, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="wallet-outline" size={16} color="#059669" />
              </View>
              <Text style={styles.summaryLabel}>Tổng chi tháng</Text>
            </View>
            <Text style={styles.summaryValue}>{formatVND(monthTotal)}</Text>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.summaryIconRow}>
              <View style={[styles.summaryIcon, { backgroundColor: '#EEF2FF' }]}>
                <Ionicons name="trending-up-outline" size={16} color="#4F46E5" />
              </View>
              <Text style={styles.summaryLabel}>Trung bình/ngày</Text>
            </View>
            <Text style={styles.summaryValue}>{formatVND(averagePerDay)}</Text>
          </View>
        </View>

        {/* 7-Column Calendar Heatmap Grid */}
        <ExpenseCalendarGrid
          year={viewYear}
          month={viewMonth}
          dailyTotals={dailyTotals}
          selectedDate={selectedDate}
          todayStr={todayStr}
          dailyLimit={dailyLimit}
          onSelectDate={setSelectedDate}
        />

        {/* Selected Day Bottom Detail List */}
        <View style={styles.detailHeader}>
          <View style={styles.detailTitleWrap}>
            <Text style={styles.detailTitle}>
              Chi tiết ngày {selectedDateDisplay} — Tổng: {formatVND(selectedDayTotal)}
            </Text>
          </View>
          <Pressable
            onPress={() => setIsSheetVisible(true)}
            style={styles.addForDayBtn}
          >
            <Ionicons name="add" size={16} color="#059669" />
            <Text style={styles.addForDayText}>Thêm</Text>
          </Pressable>
        </View>

        {selectedDayExpenses.length === 0 ? (
          <View style={styles.emptyDayCard}>
            <View style={styles.emptyIconWrap}>
              <Ionicons name="leaf-outline" size={22} color="#059669" />
            </View>
            <Text style={styles.emptyDayTitle}>
              Ngày {selectedDateDisplay} chưa có khoản chi nào
            </Text>
            <Text style={styles.emptyDaySub}>
              Chạm nhanh bên dưới hoặc mở bảng nhập để bổ sung giao dịch cho ngày này.
            </Text>

            <View style={styles.emptyQuickRow}>
              {QUICK_ADD_PRESETS.slice(0, 3).map((preset) => (
                <Pressable
                  key={preset.id}
                  onPress={() =>
                    addExpense({
                      title: preset.title,
                      amount: preset.amount,
                      category: preset.category,
                      date: selectedDate,
                      source: 'quick-add',
                    })
                  }
                  style={styles.emptyQuickChip}
                >
                  <Text style={styles.emptyQuickChipText}>
                    + {preset.title} {preset.shortAmount}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={() => setIsSheetVisible(true)}
              style={styles.emptyAddButton}
            >
              <Ionicons name="add-circle-outline" size={17} color="#FFFFFF" />
              <Text style={styles.emptyAddButtonText}>
                Thêm chi tiêu cho ngày {selectedDateDisplay}
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.dayList}>
            {selectedDayExpenses.map((item) => (
              <ExpenseItem
                key={item.id}
                expense={item}
                onDelete={(exp) => deleteExpense(exp.id)}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <AddExpenseSheet
        visible={isSheetVisible}
        targetDate={selectedDate}
        todayStr={todayStr}
        onClose={() => setIsSheetVisible(false)}
        onSubmit={(input) => addExpense(input)}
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 8,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  screenSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  monthSwitcher: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  navBtn: {
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    paddingHorizontal: 4,
    fontVariant: ['tabular-nums'],
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  summaryIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 6,
  },
  summaryIcon: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
    fontVariant: ['tabular-nums'],
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  detailTitleWrap: {
    flex: 1,
  },
  detailTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    fontVariant: ['tabular-nums'],
  },
  addForDayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  addForDayText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#059669',
  },
  dayList: {
    gap: 8,
  },
  emptyDayCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  emptyIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  emptyDayTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  emptyDaySub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 14,
  },
  emptyQuickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 7,
    marginBottom: 14,
  },
  emptyQuickChip: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  emptyQuickChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  emptyAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#059669',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  emptyAddButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
