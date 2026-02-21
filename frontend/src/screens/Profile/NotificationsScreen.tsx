import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { Button } from '../../components/common/Button';
import { useNotificationStore } from '../../store/notificationStore';
import { Notification, NotificationType } from '../../types';
import { colors, spacing, typography } from '../../utils/theme';
import { formatRelativeTime } from '../../utils/formatting';

const NOTIFICATION_ICONS: Record<NotificationType, keyof typeof Ionicons.glyphMap> = {
  bid_received: 'hand-left-outline',
  bid_accepted: 'checkmark-circle-outline',
  message: 'chatbubble-outline',
  task_completed: 'trophy-outline',
  payment: 'wallet-outline',
  review: 'star-outline',
};

export function NotificationsScreen() {
  const { notifications, fetchNotifications, markAsRead, markAllAsRead } =
    useNotificationStore();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const renderNotification = ({ item }: { item: Notification }) => (
    <TouchableOpacity
      onPress={() => markAsRead(item.id)}
      activeOpacity={0.7}
    >
      <View style={[styles.item, !item.is_read && styles.itemUnread]}>
        <View style={styles.iconContainer}>
          <Ionicons
            name={NOTIFICATION_ICONS[item.type] || 'notifications-outline'}
            size={22}
            color={item.is_read ? colors.textTertiary : colors.primary}
          />
        </View>
        <View style={styles.itemContent}>
          <Text style={[styles.itemTitle, !item.is_read && styles.itemTitleUnread]}>
            {item.title}
          </Text>
          <Text style={styles.itemBody} numberOfLines={2}>
            {item.body}
          </Text>
          <Text style={styles.itemTime}>{formatRelativeTime(item.created_at)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {notifications.some((n) => !n.is_read) && (
        <View style={styles.markAllRow}>
          <Button
            title="Mark all as read"
            onPress={markAllAsRead}
            variant="ghost"
            size="sm"
          />
        </View>
      )}
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={renderNotification}
        ListEmptyComponent={
          <EmptyState
            icon="notifications-outline"
            title="No notifications"
            message="You're all caught up! Notifications about your tasks will appear here."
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
  markAllRow: {
    alignItems: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  item: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemUnread: {
    backgroundColor: colors.primary + '08',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemContent: {
    flex: 1,
    marginLeft: spacing.md,
  },
  itemTitle: {
    ...typography.captionBold,
    color: colors.text,
  },
  itemTitleUnread: {
    fontWeight: '700',
  },
  itemBody: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  itemTime: {
    ...typography.small,
    color: colors.textTertiary,
    marginTop: spacing.xs,
  },
});
