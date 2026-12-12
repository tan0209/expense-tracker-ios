import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  buildCalendarCells,
  DailyBudgetLevel,
  formatCompactVND,
  getDailyBudgetLevel,
} from '@/utils/expenses';

interface ExpenseCalendarGridProps {
  year: number;
  month: number;
  dailyTotals: Record<string, number>;
  selectedDate: string;
  todayStr: string;
  dailyLimit: number;
  onSelectDate: (dateStr: string) => void;
}

const WEEKDAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const LEVEL_STYLES: Record<
  DailyBudgetLevel,
  { bg: string; amountColor: string; dotColor: string | null }
> = {
  none: {
    bg: '#F8FAFC',
    amountColor: '#94A3B8',
    dotColor: null,
  },
  under: {
    bg: '#ECFDF5',
    amountColor: '#047857',
    dotColor: '#10B981',
  },
  near: {
    bg: '#FFFBEB',
    amountColor: '#B45309',
    dotColor: '#F59E0B',
  },
  over: {
    bg: '#FFF1F2',
    amountColor: '#BE123C',
    dotColor: '#F43F5E',
  },
};

export function ExpenseCalendarGrid({
  year,
  month,
  dailyTotals,
  selectedDate,
  todayStr,
  dailyLimit,
  onSelectDate,
}: ExpenseCalendarGridProps) {
  const cells = useMemo(() => buildCalendarCells(year, month), [year, month]);

  const rows = useMemo(() => {
    const result = [];
    for (let i = 0; i < cells.length; i += 7) {
      result.push(cells.slice(i, i + 7));
    }
    return result;
  }, [cells]);

  return (
    <View style={styles.card}>
      <View style={styles.weekdayRow}>
        {WEEKDAY_LABELS.map((day, idx) => (
          <View key={day} style={styles.weekdayCell}>
            <Text
              style={[
                styles.weekdayText,
                idx >= 5 && styles.weekdayWeekendText,
              ]}
            >
              {day}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.gridRows}>
        {rows.map((row, rowIndex) => (
          <View key={`week-${rowIndex}`} style={styles.weekRow}>
            {row.map((cell) => {
              if (!cell.dateStr || cell.day === null) {
                return <View key={cell.key} style={styles.emptyCell} />;
              }

              const dateStr = cell.dateStr;
              const spent = dailyTotals[dateStr] ?? 0;
              const level = getDailyBudgetLevel(spent, dailyLimit);
              const theme = LEVEL_STYLES[level];
              const isSelected = dateStr === selectedDate;
              const isToday = dateStr === todayStr;

              return (
                <Pressable
                  key={cell.key}
                  onPress={() => onSelectDate(dateStr)}
                  style={({ pressed }) => [
                    styles.dayCell,
                    { backgroundColor: theme.bg },
                    isSelected && styles.dayCellSelected,
                    pressed && styles.dayCellPressed,
                  ]}
                >
                  <View style={styles.dayTopRow}>
                    <Text
                      style={[
                        styles.dayNumber,
                        isToday && styles.dayNumberToday,
                        isSelected && styles.dayNumberSelected,
                      ]}
                    >
                      {cell.day}
                    </Text>
                    {theme.dotColor ? (
                      <View
                        style={[styles.statusDot, { backgroundColor: theme.dotColor }]}
                      />
                    ) : null}
                  </View>

                  <Text
                    style={[styles.dayAmount, { color: theme.amountColor }]}
                    numberOfLines={1}
                  >
                    {formatCompactVND(spent)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: '#F1F5F9' }]} />
          <Text style={styles.legendLabel}>0đ</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: '#A7F3D0' }]} />
          <Text style={styles.legendLabel}>≤ {formatCompactVND(dailyLimit)}</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: '#FDE68A' }]} />
          <Text style={styles.legendLabel}>
            {formatCompactVND(dailyLimit)}–{formatCompactVND(dailyLimit * 1.5)}
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendSwatch, { backgroundColor: '#FECDD3' }]} />
          <Text style={styles.legendLabel}>&gt; {formatCompactVND(dailyLimit * 1.5)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
    marginBottom: 18,
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
  },
  weekdayText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  weekdayWeekendText: {
    color: '#059669',
  },
  gridRows: {
    gap: 6,
  },
  weekRow: {
    flexDirection: 'row',
    gap: 6,
  },
  emptyCell: {
    flex: 1,
    minHeight: 54,
  },
  dayCell: {
    flex: 1,
    minHeight: 54,
    borderRadius: 12,
    paddingVertical: 6,
    paddingHorizontal: 4,
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  dayCellSelected: {
    borderColor: '#059669',
    borderWidth: 2,
  },
  dayCellPressed: {
    opacity: 0.8,
  },
  dayTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  dayNumber: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
    fontVariant: ['tabular-nums'],
  },
  dayNumberToday: {
    color: '#059669',
    fontWeight: '800',
    textDecorationLine: 'underline',
  },
  dayNumberSelected: {
    color: '#059669',
    fontWeight: '800',
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 999,
  },
  dayAmount: {
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    minHeight: 14,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendSwatch: {
    width: 11,
    height: 11,
    borderRadius: 4,
  },
  legendLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
});
