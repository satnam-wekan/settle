import { useEffect } from 'react';

import { configureAndroidChrome } from '@/lib/android-chrome';
import { useColorScheme } from '@/hooks/use-color-scheme';
import posthog from 'posthog-react-native'

/** Keeps Android navigation bar icons + root background in sync with theme. */
export function useAndroidChrome() {
posthog.capture('fn_useandroidchrome')
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  useEffect(() => {
posthog.capture('fn_use_android_chrome_l11')
    void configureAndroidChrome(isDark);
  }, [isDark]);
}
