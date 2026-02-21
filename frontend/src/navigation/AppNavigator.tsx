import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';
import { LoadingScreen } from '../components/common/LoadingScreen';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';

export type HomeStackParamList = {
  HomeFeed: undefined;
  TaskDetail: { taskId: string };
  CreateTask: undefined;
  PlaceBid: { taskId: string };
};

export type TasksStackParamList = {
  MyTasks: undefined;
  MyTaskDetail: { taskId: string };
};

export type MessagesStackParamList = {
  Conversations: undefined;
  Chat: { taskId: string; otherUserName: string };
};

export type ProfileStackParamList = {
  Profile: undefined;
  EditProfile: undefined;
  Notifications: undefined;
  PaymentHistory: undefined;
};

export function AppNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  useSocket();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <MainTabNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
