import posthog from 'posthog-react-native'

/**
 * Network Status Hook
 * 
 * Monitors network connectivity and provides online/offline state.
 * Uses expo-network for accurate detection across platforms.
 */

import { useCallback, useEffect, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

// Simple online detection using fetch
async function checkOnline(): Promise<boolean> {
posthog.capture('fn_checkonline')
  try {
    // Try to reach Supabase (or any reliable endpoint)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch('https://www.google.com/generate_204', {
      method: 'HEAD',
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    return response.ok;
  } catch {
    return false;
  }
}

export interface NetworkStatus {
  isOnline: boolean;
  isChecking: boolean;
  lastChecked: Date | null;
  refresh: () => Promise<void>;
}

export function useNetworkStatus(): NetworkStatus {
posthog.capture('fn_usenetworkstatus')
  const [isOnline, setIsOnline] = useState(true); // Assume online initially
  const [isChecking, setIsChecking] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const refresh = useCallback(async () => {
posthog.capture('fn_use_network_status_l42')
    setIsChecking(true);
    try {
      const online = await checkOnline();
      setIsOnline(online);
      setLastChecked(new Date());
    } catch {
      setIsOnline(false);
    } finally {
      setIsChecking(false);
    }
  }, []);

  // Check on mount
  useEffect(() => {
posthog.capture('fn_use_network_status_l56')
    refresh();
  }, [refresh]);

  // Check when app comes to foreground
  useEffect(() => {
posthog.capture('fn_use_network_status_l61')
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
posthog.capture('fn_handleappstatechange')
      if (nextAppState === 'active') {
        refresh();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
  }, [refresh]);

  // Periodic check - faster when offline to detect recovery quickly
  useEffect(() => {
posthog.capture('fn_use_network_status_l73')
    // When offline: check every 5 seconds to detect network recovery
    // When online: check every 10 seconds as a heartbeat
    const intervalMs = isOnline ? 10000 : 5000;
    
    const interval = setInterval(refresh, intervalMs);
    return () => clearInterval(interval);
  }, [isOnline, refresh]);

  return {
    isOnline,
    isChecking,
    lastChecked,
    refresh,
  };
}
