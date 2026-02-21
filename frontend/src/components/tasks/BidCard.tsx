import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Bid } from '../../types';
import { Card } from '../common/Card';
import { Avatar } from '../common/Avatar';
import { StatusBadge } from '../common/StatusBadge';
import { Button } from '../common/Button';
import { colors, spacing, typography } from '../../utils/theme';
import { formatCurrency, formatRelativeTime } from '../../utils/formatting';

interface BidCardProps {
  bid: Bid;
  isPoster: boolean;
  onAccept?: () => void;
  onReject?: () => void;
  onWithdraw?: () => void;
}

export function BidCard({ bid, isPoster, onAccept, onReject, onWithdraw }: BidCardProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.bidderInfo}>
          <Avatar
            uri={bid.bidder?.avatar_url}
            name={bid.bidder?.full_name || 'User'}
            size={40}
          />
          <View style={styles.bidderDetails}>
            <Text style={styles.bidderName}>{bid.bidder?.full_name || 'User'}</Text>
            {bid.bidder?.rating_avg ? (
              <Text style={styles.rating}>
                {'★'} {bid.bidder.rating_avg.toFixed(1)} ({bid.bidder.rating_count})
              </Text>
            ) : null}
          </View>
        </View>
        <View style={styles.amountContainer}>
          <Text style={styles.amount}>{formatCurrency(bid.amount)}</Text>
          <StatusBadge status={bid.status} />
        </View>
      </View>

      <Text style={styles.message}>{bid.message}</Text>
      <Text style={styles.time}>{formatRelativeTime(bid.created_at)}</Text>

      {bid.status === 'pending' && (
        <View style={styles.actions}>
          {isPoster ? (
            <>
              <Button
                title="Accept"
                onPress={onAccept!}
                size="sm"
                style={styles.actionButton}
              />
              <Button
                title="Reject"
                onPress={onReject!}
                variant="outline"
                size="sm"
                style={styles.actionButton}
              />
            </>
          ) : (
            <Button
              title="Withdraw"
              onPress={onWithdraw!}
              variant="ghost"
              size="sm"
            />
          )}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  bidderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  bidderDetails: {
    marginLeft: spacing.sm,
  },
  bidderName: {
    ...typography.captionBold,
    color: colors.text,
  },
  rating: {
    ...typography.small,
    color: colors.warning,
  },
  amountContainer: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  amount: {
    ...typography.h4,
    color: colors.primary,
  },
  message: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  time: {
    ...typography.small,
    color: colors.textTertiary,
    marginBottom: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  actionButton: {
    flex: 1,
  },
});
