import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatVND, getMonthlyProgressSummary } from '@/utils/expenses';

interface BudgetSummaryCardProps {
  month: number;
  year: number;
  totalSpent: number;
  monthlyBudget: number;
  transactionCount: number;
}

const PROGRESS_THEME = {
  safe: {
    barColor: '#059669',
    badgeBg: '#ECFDF5',
    badgeText: '#047857',
    label: 'Chi tiêu hợp lý',
    icon: 'checkmark-circle' as const,
  },
  warning: {
    barColor: '#D97706',
    badgeBg: '#FFFBEB',
    badgeText: '#B45309',
    label: 'Sắp chạm ngân sách',
    icon: 'alert-circle' as const,
  },
  danger: {
    barColor: '#DC2626',
    badgeBg: '#FEF2F2',
    badgeText: '#B91C1C',
    label: 'Cảnh báo vượt mức',
    icon: 'warning' as const,
  },
};

export function BudgetSummaryCard({
  month,
  year,
  totalSpent,
  monthlyBudget,
  transactionCount,
}: BudgetSummaryCardProps) {
  const summary = getMonthlyProgressSummary(totalSpent, monthlyBudget);
  const theme = PROGRESS_THEME[summary.level];
  const isOverBudget = summary.remaining < 0;

  return (
    <View style={styles.wrapper}>
      <View style={styles.topHeader}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Ionicons name="wallet" size={20} color="#FFFFFF" />
          </View>
          <View>
            <Text style={styles.appName}>Auto Chi Tiêu</Text>
            <Text style={styles.tagline}>Ghi chép 1 chạm • Không cần gõ số</Text>
          </View>
        </View>
        <View style={styles.monthPill}>
          <Ionicons name="calendar-outline" size={14} color="#059669" />
          <Text style={styles.monthPillText}>
            Tháng {month}, {year}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardLabel}>Tổng chi tháng này</Text>
          <View style={[styles.statusBadge, { backgroundColor: theme.badgeBg }]}>
            <Ionicons name={theme.icon} size={13} color={theme.badgeText} />
            <Text style={[styles.statusBadgeText, { color: theme.badgeText }]}>
              {theme.label} ({summary.percentage}%)
            </Text>
          </View>
        </View>

        <Text style={styles.totalAmount}>{formatVND(totalSpent)}</Text>

        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.round(summary.ratio * 100)}%`,
                backgroundColor: theme.barColor,
              },
            ]}
          />
        </View>

        <View style={styles.metricsRow}>
          <View style={styles.metricBlock}>
            <Text style={styles.metricLabel}>Ngân sách tháng</Text>
            <Text style={styles.metricValue}>{formatVND(monthlyBudget)}</Text>
          </View>

          <View style={styles.metricDivider} />

          <View style={styles.metricBlock}>
            <Text style={styles.metricLabel}>
              {isOverBudget ? 'Đã vượt ngân sách' : 'Số tiền còn lại'}
            </Text>
            <Text
              style={[
                styles.metricValue,
                { color: isOverBudget ? '#DC2626' : '#059669' },
              ]}
            >
              {isOverBudget
                ? `-${formatVND(Math.abs(summary.remaining))}`
                : formatVND(summary.remaining)}
            </Text>
          </View>

          <View style={styles.metricDivider} />

          <View style={styles.metricBlockRight}>
            <Text style={styles.metricLabel}>Giao dịch</Text>
            <Text style={styles.metricValue}>{transactionCount} khoản</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 20,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    gap: 8,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 1,
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontSize: 21,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  tagline: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
  },
  monthPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  monthPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#047857',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  totalAmount: {
    fontSize: 34,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 8,
    marginBottom: 14,
    letterSpacing: -0.6,
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  metricBlock: {
    flex: 1,
  },
  metricBlockRight: {
    alignItems: 'flex-end',
  },
  metricDivider: {
    width: 1,
    height: 28,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 10,
  },
  metricLabel: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 3,
  },
  metricValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    fontVariant: ['tabular-nums'],
  },
});
