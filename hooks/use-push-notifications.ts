import posthog from 'posthog-react-native'

/**
 * Registers push listeners and syncs Expo push token when the user is signed in.
 */

import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';

import { useAuth } from '@/contexts/auth-context';
import {
  getDeepLinkFromNotification,
  registerForPushNotificationsAsync,
} from '@/lib/notifications';

function navigateFromNotificationData(
  router: ReturnType<typeof useRouter>,
  data: Record<string, unknown> | undefined
): void {
posthog.capture('fn_navigatefromnotificationdata')
  const link = getDeepLinkFromNotification(data);
  if (!link?.route) return;

  router.push({
    pathname: link.route as never,
    params: link.params as never,
  });
}

export function usePushNotifications(): void {
posthog.capture('fn_usepushnotifications')
  const router = useRouter();
  const { user } = useAuth();
  const lastRegisteredUserId = useRef<string | null>(null);

  useEffect(() => {
posthog.capture('fn_use_push_notifications_l33')
    const receivedSub = Notifications.addNotificationReceivedListener(() => {
posthog.capture('fn_use_push_notifications_l34')
      // Foreground delivery — Realtime already refreshes data; no action required yet.
    });

    const responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
posthog.capture('fn_use_push_notifications_l38')
      const data = response.notification.request.content.data as Record<string, unknown> | undefined;
      navigateFromNotificationData(router, data);
    });

    Notifications.getLastNotificationResponseAsync().then((response) => {
posthog.capture('fn_use_push_notifications_l43')
      if (!response) return;
      const data = response.notification.request.content.data as Record<string, unknown> | undefined;
      navigateFromNotificationData(router, data);
    });

    return () => {
posthog.capture('fn_use_push_notifications_l49')
      receivedSub.remove();
      responseSub.remove();
    };
  }, [router]);

  useEffect(() => {
posthog.capture('fn_use_push_notifications_l55')
    if (!user?.id) {
      lastRegisteredUserId.current = null;
      return;
    }

    if (lastRegisteredUserId.current === user.id) return;
    lastRegisteredUserId.current = user.id;

    registerForPushNotificationsAsync().catch((error) => {
posthog.capture('fn_use_push_notifications_l64')
      console.error('[Notifications] Registration failed:', error);
      lastRegisteredUserId.current = null;
    });
  }, [user?.id]);
}
