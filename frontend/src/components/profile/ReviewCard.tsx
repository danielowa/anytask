import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Review } from '../../types';
import { Card } from '../common/Card';
import { Avatar } from '../common/Avatar';
import { StarRating } from './StarRating';
import { colors, spacing, typography } from '../../utils/theme';
import { formatRelativeTime } from '../../utils/formatting';

interface ReviewCardProps {
  review: Review;
}

export function ReviewCard({ review }: ReviewCardProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Avatar
          uri={review.reviewer?.avatar_url}
          name={review.reviewer?.full_name || 'User'}
          size={36}
        />
        <View style={styles.headerInfo}>
          <Text style={styles.name}>{review.reviewer?.full_name || 'User'}</Text>
          <Text style={styles.time}>{formatRelativeTime(review.created_at)}</Text>
        </View>
        <StarRating rating={review.rating} size={16} />
      </View>
      {review.comment && <Text style={styles.comment}>{review.comment}</Text>}
      {review.task && (
        <Text style={styles.taskTitle}>Task: {review.task.title}</Text>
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
    alignItems: 'center',
  },
  headerInfo: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  name: {
    ...typography.captionBold,
    color: colors.text,
  },
  time: {
    ...typography.small,
    color: colors.textTertiary,
  },
  comment: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  taskTitle: {
    ...typography.small,
    color: colors.textTertiary,
    marginTop: spacing.sm,
    fontStyle: 'italic',
  },
});
