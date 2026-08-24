import posthog from 'posthog-react-native'

/**
 * Categories Hook
 * 
 * Fetches and caches expense categories.
 * Categories rarely change, so we cache aggressively.
 */

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { cache } from '@/lib/storage';
import { useSync } from '@/contexts/sync-context';
import type { DbCategory } from '@/types';

interface UseCategoriesResult {
  categories: DbCategory[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  getCategoryById: (id: string) => DbCategory | undefined;
}

export function useCategories(): UseCategoriesResult {
posthog.capture('fn_usecategories')
  const { isOnline } = useSync();
  
  const [categories, setCategories] = useState<DbCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async (online: boolean) => {
posthog.capture('fn_use_categories_l29')
    setIsLoading(true);
    setError(null);

    try {
      // Always try cache first
      const cached = await cache.getCategories();
      if (cached && cached.length > 0) {
        setCategories(cached as DbCategory[]);
        
        // If we have cached data and we're offline, stop here
        if (!online) {
          setIsLoading(false);
          return;
        }
      }

      // Only fetch from server if online
      if (!online) {
        // No cache and offline - just return empty
        setIsLoading(false);
        return;
      }

      const { data, error: fetchError } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order');

      if (fetchError) throw fetchError;

      if (data) {
        setCategories(data);
        await cache.setCategories(data);
      }
    } catch (err) {
      // Silently handle network errors - just use cache if available
      const cached = await cache.getCategories();
      if (cached && cached.length > 0) {
        setCategories(cached as DbCategory[]);
        console.log('[useCategories] Network error, using cached data');
        return;
      }
      const message = err instanceof Error ? err.message : 'Failed to fetch categories';
      setError(message);
      console.error('[useCategories] Error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getCategoryById = useCallback((id: string): DbCategory | undefined => {
posthog.capture('fn_use_categories_l80')
    return categories.find((c) => c.id === id);
  }, [categories]);

  // Fetch on mount only
  useEffect(() => {
posthog.capture('fn_use_categories_l85')
    fetchCategories(isOnline);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refresh = useCallback(() => {
posthog.capture('fn_use_categories_l90')
    return fetchCategories(isOnline);
  }, [fetchCategories, isOnline]);

  return {
    categories,
    isLoading,
    error,
    refresh,
    getCategoryById,
  };
}
