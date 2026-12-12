import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useRef, useState } from 'react';
import {
  GestureResponderEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Expense } from '@/types/expense';
import { CATEGORY_META, formatVND, SOURCE_META } from '@/utils/expenses';

interface ExpenseItemProps {
  expense: Expense;
  onDelete: (expense: Expense) => void;
}

const SWIPE_OPEN_X = -74;

export function ExpenseItem({ expense, onDelete }: ExpenseItemProps) {
  const category = CATEGORY_META[expense.category];
  const source = SOURCE_META[expense.source];
  const [offsetX, setOffsetX] = useState(0);
  const touchStartRef = useRef<{ x: number; y: number; baseOffset: number }>({
    x: 0,
    y: 0,
    baseOffset: 0,
  });

  const handleTouchStart = (e: GestureResponderEvent) => {
    const { pageX, pageY } = e.nativeEvent;
    touchStartRef.current = { x: pageX, y: pageY, baseOffset: offsetX };
  };

  const handleMoveShouldSetResponder = (e: GestureResponderEvent) => {
    const dx = e.nativeEvent.pageX - touchStartRef.current.x;
    const dy = e.nativeEvent.pageY - touchStartRef.current.y;
    return Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.5;
  };

  const handleResponderMove = (e: GestureResponderEvent) => {
    const dx = e.nativeEvent.pageX - touchStartRef.current.x;
    const next = Math.min(0, Math.max(-92, touchStartRef.current.baseOffset + dx));
    setOffsetX(next);
  };

  const handleResponderEnd = () => {
    setOffsetX((curr) => (curr < -38 ? SWIPE_OPEN_X : 0));
  };

  const isSwipedOpen = offsetX <= SWIPE_OPEN_X;

  return (
    <View style={styles.swipeContainer}>
      <View style={styles.deleteBackdrop}>
        <Pressable
          accessibilityLabel={`Xóa ${expense.title}`}
          onPress={() => onDelete(expense)}
          style={styles.swipeDeleteButton}
        >
          <Ionicons name="trash-outline" size={18} color="#FFFFFF" />
          <Text style={styles.swipeDeleteText}>Xóa</Text>
        </Pressable>
      </View>

      <View
        onTouchStart={handleTouchStart}
        onMoveShouldSetResponder={handleMoveShouldSetResponder}
        onResponderMove={handleResponderMove}
        onResponderRelease={handleResponderEnd}
        onResponderTerminate={handleResponderEnd}
        style={[styles.row, { transform: [{ translateX: offsetX }] }]}
      >
        <Pressable
          disabled={!isSwipedOpen}
          onPress={() => setOffsetX(0)}
          style={styles.leftContent}
        >
          <View style={[styles.iconBox, { backgroundColor: category.bgColor }]}>
            <Ionicons name={category.icon} size={20} color={category.color} />
          </View>

          <View style={styles.textBlock}>
            <Text style={styles.title} numberOfLines={1}>
              {expense.title}
            </Text>
            <View style={styles.metaRow}>
              <Text style={styles.categoryText}>{category.label}</Text>
              <Text style={styles.dot}>•</Text>
              <View style={styles.sourcePill}>
                <Ionicons name={source.icon} size={11} color="#64748B" />
                <Text style={styles.sourceText}>{source.label}</Text>
              </View>
            </View>
          </View>
        </Pressable>

        <View style={styles.rightContent}>
          <Text style={styles.amount}>{formatVND(expense.amount, { signed: true })}</Text>
          <Pressable
            accessibilityLabel={`Nút xóa ${expense.title}`}
            hitSlop={8}
            onPress={() => onDelete(expense)}
            style={({ pressed }) => [
              styles.inlineDeleteBtn,
              pressed && styles.inlineDeleteBtnPressed,
            ]}
          >
            <Ionicons name="trash-outline" size={15} color="#94A3B8" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  swipeContainer: {
    position: 'relative',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#EF4444',
  },
  deleteBackdrop: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swipeDeleteButton: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  swipeDeleteText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  row: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 13,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 8,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  categoryText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  dot: {
    fontSize: 12,
    color: '#CBD5E1',
  },
  sourcePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  sourceText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '500',
  },
  rightContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    fontVariant: ['tabular-nums'],
  },
  inlineDeleteBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlineDeleteBtnPressed: {
    backgroundColor: '#FEE2E2',
  },
});
