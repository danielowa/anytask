import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HomeScreen } from '../../screens/Home/HomeScreen';
import { TaskDetailScreen } from '../../screens/Tasks/TaskDetailScreen';
import { CreateTaskScreen } from '../../screens/Tasks/CreateTaskScreen';
import { PlaceBidScreen } from '../../screens/Tasks/PlaceBidScreen';
import { HomeStackParamList } from '../AppNavigator';
import { colors } from '../../utils/theme';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="HomeFeed"
        component={HomeScreen}
        options={({ navigation }) => ({
          title: 'Explore Tasks',
          headerRight: () => (
            <TouchableOpacity onPress={() => navigation.navigate('CreateTask')}>
              <Ionicons name="add-circle-outline" size={26} color={colors.primary} />
            </TouchableOpacity>
          ),
        })}
      />
      <Stack.Screen
        name="TaskDetail"
        component={TaskDetailScreen}
        options={{ title: 'Task Details' }}
      />
      <Stack.Screen
        name="CreateTask"
        component={CreateTaskScreen}
        options={{ title: 'Post a Task' }}
      />
      <Stack.Screen
        name="PlaceBid"
        component={PlaceBidScreen}
        options={{ title: 'Place a Bid' }}
      />
    </Stack.Navigator>
  );
}
