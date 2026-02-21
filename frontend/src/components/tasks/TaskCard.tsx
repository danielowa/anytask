import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Task } from '../../types';
import { Card } from '../common/Card';
import { StatusBadge } from '../common/StatusBadge';
import { Avatar } from '../common/Avatar';
import { colors, spacing, typography } from '../../utils/theme';
import {
  formatBudgetRange,
  formatRelativeTime,
  getCategoryLabel,
  truncateText,
} from '../../utils/formatting';

interface TaskCardProps {
  task: Task;
  onPress: () => void;
}

export function TaskCard({ task, onPress }: TaskCardProps) {
  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Avatar
            uri={task.poster?.avatar_url}
            name={task.poster?.full_name || 'User'}
            size={36}
          />
          <View style={styles.posterInfo}>
            <Text style={styles.posterName}>{task.poster?.full_name || 'User'}</Text>
            <Text style={styles.time}>{formatRelativeTime(task.created_at)}</Text>
          </View>
        </View>
        <StatusBadge status={task.status} />
      </View>

      <Text style={styles.title}>{task.title}</Text>
      <Text style={styles.description}>
        {truncateText(task.description, 120)}
      </Text>

      <View style={styles.meta}>
        <View style={styles.metaItem}>
          <Ionicons name="pricetag-outline" size={14} color={colors.textSecondary} />
          <Text style={styles.metaText}>{getCategoryLabel(task.category)}</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons
            name={task.type === 'online' ? 'globe-outline' : 'location-outline'}
            size={14}
            color={colors.textSecondary}
          />
          <Text style={styles.metaText}>
            {task.type === 'online' ? 'Online' : task.location_address || 'In Person'}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.budget}>
          {formatBudgetRange(task.budget_min, task.budget_max)}
        </Text>
        {task.bids_count !== undefined && (
          <View style={styles.bidsCount}>
            <Ionicons name="people-outline" size={14} color={colors.textSecondary} />
            <Text style={styles.bidsText}>
              {task.bids_count} bid{task.bids_count !== 1 ? 's' : ''}
            </Text>
          </View>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  posterInfo: {
    marginLeft: spacing.sm,
  },
  posterName: {
    ...typography.captionBold,
    color: colors.text,
  },
  time: {
    ...typography.small,
    color: colors.textTertiary,
  },
  title: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  description: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  meta: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metaText: {
    ...typography.small,
    color: colors.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  budget: {
    ...typography.bodyBold,
    color: colors.primary,
  },
  bidsCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  bidsText: {
    ...typography.small,
    color: colors.textSecondary,
  },
});
