import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { bidService } from '../../services/bids';
import { colors, spacing } from '../../utils/theme';
import { HomeStackParamList } from '../../navigation/AppNavigator';

const bidSchema = z.object({
  amount: z.string().refine((v) => !isNaN(Number(v)) && Number(v) > 0, 'Amount must be positive'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type BidForm = z.infer<typeof bidSchema>;
type Props = NativeStackScreenProps<HomeStackParamList, 'PlaceBid'>;

export function PlaceBidScreen({ route, navigation }: Props) {
  const { taskId } = route.params;
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<BidForm>({
    resolver: zodResolver(bidSchema),
    defaultValues: { amount: '', message: '' },
  });

  const onSubmit = async (data: BidForm) => {
    setIsSubmitting(true);
    try {
      await bidService.placeBid(taskId, {
        amount: Number(data.amount),
        message: data.message,
      });
      Alert.alert('Bid Placed', 'Your bid has been submitted successfully.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch {
      Alert.alert('Error', 'Failed to place bid. Please try again.');
    } finally {
      setIsSubmitting(false);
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
          name="amount"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Your Bid Amount ($)"
              placeholder="0.00"
              keyboardType="decimal-pad"
              leftIcon="cash-outline"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.amount?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="message"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Cover Message"
              placeholder="Explain why you're the right person for this task..."
              multiline
              numberOfLines={6}
              style={styles.textArea}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.message?.message}
            />
          )}
        />

        <Button
          title="Submit Bid"
          onPress={handleSubmit(onSubmit)}
          loading={isSubmitting}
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
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  submitButton: {
    marginTop: spacing.lg,
  },
});
