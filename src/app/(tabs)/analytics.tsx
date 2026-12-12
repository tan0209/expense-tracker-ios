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
import { useExpenses } from '@/context/ExpenseContext';
import {
  calculateTotalExpenses,
  filterExpensesByMonth,
  formatVND,
  getCategoryBreakdown,
  SOURCE_META,
} from '@/utils/expenses';

export default function AnalyticsScreen() {
  const { expenses, monthlyBudget, todayStr } = useExpenses();

  const [initialYear, initialMonth] = useMemo(() => {
    const [y, m] = todayStr.split('-').map(Number);
    return [y, m];
  }, [todayStr]);

  const [viewYear, setViewYear] = useState(initialYear);
  const [viewMonth, setViewMonth] = useState(initialMonth);

  const handleChangeMonth = (delta: number) => {
    const nextDate = new Date(viewYear, viewMonth - 1 + delta, 1);
    setViewYear(nextDate.getFullYear());
    setViewMonth(nextDate.getMonth() + 1);
  };

  const monthExpenses = useMemo(
    () => filterExpensesByMonth(expenses, viewYear, viewMonth),
    [expenses, viewMonth, viewYear]
  );

  const monthTotal = useMemo(
    () => calculateTotalExpenses(monthExpenses),
    [monthExpenses]
  );

  const breakdown = useMemo(
    () => getCategoryBreakdown(monthExpenses),
    [monthExpenses]
  );

  const zeroTypingStats = useMemo(() => {
    if (monthExpenses.length === 0) {
      return { autoCount: 0, ratioPercent: 0, bySource: [] };
    }
    const counts: Record<string, number> = {};
    let autoCount = 0;
    for (const item of monthExpenses) {
      counts[item.source] = (counts[item.source] ?? 0) + 1;
      if (item.source !== 'manual') {
        autoCount += 1;
      }
    }
    const bySource = (['quick-add', 'ocr', 'voice', 'manual'] as const).map((src) => ({
      meta: SOURCE_META[src],
      count: counts[src] ?? 0,
    }));

    return {
      autoCount,
      ratioPercent: Math.round((autoCount / monthExpenses.length) * 100),
      bySource,
    };
  }, [monthExpenses]);

  const topCategory = breakdown[0] ?? null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.screenTitle}>Thống kê</Text>
            <Text style={styles.screenSub}>Phân tích tỷ trọng danh mục</Text>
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

        {/* Overview Proportion Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View>
              <Text style={styles.heroLabel}>Tổng chi tiêu tháng {viewMonth}</Text>
              <Text style={styles.heroTotal}>{formatVND(monthTotal)}</Text>
            </View>
            <View style={styles.budgetTag}>
              <Text style={styles.budgetTagText}>
                {Math.round((monthTotal / Math.max(1, monthlyBudget)) * 100)}% ngân sách
              </Text>
            </View>
          </View>

          {/* Stacked Multi-Category Proportion Bar */}
          {breakdown.length > 0 ? (
            <>
              <View style={styles.stackedBar}>
                {breakdown.map((item) => (
                  <View
                    key={item.category}
                    style={{
                      flex: Math.max(item.amount, 1),
                      backgroundColor: item.meta.color,
                    }}
                  />
                ))}
              </View>

              <View style={styles.legendWrap}>
                {breakdown.map((item) => (
                  <View key={item.category} style={styles.legendChip}>
                    <View
                      style={[styles.legendDot, { backgroundColor: item.meta.color }]}
                    />
                    <Text style={styles.legendText}>
                      {item.meta.label} {item.percentage}%
                    </Text>
                  </View>
                ))}
              </View>
            </>
          ) : (
            <Text style={styles.emptyHint}>
              Chưa có dữ liệu chi tiêu trong tháng {viewMonth}/{viewYear}.
            </Text>
          )}
        </View>

        {/* Quick Insights Row */}
        <View style={styles.insightsRow}>
          <View style={styles.insightCard}>
            <View style={[styles.insightIcon, { backgroundColor: '#ECFDF5' }]}>
              <Ionicons name="flash-outline" size={17} color="#059669" />
            </View>
            <Text style={styles.insightLabel}>Không cần gõ phím</Text>
            <Text style={styles.insightValue}>{zeroTypingStats.ratioPercent}%</Text>
            <Text style={styles.insightMeta}>
              {zeroTypingStats.autoCount}/{monthExpenses.length} giao dịch tự động
            </Text>
          </View>

          <View style={styles.insightCard}>
            <View
              style={[
                styles.insightIcon,
                { backgroundColor: topCategory ? topCategory.meta.bgColor : '#F1F5F9' },
              ]}
            >
              <Ionicons
                name={topCategory ? topCategory.meta.icon : 'pie-chart-outline'}
                size={17}
                color={topCategory ? topCategory.meta.color : '#64748B'}
              />
            </View>
            <Text style={styles.insightLabel}>Chi nhiều nhất</Text>
            <Text style={styles.insightValue} numberOfLines={1}>
              {topCategory ? topCategory.meta.label : '—'}
            </Text>
            <Text style={styles.insightMeta}>
              {topCategory ? `${formatVND(topCategory.amount)} (${topCategory.percentage}%)` : '0 ₫'}
            </Text>
          </View>
        </View>

        {/* Category Breakdown List */}
        <Text style={styles.sectionTitle}>Chi tiết theo danh mục</Text>
        {breakdown.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="bar-chart-outline" size={26} color="#94A3B8" />
            <Text style={styles.emptyCardText}>
              Thêm giao dịch ở tab Tổng quan hoặc Lịch để xem biểu đồ phân tích.
            </Text>
          </View>
        ) : (
          <View style={styles.categoryList}>
            {breakdown.map((item) => (
              <View key={item.category} style={styles.categoryCard}>
                <View style={styles.categoryTopRow}>
                  <View style={styles.categoryLeft}>
                    <View
                      style={[
                        styles.catIconBox,
                        { backgroundColor: item.meta.bgColor },
                      ]}
                    >
                      <Ionicons
                        name={item.meta.icon}
                        size={19}
                        color={item.meta.color}
                      />
                    </View>
                    <View>
                      <Text style={styles.catName}>{item.meta.label}</Text>
                      <Text style={styles.catCount}>{item.count} giao dịch</Text>
                    </View>
                  </View>

                  <View style={styles.categoryRight}>
                    <Text style={styles.catAmount}>{formatVND(item.amount)}</Text>
                    <Text style={[styles.catPercent, { color: item.meta.color }]}>
                      {item.percentage}%
                    </Text>
                  </View>
                </View>

                <View style={styles.catBarTrack}>
                  <View
                    style={[
                      styles.catBarFill,
                      {
                        width: `${Math.max(item.percentage, 3)}%`,
                        backgroundColor: item.meta.color,
                      },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Source Breakdown Card */}
        {monthExpenses.length > 0 ? (
          <View style={styles.sourceCard}>
            <Text style={styles.sourceCardTitle}>Nguồn ghi nhận giao dịch</Text>
            <View style={styles.sourceGrid}>
              {zeroTypingStats.bySource.map((src) => (
                <View key={src.meta.id} style={styles.sourceBox}>
                  <Ionicons name={src.meta.icon} size={16} color="#059669" />
                  <Text style={styles.sourceCount}>{src.count}</Text>
                  <Text style={styles.sourceLabel}>{src.meta.label}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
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
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
    marginBottom: 14,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  heroLabel: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  heroTotal: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  budgetTag: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  budgetTagText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#059669',
    fontVariant: ['tabular-nums'],
  },
  stackedBar: {
    height: 14,
    borderRadius: 999,
    overflow: 'hidden',
    flexDirection: 'row',
    gap: 2,
    backgroundColor: '#F1F5F9',
    marginBottom: 14,
  },
  legendWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  legendChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  legendText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  emptyHint: {
    fontSize: 13,
    color: '#94A3B8',
  },
  insightsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  insightCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  insightIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  insightLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  insightValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  insightMeta: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 3,
    fontVariant: ['tabular-nums'],
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  categoryList: {
    gap: 10,
    marginBottom: 18,
  },
  categoryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  categoryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  catIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  catCount: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
  },
  categoryRight: {
    alignItems: 'flex-end',
  },
  catAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    fontVariant: ['tabular-nums'],
  },
  catPercent: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  catBarTrack: {
    height: 7,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
  },
  catBarFill: {
    height: '100%',
    borderRadius: 999,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  emptyCardText: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
  },
  sourceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  sourceCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  sourceGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  sourceBox: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 3,
  },
  sourceCount: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    fontVariant: ['tabular-nums'],
  },
  sourceLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
});
