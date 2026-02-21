import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { TaskCard } from '../../components/tasks/TaskCard';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingScreen } from '../../components/common/LoadingScreen';
import { useTaskStore } from '../../store/taskStore';
import { colors, spacing, typography, borderRadius } from '../../utils/theme';
import { TasksStackParamList } from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<TasksStackParamList, 'MyTasks'>;

type Tab = 'posted' | 'assigned';

export function MyTasksScreen({ navigation }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('posted');
  const [refreshing, setRefreshing] = useState(false);
  const {
    myPostedTasks,
    myAssignedTasks,
    isLoading,
    fetchMyPostedTasks,
    fetchMyAssignedTasks,
  } = useTaskStore();

  useEffect(() => {
    fetchMyPostedTasks();
    fetchMyAssignedTasks();
  }, []);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchMyPostedTasks(), fetchMyAssignedTasks()]);
    setRefreshing(false);
  }, []);

  const tasks = activeTab === 'posted' ? myPostedTasks : myAssignedTasks;

  if (isLoading && myPostedTasks.length === 0 && myAssignedTasks.length === 0) {
    return <LoadingScreen />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'posted' && styles.tabActive]}
          onPress={() => setActiveTab('posted')}
        >
          <Text style={[styles.tabText, activeTab === 'posted' && styles.tabTextActive]}>
            Posted ({myPostedTasks.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'assigned' && styles.tabActive]}
          onPress={() => setActiveTab('assigned')}
        >
          <Text style={[styles.tabText, activeTab === 'assigned' && styles.tabTextActive]}>
            Assigned ({myAssignedTasks.length})
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onPress={() => navigation.navigate('MyTaskDetail', { taskId: item.id })}
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon={activeTab === 'posted' ? 'add-circle-outline' : 'briefcase-outline'}
            title={activeTab === 'posted' ? 'No posted tasks' : 'No assigned tasks'}
            message={
              activeTab === 'posted'
                ? 'Post your first task and get help from the community.'
                : 'Browse tasks and place bids to get started.'
            }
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
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: borderRadius.md,
  },
  tabActive: {
    backgroundColor: colors.primary + '15',
  },
  tabText: {
    ...typography.captionBold,
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.primary,
  },
  list: {
    paddingTop: spacing.md,
    paddingBottom: spacing['3xl'],
  },
});
