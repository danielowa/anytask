import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MyTasksScreen } from '../../screens/Tasks/MyTasksScreen';
import { TaskDetailScreen } from '../../screens/Tasks/TaskDetailScreen';
import { TasksStackParamList } from '../AppNavigator';
import { colors } from '../../utils/theme';

const Stack = createNativeStackNavigator<TasksStackParamList>();

export function TasksStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="MyTasks"
        component={MyTasksScreen}
        options={{ title: 'My Tasks' }}
      />
      <Stack.Screen
        name="MyTaskDetail"
        component={TaskDetailScreen}
        options={{ title: 'Task Details' }}
      />
    </Stack.Navigator>
  );
}
