import { useCallback, useEffect, useState } from "react";

export interface AsyncDataState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  retry: () => void;
}

interface InternalAsyncState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
}

export function useAsyncData<T>(fetcher: () => Promise<T>): AsyncDataState<T> {
  const [reloadTick, setReloadTick] = useState(0);
  const [state, setState] = useState<InternalAsyncState<T>>({
    data: null,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    fetcher()
      .then((result) => {
        if (cancelled) return;
        setState({
          data: result,
          isLoading: false,
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message =
          err instanceof Error && err.message
            ? err.message
            : "Unable to load content. Please try again.";
        setState({
          data: null,
          isLoading: false,
          error: message,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [fetcher, reloadTick]);

  const retry = useCallback(() => {
    setState((prev) => ({
      data: prev.data,
      isLoading: true,
      error: null,
    }));
    setReloadTick((tick) => tick + 1);
  }, []);

  return {
    data: state.data,
    isLoading: state.isLoading,
    error: state.error,
    retry,
  };
}
