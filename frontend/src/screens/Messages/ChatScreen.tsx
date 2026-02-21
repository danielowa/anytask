import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Text,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ChatBubble } from '../../components/messages/ChatBubble';
import { ChatInput } from '../../components/messages/ChatInput';
import { LoadingScreen } from '../../components/common/LoadingScreen';
import { messageService } from '../../services/messages';
import { socketService } from '../../services/socket';
import { useTaskRoom } from '../../hooks/useSocket';
import { useAuthStore } from '../../store/authStore';
import { Message } from '../../types';
import { colors, spacing, typography } from '../../utils/theme';
import { MessagesStackParamList } from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<MessagesStackParamList, 'Chat'>;

export function ChatScreen({ route }: Props) {
  const { taskId } = route.params;
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  useTaskRoom(taskId);

  useEffect(() => {
    loadMessages();

    socketService.onNewMessage((data) => {
      const msg = data as Message;
      if (msg.task_id === taskId) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    socketService.onTyping((data) => {
      if (data.task_id === taskId && data.user_id !== user?.id) {
        setIsTyping(true);
        setTimeout(() => setIsTyping(false), 3000);
      }
    });

    return () => {
      socketService.offNewMessage();
      socketService.offTyping();
    };
  }, [taskId]);

  const loadMessages = async () => {
    try {
      const data = await messageService.getMessages(taskId);
      setMessages(data);
    } catch {
      // Handle error
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = useCallback(
    async (content: string) => {
      try {
        const msg = await messageService.sendMessage(taskId, content);
        setMessages((prev) => [...prev, msg]);
        socketService.sendMessage(taskId, content);
      } catch {
        // Handle error
      }
    },
    [taskId]
  );

  const handleTyping = useCallback(() => {
    socketService.sendTyping(taskId);
  }, [taskId]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ChatBubble message={item} isOwn={item.sender_id === user?.id} />
        )}
        contentContainerStyle={styles.messageList}
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({ animated: true })
        }
      />
      {isTyping && (
        <View style={styles.typingIndicator}>
          <Text style={styles.typingText}>Typing...</Text>
        </View>
      )}
      <ChatInput onSend={handleSend} onTyping={handleTyping} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  messageList: {
    paddingVertical: spacing.md,
  },
  typingIndicator: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
  },
  typingText: {
    ...typography.small,
    color: colors.textTertiary,
    fontStyle: 'italic',
  },
});
