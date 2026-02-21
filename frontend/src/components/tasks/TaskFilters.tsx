import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TaskCategory, TaskType } from '../../types';
import { colors, spacing, borderRadius, typography } from '../../utils/theme';
import { getCategoryLabel } from '../../utils/formatting';

const CATEGORIES: TaskCategory[] = [
  'coding', 'design', 'writing', 'delivery', 'cleaning',
  'moving', 'errands', 'tutoring', 'repair', 'other',
];

const CATEGORY_ICONS: Record<TaskCategory, keyof typeof Ionicons.glyphMap> = {
  coding: 'code-slash-outline',
  design: 'color-palette-outline',
  writing: 'document-text-outline',
  delivery: 'car-outline',
  cleaning: 'sparkles-outline',
  moving: 'cube-outline',
  errands: 'footsteps-outline',
  tutoring: 'school-outline',
  repair: 'construct-outline',
  other: 'ellipsis-horizontal-outline',
};

interface TaskFiltersProps {
  selectedCategory?: TaskCategory;
  selectedType?: TaskType;
  onCategoryChange: (category?: TaskCategory) => void;
  onTypeChange: (type?: TaskType) => void;
}

export function TaskFilterBar({
  selectedCategory,
  selectedType,
  onCategoryChange,
  onTypeChange,
}: TaskFiltersProps) {
  return (
    <View style={styles.container}>
      <View style={styles.typeRow}>
        <TouchableOpacity
          style={[styles.typeButton, !selectedType && styles.typeButtonActive]}
          onPress={() => onTypeChange(undefined)}
        >
          <Text style={[styles.typeText, !selectedType && styles.typeTextActive]}>All</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.typeButton, selectedType === 'online' && styles.typeButtonActive]}
          onPress={() => onTypeChange(selectedType === 'online' ? undefined : 'online')}
        >
          <Ionicons
            name="globe-outline"
            size={14}
            color={selectedType === 'online' ? colors.textInverse : colors.textSecondary}
          />
          <Text style={[styles.typeText, selectedType === 'online' && styles.typeTextActive]}>
            Online
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.typeButton, selectedType === 'in_person' && styles.typeButtonActive]}
          onPress={() => onTypeChange(selectedType === 'in_person' ? undefined : 'in_person')}
        >
          <Ionicons
            name="location-outline"
            size={14}
            color={selectedType === 'in_person' ? colors.textInverse : colors.textSecondary}
          />
          <Text style={[styles.typeText, selectedType === 'in_person' && styles.typeTextActive]}>
            In Person
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryRow}>
        {CATEGORIES.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryChip,
              selectedCategory === category && styles.categoryChipActive,
            ]}
            onPress={() =>
              onCategoryChange(selectedCategory === category ? undefined : category)
            }
          >
            <Ionicons
              name={CATEGORY_ICONS[category]}
              size={14}
              color={selectedCategory === category ? colors.primary : colors.textSecondary}
            />
            <Text
              style={[
                styles.categoryText,
                selectedCategory === category && styles.categoryTextActive,
              ]}
            >
              {getCategoryLabel(category)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.sm,
  },
  typeRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  typeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceSecondary,
  },
  typeButtonActive: {
    backgroundColor: colors.primary,
  },
  typeText: {
    ...typography.small,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  typeTextActive: {
    color: colors.textInverse,
  },
  categoryRow: {
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
  },
  categoryChipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  categoryText: {
    ...typography.small,
    color: colors.textSecondary,
  },
  categoryTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
});
