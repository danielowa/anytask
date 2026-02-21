import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Conversation } from '../../types';
import { Avatar } from '../common/Avatar';
import { colors, spacing, typography } from '../../utils/theme';
import { formatMessageTime, truncateText } from '../../utils/formatting';

interface ConversationItemProps {
  conversation: Conversation;
  onPress: () => void;
}

export function ConversationItem({ conversation, onPress }: ConversationItemProps) {
  const hasUnread = conversation.unread_count > 0;

  return (
    <TouchableOpacity onPress={onPress} style={styles.container} activeOpacity={0.7}>
      <Avatar
        uri={conversation.other_user.avatar_url}
        name={conversation.other_user.full_name}
        size={48}
      />
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={[styles.name, hasUnread && styles.nameBold]}>
            {conversation.other_user.full_name}
          </Text>
          <Text style={styles.time}>
            {formatMessageTime(conversation.last_message.created_at)}
          </Text>
        </View>
        <Text style={styles.taskTitle} numberOfLines={1}>
          {conversation.task_title}
        </Text>
        <View style={styles.bottomRow}>
          <Text
            style={[styles.lastMessage, hasUnread && styles.lastMessageBold]}
            numberOfLines={1}
          >
            {truncateText(conversation.last_message.content, 50)}
          </Text>
          {hasUnread && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{conversation.unread_count}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  content: {
    flex: 1,
    marginLeft: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    ...typography.captionBold,
    color: colors.text,
  },
  nameBold: {
    fontWeight: '700',
  },
  time: {
    ...typography.small,
    color: colors.textTertiary,
  },
  taskTitle: {
    ...typography.small,
    color: colors.textTertiary,
    marginTop: 2,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  lastMessage: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
  },
  lastMessageBold: {
    fontWeight: '600',
    color: colors.text,
  },
  badge: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    marginLeft: spacing.sm,
  },
  badgeText: {
    ...typography.small,
    color: colors.textInverse,
    fontWeight: '700',
    fontSize: 11,
  },
});
