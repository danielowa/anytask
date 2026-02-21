import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { useTaskStore } from '../../store/taskStore';
import { TaskCategory, TaskType } from '../../types';
import { colors, spacing, borderRadius, typography } from '../../utils/theme';
import { getCategoryLabel } from '../../utils/formatting';
import { HomeStackParamList } from '../../navigation/AppNavigator';

const CATEGORIES: TaskCategory[] = [
  'coding', 'design', 'writing', 'delivery', 'cleaning',
  'moving', 'errands', 'tutoring', 'repair', 'other',
];

const createTaskSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  budget_min: z.string().refine((v) => !isNaN(Number(v)) && Number(v) > 0, 'Min budget must be positive'),
  budget_max: z.string().refine((v) => !isNaN(Number(v)) && Number(v) > 0, 'Max budget must be positive'),
  location_address: z.string().optional(),
});

type CreateTaskForm = z.infer<typeof createTaskSchema>;
type Props = NativeStackScreenProps<HomeStackParamList, 'CreateTask'>;

export function CreateTaskScreen({ navigation }: Props) {
  const { createTask, isLoading } = useTaskStore();
  const [selectedCategory, setSelectedCategory] = useState<TaskCategory>('other');
  const [selectedType, setSelectedType] = useState<TaskType>('online');

  const { control, handleSubmit, formState: { errors } } = useForm<CreateTaskForm>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      title: '',
      description: '',
      budget_min: '',
      budget_max: '',
      location_address: '',
    },
  });

  const onSubmit = async (data: CreateTaskForm) => {
    try {
      const task = await createTask({
        title: data.title,
        description: data.description,
        category: selectedCategory,
        type: selectedType,
        budget_min: Number(data.budget_min),
        budget_max: Number(data.budget_max),
        location_address: data.location_address || undefined,
      });
      Alert.alert('Task Created', 'Your task has been posted successfully.', [
        { text: 'View Task', onPress: () => navigation.replace('TaskDetail', { taskId: task.id }) },
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch {
      Alert.alert('Error', 'Failed to create task. Please try again.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Controller
          control={control}
          name="title"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Task Title"
              placeholder="What do you need done?"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.title?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="description"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Description"
              placeholder="Describe the task in detail..."
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              multiline
              numberOfLines={4}
              style={styles.textArea}
              error={errors.description?.message}
            />
          )}
        />

        <Text style={styles.label}>Category</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryRow}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryChip,
                selectedCategory === cat && styles.categoryChipActive,
              ]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === cat && styles.categoryTextActive,
                ]}
              >
                {getCategoryLabel(cat)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.label}>Task Type</Text>
        <View style={styles.typeRow}>
          <TouchableOpacity
            style={[styles.typeButton, selectedType === 'online' && styles.typeButtonActive]}
            onPress={() => setSelectedType('online')}
          >
            <Text style={[styles.typeText, selectedType === 'online' && styles.typeTextActive]}>
              Online
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.typeButton, selectedType === 'in_person' && styles.typeButtonActive]}
            onPress={() => setSelectedType('in_person')}
          >
            <Text style={[styles.typeText, selectedType === 'in_person' && styles.typeTextActive]}>
              In Person
            </Text>
          </TouchableOpacity>
        </View>

        {selectedType === 'in_person' && (
          <Controller
            control={control}
            name="location_address"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Location"
                placeholder="Enter the task location"
                leftIcon="location-outline"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
              />
            )}
          />
        )}

        <View style={styles.budgetRow}>
          <View style={styles.budgetInput}>
            <Controller
              control={control}
              name="budget_min"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Min Budget ($)"
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.budget_min?.message}
                />
              )}
            />
          </View>
          <View style={styles.budgetInput}>
            <Controller
              control={control}
              name="budget_max"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Max Budget ($)"
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.budget_max?.message}
                />
              )}
            />
          </View>
        </View>

        <Button
          title="Post Task"
          onPress={handleSubmit(onSubmit)}
          loading={isLoading}
          style={styles.submitButton}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing['5xl'],
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  label: {
    ...typography.captionBold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  categoryRow: {
    marginBottom: spacing.lg,
  },
  categoryChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  categoryTextActive: {
    color: colors.textInverse,
    fontWeight: '600',
  },
  typeRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  typeButton: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  typeButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  typeText: {
    ...typography.captionBold,
    color: colors.textSecondary,
  },
  typeTextActive: {
    color: colors.textInverse,
  },
  budgetRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  budgetInput: {
    flex: 1,
  },
  submitButton: {
    marginTop: spacing.lg,
  },
});
