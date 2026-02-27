import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import api from '../services/api';
import Card from '../components/Card';
import Loading from '../components/Loading';
import { colors, spacing, typography } from '../theme/colors';
import { formatCurrency } from '../utils/format';

const { width } = Dimensions.get('window');

interface CategoryTotal {
  name: string;
  icon: string;
  total: number;
  color?: string;
}

const PIE_COLORS = ['#A3B18A','#D4A373','#6B4F3B','#C98B6B','#7A9468','#E8C49A','#4A3527','#B5C99A'];

const ReportScreen = () => {
  const [incomeData, setIncomeData] = useState<CategoryTotal[]>([]);
  const [expenseData, setExpenseData] = useState<CategoryTotal[]>([]);
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, balance: 0 });
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [txRes, summaryRes] = await Promise.all([
        api.get('/transactions'),
        api.get('/transactions/summary'),
      ]);
      if (summaryRes.data.success) setSummary(summaryRes.data.data);
      if (txRes.data.success) {
        const txs = txRes.data.data;
        // Aggregate by category
        const incomeMap: Record<string, CategoryTotal> = {};
        const expenseMap: Record<string, CategoryTotal> = {};
        txs.forEach((tx: any) => {
          const catName = tx.category?.name || 'Lainnya';
          const catIcon = tx.category?.icon || '';
          if (tx.type === 'INCOME') {
            if (!incomeMap[catName]) incomeMap[catName] = { name: catName, icon: catIcon, total: 0 };
            incomeMap[catName].total += tx.amount;
          } else {
            if (!expenseMap[catName]) expenseMap[catName] = { name: catName, icon: catIcon, total: 0 };
            expenseMap[catName].total += tx.amount;
          }
        });
        setIncomeData(Object.values(incomeMap).sort((a, b) => b.total - a.total));
        setExpenseData(Object.values(expenseMap).sort((a, b) => b.total - a.total));
      }
    } catch {}
    setLoading(false);
  };

  useFocusEffect(useCallback(() => { fetchData(); }, []));

  if (loading) return <Loading fullScreen text="Memuat laporan..." />;

  const renderPieSection = (data: CategoryTotal[], total: number, label: string, colorStart: number) => {
    if (data.length === 0) return <Text style={styles.noData}>Belum ada data {label.toLowerCase()}</Text>;
    return (
      <View style={styles.pieWrapper}>
        {/* Simple bar-style visualization */}
        {data.map((item, i) => {
          const pct = total > 0 ? (item.total / total) * 100 : 0;
          const col = PIE_COLORS[(i + colorStart) % PIE_COLORS.length];
          return (
            <View key={i} style={styles.barRow}>
              <View style={styles.barLabelRow}>
                <Text style={styles.barEmoji}>{item.icon || '📌'}</Text>
                <Text style={styles.barName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.barPct}>{pct.toFixed(1)}%</Text>
              </View>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: col }]} />
              </View>
              <Text style={[styles.barAmount, { color: col }]}>{formatCurrency(item.total)}</Text>
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>📊 Laporan Keuangan</Text>

        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <Card style={[styles.summaryCard, { backgroundColor: colors.sage }]} elevation="none">
            <Text style={styles.summaryLabel}>Pemasukan</Text>
            <Text style={styles.summaryAmt} numberOfLines={1}>{formatCurrency(summary.totalIncome)}</Text>
          </Card>
          <Card style={[styles.summaryCard, { backgroundColor: '#C98B6B' }]} elevation="none">
            <Text style={styles.summaryLabel}>Pengeluaran</Text>
            <Text style={styles.summaryAmt} numberOfLines={1}>{formatCurrency(summary.totalExpense)}</Text>
          </Card>
        </View>
        <Card style={[styles.balanceCard, { backgroundColor: colors.primary }]}>
          <Text style={styles.balanceLabel}>Saldo Bersih</Text>
          <Text style={styles.balanceAmt}>{formatCurrency(summary.balance)}</Text>
        </Card>

        {/* Income breakdown */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>💰 Pemasukan per Kategori</Text>
          {renderPieSection(incomeData, summary.totalIncome, 'Pemasukan', 0)}
        </Card>

        {/* Expense breakdown */}
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>💸 Pengeluaran per Kategori</Text>
          {renderPieSection(expenseData, summary.totalExpense, 'Pengeluaran', 2)}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.md, paddingBottom: spacing.xl },
  title: { ...typography.h2, marginBottom: spacing.md },
  summaryRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  summaryCard: { flex: 1, padding: spacing.md },
  summaryLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginBottom: 4 },
  summaryAmt: { color: colors.white, fontWeight: '700', fontSize: 15 },
  balanceCard: { padding: spacing.md, marginBottom: spacing.md },
  balanceLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },
  balanceAmt: { color: colors.white, fontWeight: '700', fontSize: 24 },
  sectionCard: { marginBottom: spacing.md },
  sectionTitle: { ...typography.h3, marginBottom: spacing.md },
  noData: { ...typography.bodySmall, color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.md },
  pieWrapper: { gap: spacing.sm },
  barRow: {},
  barLabelRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  barEmoji: { fontSize: 14, marginRight: 4 },
  barName: { flex: 1, ...typography.label, fontSize: 13 },
  barPct: { ...typography.caption, color: colors.textMuted },
  barTrack: { height: 8, backgroundColor: colors.surface, borderRadius: 4, overflow: 'hidden', marginBottom: 2 },
  barFill: { height: '100%', borderRadius: 4 },
  barAmount: { ...typography.caption, fontWeight: '700', textAlign: 'right' },
});

export default ReportScreen;
