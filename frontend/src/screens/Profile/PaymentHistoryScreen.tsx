import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/common/Card';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingScreen } from '../../components/common/LoadingScreen';
import { useAuthStore } from '../../store/authStore';
import { Payment } from '../../types';
import { colors, spacing, typography } from '../../utils/theme';
import { formatCurrency, formatDate } from '../../utils/formatting';
import api from '../../services/api';

export function PaymentHistoryScreen() {
  const { user } = useAuthStore();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async () => {
    try {
      const { data } = await api.get<Payment[]>('/payments');
      setPayments(data);
    } catch {
      // Handle error
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) return <LoadingScreen />;

  const renderPayment = ({ item }: { item: Payment }) => {
    const isIncoming = item.payee_id === user?.id;

    return (
      <Card style={styles.card}>
        <View style={styles.row}>
          <View style={[styles.icon, isIncoming ? styles.iconIncoming : styles.iconOutgoing]}>
            <Ionicons
              name={isIncoming ? 'arrow-down' : 'arrow-up'}
              size={20}
              color={isIncoming ? colors.success : colors.error}
            />
          </View>
          <View style={styles.details}>
            <Text style={styles.taskTitle}>{item.task?.title || 'Task Payment'}</Text>
            <Text style={styles.date}>{formatDate(item.created_at)}</Text>
          </View>
          <View style={styles.amountCol}>
            <Text style={[styles.amount, isIncoming ? styles.amountIn : styles.amountOut]}>
              {isIncoming ? '+' : '-'}{formatCurrency(item.amount)}
            </Text>
            <StatusBadge status={item.status} />
          </View>
        </View>
        {item.platform_fee > 0 && (
          <Text style={styles.fee}>Platform fee: {formatCurrency(item.platform_fee)}</Text>
        )}
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={payments}
        keyExtractor={(item) => item.id}
        renderItem={renderPayment}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="wallet-outline"
            title="No payments yet"
            message="Payment history for your completed tasks will appear here."
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    padding: spacing.lg,
  },
  card: {
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconIncoming: {
    backgroundColor: colors.success + '20',
  },
  iconOutgoing: {
    backgroundColor: colors.error + '20',
  },
  details: {
    flex: 1,
    marginLeft: spacing.md,
  },
  taskTitle: {
    ...typography.captionBold,
    color: colors.text,
  },
  date: {
    ...typography.small,
    color: colors.textTertiary,
    marginTop: 2,
  },
  amountCol: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  amount: {
    ...typography.bodyBold,
  },
  amountIn: {
    color: colors.success,
  },
  amountOut: {
    color: colors.error,
  },
  fee: {
    ...typography.small,
    color: colors.textTertiary,
    marginTop: spacing.sm,
    textAlign: 'right',
  },
});
