import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Avatar } from '../../components/common/Avatar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingScreen } from '../../components/common/LoadingScreen';
import { BidCard } from '../../components/tasks/BidCard';
import { useTaskStore } from '../../store/taskStore';
import { useAuthStore } from '../../store/authStore';
import { useTaskRoom } from '../../hooks/useSocket';
import { bidService } from '../../services/bids';
import { Bid } from '../../types';
import { colors, spacing, typography } from '../../utils/theme';
import {
  formatBudgetRange,
  formatDate,
  getCategoryLabel,
} from '../../utils/formatting';
import { HomeStackParamList } from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<HomeStackParamList, 'TaskDetail'>;

export function TaskDetailScreen({ route, navigation }: Props) {
  const { taskId } = route.params;
  const { currentTask: task, isLoading, fetchTask } = useTaskStore();
  const { user } = useAuthStore();
  const [bids, setBids] = useState<Bid[]>([]);
  const [bidsLoading, setBidsLoading] = useState(false);

  useTaskRoom(taskId);

  useEffect(() => {
    fetchTask(taskId);
    loadBids();
  }, [taskId]);

  const loadBids = async () => {
    setBidsLoading(true);
    try {
      const data = await bidService.getTaskBids(taskId);
      setBids(data);
    } catch {
      // Only poster can see bids
    } finally {
      setBidsLoading(false);
    }
  };

  const handleAcceptBid = useCallback(async (bidId: string) => {
    try {
      await bidService.updateBid(bidId, 'accepted');
      await fetchTask(taskId);
      loadBids();
      Alert.alert('Bid Accepted', 'The executor has been assigned to your task.');
    } catch {
      Alert.alert('Error', 'Failed to accept bid. Please try again.');
    }
  }, [taskId]);

  const handleRejectBid = useCallback(async (bidId: string) => {
    try {
      await bidService.updateBid(bidId, 'rejected');
      loadBids();
    } catch {
      Alert.alert('Error', 'Failed to reject bid. Please try again.');
    }
  }, []);

  if (isLoading || !task) {
    return <LoadingScreen />;
  }

  const isPoster = user?.id === task.poster_id;
  const isExecutor = user?.id === task.executor_id;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <StatusBadge status={task.status} />
          <Text style={styles.category}>{getCategoryLabel(task.category)}</Text>
        </View>
        <Text style={styles.title}>{task.title}</Text>
      </View>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.description}>{task.description}</Text>
      </Card>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>Details</Text>
        <View style={styles.detailRow}>
          <Ionicons name="cash-outline" size={18} color={colors.textSecondary} />
          <Text style={styles.detailLabel}>Budget</Text>
          <Text style={styles.detailValue}>
            {task.final_price
              ? `$${task.final_price.toFixed(2)} (agreed)`
              : formatBudgetRange(task.budget_min, task.budget_max)}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons
            name={task.type === 'online' ? 'globe-outline' : 'location-outline'}
            size={18}
            color={colors.textSecondary}
          />
          <Text style={styles.detailLabel}>Type</Text>
          <Text style={styles.detailValue}>
            {task.type === 'online' ? 'Online' : 'In Person'}
          </Text>
        </View>
        {task.location_address && (
          <View style={styles.detailRow}>
            <Ionicons name="navigate-outline" size={18} color={colors.textSecondary} />
            <Text style={styles.detailLabel}>Location</Text>
            <Text style={styles.detailValue}>{task.location_address}</Text>
          </View>
        )}
        {task.deadline && (
          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={18} color={colors.textSecondary} />
            <Text style={styles.detailLabel}>Deadline</Text>
            <Text style={styles.detailValue}>{formatDate(task.deadline)}</Text>
          </View>
        )}
      </Card>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>Posted by</Text>
        <View style={styles.posterRow}>
          <Avatar
            uri={task.poster?.avatar_url}
            name={task.poster?.full_name || 'User'}
            size={44}
          />
          <View style={styles.posterInfo}>
            <Text style={styles.posterName}>{task.poster?.full_name}</Text>
            {task.poster?.rating_avg ? (
              <Text style={styles.posterRating}>
                {'★'} {task.poster.rating_avg.toFixed(1)} ({task.poster.rating_count})
              </Text>
            ) : null}
          </View>
        </View>
      </Card>

      {isPoster && bids.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bids ({bids.length})</Text>
          {bids.map((bid) => (
            <BidCard
              key={bid.id}
              bid={bid}
              isPoster={isPoster}
              onAccept={() => handleAcceptBid(bid.id)}
              onReject={() => handleRejectBid(bid.id)}
            />
          ))}
        </View>
      )}

      <View style={styles.actions}>
        {task.status === 'open' && !isPoster && (
          <Button
            title="Place a Bid"
            onPress={() => navigation.navigate('PlaceBid', { taskId: task.id })}
          />
        )}
        {(isPoster || isExecutor) && (
          <Button
            title="Message"
            variant="outline"
            onPress={() =>
              navigation.navigate('Chat' as any, { taskId: task.id })
            }
          />
        )}
      </View>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  category: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  title: {
    ...typography.h2,
    color: colors.text,
  },
  section: {
    margin: spacing.lg,
    marginBottom: 0,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  detailLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
    marginLeft: spacing.sm,
  },
  detailValue: {
    ...typography.captionBold,
    color: colors.text,
  },
  posterRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  posterInfo: {
    marginLeft: spacing.md,
  },
  posterName: {
    ...typography.bodyBold,
    color: colors.text,
  },
  posterRating: {
    ...typography.caption,
    color: colors.warning,
    marginTop: 2,
  },
  actions: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  bottomSpacer: {
    height: spacing['3xl'],
  },
});
