import React, { useCallback, useState } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { TaskCard } from '../../components/tasks/TaskCard';
import { TaskFilterBar } from '../../components/tasks/TaskFilters';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingScreen } from '../../components/common/LoadingScreen';
import { useTasks } from '../../hooks/useTasks';
import { TaskCategory, TaskType, Task } from '../../types';
import { colors, spacing, borderRadius, typography } from '../../utils/theme';
import { HomeStackParamList } from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<HomeStackParamList, 'HomeFeed'>;

export function HomeScreen({ navigation }: Props) {
  const { tasks, isLoading, fetchTasks, fetchMoreTasks } = useTasks();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TaskCategory | undefined>();
  const [selectedType, setSelectedType] = useState<TaskType | undefined>();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchTasks({ search, category: selectedCategory, type: selectedType });
    setRefreshing(false);
  }, [search, selectedCategory, selectedType]);

  const handleCategoryChange = useCallback((category?: TaskCategory) => {
    setSelectedCategory(category);
    fetchTasks({ search, category, type: selectedType });
  }, [search, selectedType]);

  const handleTypeChange = useCallback((type?: TaskType) => {
    setSelectedType(type);
    fetchTasks({ search, category: selectedCategory, type });
  }, [search, selectedCategory]);

  const handleSearch = useCallback(() => {
    fetchTasks({ search, category: selectedCategory, type: selectedType });
  }, [search, selectedCategory, selectedType]);

  const handleTaskPress = useCallback((task: Task) => {
    navigation.navigate('TaskDetail', { taskId: task.id });
  }, [navigation]);

  if (isLoading && tasks.length === 0) {
    return <LoadingScreen />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={20} color={colors.textTertiary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search tasks..."
          placeholderTextColor={colors.textTertiary}
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
      </View>

      <TaskFilterBar
        selectedCategory={selectedCategory}
        selectedType={selectedType}
        onCategoryChange={handleCategoryChange}
        onTypeChange={handleTypeChange}
      />

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskCard task={item} onPress={() => handleTaskPress(item)} />
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        onEndReached={fetchMoreTasks}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title="No tasks found"
            message="Try adjusting your filters or check back later for new tasks."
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  list: {
    paddingTop: spacing.md,
    paddingBottom: spacing['3xl'],
  },
});
