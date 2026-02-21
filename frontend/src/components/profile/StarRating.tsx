import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '../../utils/theme';

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
}

export function StarRating({
  rating,
  maxRating = 5,
  size = 20,
  interactive = false,
  onChange,
}: StarRatingProps) {
  const stars = Array.from({ length: maxRating }, (_, i) => i + 1);

  return (
    <View style={styles.container}>
      {stars.map((star) => {
        const filled = star <= rating;
        const halfFilled = star - 0.5 <= rating && star > rating;

        const iconName = filled
          ? 'star'
          : halfFilled
          ? 'star-half'
          : 'star-outline';

        if (interactive) {
          return (
            <TouchableOpacity
              key={star}
              onPress={() => onChange?.(star)}
              activeOpacity={0.7}
            >
              <Ionicons name={iconName} size={size} color={colors.warning} />
            </TouchableOpacity>
          );
        }

        return (
          <Ionicons key={star} name={iconName} size={size} color={colors.warning} />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
});
