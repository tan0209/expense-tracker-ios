import { FlatList, StyleSheet, Text, View } from 'react-native';
import { calculateTotalExpenses, Expense, formatCurrency } from '@/utils/expenses';

const INITIAL_EXPENSES: Expense[] = [
  { id: '1', title: 'Morning Coffee', category: 'Food & Drink', amount: 4.5, date: '2026-12-12' },
  { id: '2', title: 'Transit Pass', category: 'Transport', amount: 15.0, date: '2026-12-12' },
  { id: '3', title: 'Weekly Groceries', category: 'Groceries', amount: 64.25, date: '2026-12-11' },
];

export default function HomeScreen() {
  const total = calculateTotalExpenses(INITIAL_EXPENSES);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.subtitle}>Total Spent</Text>
        <Text style={styles.total}>{formatCurrency(total)}</Text>
      </View>

      <Text style={styles.sectionTitle}>Recent Expenses</Text>
      <FlatList
        data={INITIAL_EXPENSES}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View>
              <Text style={styles.rowTitle}>{item.title}</Text>
              <Text style={styles.rowMeta}>
                {item.category} • {item.date}
              </Text>
            </View>
            <Text style={styles.rowAmount}>{formatCurrency(item.amount)}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    paddingTop: 12,
    paddingHorizontal: 20,
  },
  header: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  total: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '700',
  },
  sectionTitle: {
    color: '#0F172A',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  list: {
    gap: 10,
    paddingBottom: 32,
  },
  row: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  rowTitle: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '600',
  },
  rowMeta: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 2,
  },
  rowAmount: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '600',
  },
});
