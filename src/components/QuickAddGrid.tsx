import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { QUICK_ADD_PRESETS } from '@/data/mockExpenses';
import { QuickAddPreset } from '@/types/expense';
import { CATEGORY_META } from '@/utils/expenses';

interface QuickAddGridProps {
  onQuickAdd: (preset: QuickAddPreset) => void;
  onOpenCustomModal: () => void;
}

export function QuickAddGrid({ onQuickAdd, onOpenCustomModal }: QuickAddGridProps) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.titleRow}>
          <Ionicons name="flash" size={17} color="#059669" />
          <Text style={styles.sectionTitle}>Nhập nhanh 1 chạm</Text>
        </View>
        <Text style={styles.sectionHint}>Chạm để ghi ngay</Text>
      </View>

      <View style={styles.grid}>
        {QUICK_ADD_PRESETS.map((preset) => {
          const catMeta = CATEGORY_META[preset.category];
          return (
            <Pressable
              key={preset.id}
              onPress={() => onQuickAdd(preset)}
              style={({ pressed }) => [
                styles.chipCard,
                pressed && styles.chipCardPressed,
              ]}
            >
              <View style={[styles.iconCircle, { backgroundColor: catMeta.bgColor }]}>
                <Ionicons name={preset.icon} size={18} color={catMeta.color} />
              </View>
              <View style={styles.chipTextWrap}>
                <Text style={styles.chipTitle} numberOfLines={1}>
                  {preset.title}
                </Text>
                <Text style={styles.chipAmount}>{preset.shortAmount}</Text>
              </View>
              <View style={styles.plusBadge}>
                <Ionicons name="add" size={14} color="#059669" />
              </View>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={onOpenCustomModal}
        style={({ pressed }) => [
          styles.scanButton,
          pressed && styles.scanButtonPressed,
        ]}
      >
        <View style={styles.scanButtonLeft}>
          <View style={styles.scanIconWrap}>
            <Ionicons name="scan-outline" size={18} color="#FFFFFF" />
          </View>
          <View>
            <Text style={styles.scanButtonTitle}>+ Nhập nhanh / Quét hóa đơn</Text>
            <Text style={styles.scanButtonSub}>
              Quét biên lai OCR, giọng nói hoặc chọn mức tiền nhanh
            </Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={18} color="#A7F3D0" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 22,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  sectionHint: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12,
  },
  chipCard: {
    width: '48.5%',
    flexGrow: 1,
    minWidth: 150,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#EEF2F6',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  chipCardPressed: {
    backgroundColor: '#ECFDF5',
    borderColor: '#6EE7B7',
    transform: [{ scale: 0.98 }],
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipTextWrap: {
    flex: 1,
  },
  chipTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
  },
  chipAmount: {
    fontSize: 14,
    fontWeight: '800',
    color: '#059669',
    marginTop: 1,
    fontVariant: ['tabular-nums'],
  },
  plusBadge: {
    width: 22,
    height: 22,
    borderRadius: 999,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanButton: {
    backgroundColor: '#059669',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 3,
  },
  scanButtonPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  scanButtonLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  scanIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanButtonTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scanButtonSub: {
    fontSize: 12,
    color: '#D1FAE5',
    marginTop: 2,
  },
});
