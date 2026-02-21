import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { User } from '../../types';
import { Avatar } from '../common/Avatar';
import { StarRating } from './StarRating';
import { colors, spacing, typography } from '../../utils/theme';
import { formatDate } from '../../utils/formatting';

interface ProfileHeaderProps {
  user: User;
}

export function ProfileHeader({ user }: ProfileHeaderProps) {
  return (
    <View style={styles.container}>
      <Avatar uri={user.avatar_url} name={user.full_name} size={80} />
      <Text style={styles.name}>{user.full_name}</Text>
      {user.bio && <Text style={styles.bio}>{user.bio}</Text>}

      <View style={styles.ratingRow}>
        <StarRating rating={user.rating_avg} size={18} />
        <Text style={styles.ratingText}>
          {user.rating_avg.toFixed(1)} ({user.rating_count} review
          {user.rating_count !== 1 ? 's' : ''})
        </Text>
      </View>

      <View style={styles.infoRow}>
        {user.is_verified && (
          <View style={styles.infoItem}>
            <Ionicons name="checkmark-circle" size={16} color={colors.success} />
            <Text style={styles.infoText}>Verified</Text>
          </View>
        )}
        <View style={styles.infoItem}>
          <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.infoText}>Joined {formatDate(user.created_at)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: spacing['2xl'],
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
  },
  name: {
    ...typography.h2,
    color: colors.text,
    marginTop: spacing.md,
  },
  bio: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  ratingText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  infoRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginTop: spacing.md,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  infoText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
