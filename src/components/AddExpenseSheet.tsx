import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { NewExpenseInput } from '@/context/ExpenseContext';
import {
  SIMULATED_OCR_RECEIPTS,
  SIMULATED_VOICE_SAMPLES,
} from '@/data/mockExpenses';
import { ExpenseCategory, ExpenseSource } from '@/types/expense';
import {
  autoCategorizeTitle,
  CATEGORY_LIST,
  formatCompactVND,
  formatVND,
} from '@/utils/expenses';

interface AddExpenseSheetProps {
  visible: boolean;
  targetDate: string;
  todayStr: string;
  onClose: () => void;
  onSubmit: (input: NewExpenseInput) => void;
}

const QUICK_AMOUNT_CHIPS = [15_000, 25_000, 35_000, 50_000, 75_000, 100_000, 150_000, 200_000];
const INCREMENT_CHIPS = [5_000, 10_000, 20_000, 50_000];
const QUICK_TITLES = [
  'Bún bò Huế',
  'Cà phê sữa đá',
  'Đổ xăng RON 95',
  'Mua đồ siêu thị',
  'Trà sữa',
  'Gửi xe',
];

export function AddExpenseSheet({
  visible,
  targetDate,
  todayStr,
  onClose,
  onSubmit,
}: AddExpenseSheetProps) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState<number>(35_000);
  const [customAmountText, setCustomAmountText] = useState('35000');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [manualCategoryLocked, setManualCategoryLocked] = useState(false);
  const [source, setSource] = useState<ExpenseSource>('manual');
  const [assistBanner, setAssistBanner] = useState<string | null>(null);
  const [ocrCursor, setOcrCursor] = useState(0);
  const [voiceCursor, setVoiceCursor] = useState(0);

  const resetForm = () => {
    setTitle('');
    setAmount(35_000);
    setCustomAmountText('35000');
    setCategory('food');
    setManualCategoryLocked(false);
    setSource('manual');
    setAssistBanner(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const updateAmount = (nextAmount: number) => {
    const safe = Math.max(0, Math.round(nextAmount));
    setAmount(safe);
    setCustomAmountText(safe > 0 ? String(safe) : '');
  };

  const handleTitleChange = (text: string) => {
    setTitle(text);
    if (!manualCategoryLocked && text.trim().length > 1) {
      setCategory(autoCategorizeTitle(text));
    }
  };

  const handleSimulateOcr = () => {
    const receipt = SIMULATED_OCR_RECEIPTS[ocrCursor % SIMULATED_OCR_RECEIPTS.length];
    setOcrCursor((prev) => prev + 1);
    setTitle(receipt.title);
    updateAmount(receipt.amount);
    setCategory(receipt.category);
    setManualCategoryLocked(true);
    setSource('ocr');
    setAssistBanner(`Đã quét OCR từ ${receipt.merchant}`);
  };

  const handleSimulateVoice = () => {
    const sample = SIMULATED_VOICE_SAMPLES[voiceCursor % SIMULATED_VOICE_SAMPLES.length];
    setVoiceCursor((prev) => prev + 1);
    setTitle(sample.title);
    updateAmount(sample.amount);
    setCategory(sample.category);
    setManualCategoryLocked(true);
    setSource('voice');
    setAssistBanner(`Nhận diện giọng nói: ${sample.transcript}`);
  };

  const handleSave = () => {
    if (amount <= 0) {
      return;
    }
    const finalTitle =
      title.trim().length > 0
        ? title.trim()
        : CATEGORY_LIST.find((c) => c.id === category)?.label ?? 'Chi tiêu khác';

    onSubmit({
      title: finalTitle,
      amount,
      category,
      date: targetDate,
      source,
    });
    handleClose();
  };

  const formattedDateBadge =
    targetDate === todayStr
      ? 'Hôm nay'
      : `Ngày ${targetDate.slice(8, 10)}/${targetDate.slice(5, 7)}/${targetDate.slice(0, 4)}`;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <Pressable style={styles.backdrop} onPress={handleClose} />

        <View style={styles.sheet}>
          <View style={styles.handleBar} />

          <View style={styles.headerRow}>
            <View>
              <Text style={styles.sheetTitle}>Thêm khoản chi thông minh</Text>
              <Text style={styles.sheetSub}>Ghi nhận cho: {formattedDateBadge}</Text>
            </View>
            <Pressable onPress={handleClose} style={styles.closeBtn} hitSlop={8}>
              <Ionicons name="close" size={20} color="#475569" />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}
          >
            {/* Zero-typing OCR & Voice Simulation Buttons */}
            <View style={styles.smartActionsRow}>
              <Pressable
                onPress={handleSimulateOcr}
                style={({ pressed }) => [
                  styles.smartBtnOcr,
                  pressed && styles.btnPressed,
                ]}
              >
                <Ionicons name="scan" size={18} color="#059669" />
                <View style={styles.smartBtnTextWrap}>
                  <Text style={styles.smartBtnOcrTitle}>Giả lập Quét OCR</Text>
                  <Text style={styles.smartBtnSub}>Hóa đơn / VietQR</Text>
                </View>
              </Pressable>

              <Pressable
                onPress={handleSimulateVoice}
                style={({ pressed }) => [
                  styles.smartBtnVoice,
                  pressed && styles.btnPressed,
                ]}
              >
                <Ionicons name="mic" size={18} color="#4F46E5" />
                <View style={styles.smartBtnTextWrap}>
                  <Text style={styles.smartBtnVoiceTitle}>Giả lập Giọng nói</Text>
                  <Text style={styles.smartBtnSub}>Tự tách tiền & mục</Text>
                </View>
              </Pressable>
            </View>

            {assistBanner ? (
              <View style={styles.assistBanner}>
                <Ionicons name="sparkles" size={15} color="#059669" />
                <Text style={styles.assistBannerText}>{assistBanner}</Text>
              </View>
            ) : null}

            {/* Selected Amount Preview + Zero-Typing Amount Chips */}
            <View style={styles.amountPreviewBox}>
              <View>
                <Text style={styles.fieldLabel}>Số tiền chi tiêu</Text>
                <Text style={styles.amountBig}>{formatVND(amount)}</Text>
              </View>
              <Pressable
                onPress={() => updateAmount(0)}
                style={styles.resetAmountBtn}
              >
                <Text style={styles.resetAmountText}>Đặt lại 0đ</Text>
              </Pressable>
            </View>

            <View style={styles.chipsWrap}>
              {QUICK_AMOUNT_CHIPS.map((presetAmt) => {
                const active = amount === presetAmt;
                return (
                  <Pressable
                    key={presetAmt}
                    onPress={() => updateAmount(presetAmt)}
                    style={[
                      styles.amountChip,
                      active && styles.amountChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.amountChipText,
                        active && styles.amountChipTextActive,
                      ]}
                    >
                      {formatCompactVND(presetAmt)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.incrementRow}>
              {INCREMENT_CHIPS.map((inc) => (
                <Pressable
                  key={inc}
                  onPress={() => updateAmount(amount + inc)}
                  style={styles.incrementBtn}
                >
                  <Text style={styles.incrementBtnText}>+{formatCompactVND(inc)}</Text>
                </Pressable>
              ))}
            </View>

            {/* Quick Title Suggestions + Optional Keyboard Input */}
            <Text style={styles.sectionLabel}>Tên khoản chi (tự động phân loại)</Text>
            <View style={styles.quickTitlesRow}>
              {QUICK_TITLES.map((suggestion) => (
                <Pressable
                  key={suggestion}
                  onPress={() => {
                    setManualCategoryLocked(false);
                    handleTitleChange(suggestion);
                  }}
                  style={[
                    styles.suggestionPill,
                    title === suggestion && styles.suggestionPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.suggestionText,
                      title === suggestion && styles.suggestionTextActive,
                    ]}
                  >
                    {suggestion}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.inputsRow}>
              <TextInput
                value={title}
                onChangeText={handleTitleChange}
                placeholder="VD: Cơm tấm, Đổ xăng, Mua sách..."
                placeholderTextColor="#94A3B8"
                style={[styles.input, styles.inputFlex]}
              />
              <TextInput
                value={customAmountText}
                onChangeText={(txt) => {
                  const digits = txt.replace(/[^0-9]/g, '');
                  setCustomAmountText(digits);
                  setAmount(digits ? Number(digits) : 0);
                }}
                placeholder="Số tiền"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                style={[styles.input, styles.inputAmount]}
              />
            </View>

            {/* Category Selector */}
            <Text style={styles.sectionLabel}>Danh mục</Text>
            <View style={styles.categoriesGrid}>
              {CATEGORY_LIST.map((cat) => {
                const selected = category === cat.id;
                return (
                  <Pressable
                    key={cat.id}
                    onPress={() => {
                      setCategory(cat.id);
                      setManualCategoryLocked(true);
                    }}
                    style={[
                      styles.categoryPill,
                      selected && {
                        backgroundColor: cat.bgColor,
                        borderColor: cat.color,
                      },
                    ]}
                  >
                    <Ionicons
                      name={cat.icon}
                      size={15}
                      color={selected ? cat.color : '#64748B'}
                    />
                    <Text
                      style={[
                        styles.categoryPillText,
                        selected && { color: cat.color, fontWeight: '700' },
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              disabled={amount <= 0}
              onPress={handleSave}
              style={({ pressed }) => [
                styles.submitBtn,
                amount <= 0 && styles.submitBtnDisabled,
                pressed && amount > 0 && styles.btnPressed,
              ]}
            >
              <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
              <Text style={styles.submitBtnText}>
                Lưu khoản chi ({formatVND(amount)})
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 34 : 22,
    maxHeight: '88%',
  },
  handleBar: {
    width: 42,
    height: 5,
    borderRadius: 999,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  sheetSub: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '600',
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingBottom: 12,
  },
  smartActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  smartBtnOcr: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 12,
  },
  smartBtnVoice: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 12,
  },
  smartBtnTextWrap: {
    flex: 1,
  },
  smartBtnOcrTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#047857',
  },
  smartBtnVoiceTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4338CA',
  },
  smartBtnSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  assistBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F0FDF4',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  assistBannerText: {
    fontSize: 12,
    color: '#166534',
    fontWeight: '600',
    flex: 1,
  },
  amountPreviewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 10,
  },
  fieldLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  amountBig: {
    fontSize: 26,
    fontWeight: '800',
    color: '#059669',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  resetAmountBtn: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  resetAmountText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  amountChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  amountChipActive: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  amountChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    fontVariant: ['tabular-nums'],
  },
  amountChipTextActive: {
    color: '#FFFFFF',
  },
  incrementRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  incrementBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  incrementBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#047857',
    fontVariant: ['tabular-nums'],
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
  },
  quickTitlesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 10,
  },
  suggestionPill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  suggestionPillActive: {
    backgroundColor: '#ECFDF5',
    borderColor: '#059669',
  },
  suggestionText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '500',
  },
  suggestionTextActive: {
    color: '#047857',
    fontWeight: '700',
  },
  inputsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
  },
  inputFlex: {
    flex: 1,
  },
  inputAmount: {
    width: 110,
    fontVariant: ['tabular-nums'],
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 11,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  categoryPillText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '500',
  },
  submitBtn: {
    backgroundColor: '#059669',
    borderRadius: 15,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitBtnDisabled: {
    backgroundColor: '#94A3B8',
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  btnPressed: {
    opacity: 0.88,
  },
});
