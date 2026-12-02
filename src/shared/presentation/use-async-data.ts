import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

export type AsyncData<Data> = {
  data: Data | null;
  error: unknown;
  isLoading: boolean;
  reload: () => Promise<void>;
};

/**
 * Loads data each time the screen gains focus, so a list is fresh after
 * editing on another screen. `load` must be stable (wrap it in useCallback).
 * Responses from superseded requests are ignored.
 */
export function useAsyncData<Data>(load: () => Promise<Data>): AsyncData<Data> {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(true);
  const latestRequest = useRef(0);

  const reload = useCallback(async () => {
    const request = ++latestRequest.current;
    setIsLoading(true);
    setError(null);
    try {
      const result = await load();
      if (request === latestRequest.current) setData(result);
    } catch (caught) {
      if (request === latestRequest.current) setError(caught);
    } finally {
      if (request === latestRequest.current) setIsLoading(false);
    }
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  return { data, error, isLoading, reload };
}
