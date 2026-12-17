import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { getProgress } from '@/store/progress';

function on() {
  return Platform.OS !== 'web' && getProgress().settings.haptics;
}

export const haptic = {
  tap() {
    if (on()) Haptics.selectionAsync().catch(() => {});
  },
  light() {
    if (on()) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  },
  success() {
    if (on()) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  },
  error() {
    if (on()) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  },
};
