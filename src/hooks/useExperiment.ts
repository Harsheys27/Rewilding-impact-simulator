import {
  useState,
  useRef,
  useEffect,
  useCallback,
} from 'react';

import {
  experimentApi,
  isTerminal,
  ApiError,
  type Experiment,
  type ExperimentKind,
} from '@/lib/experimentApi';

export function useExperiment<T>() {
  const [experiment, setExperiment] =
    useState<Experiment<T> | null>(null);

  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const active = useRef(false);
  const mounted = useRef(true);
  const controller = useRef<AbortController | null>(null);
  const currentId = useRef<string | null>(null);
  const cancelRequested = useRef(false);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
      controller.current?.abort();
    };
  }, []);

  const run = useCallback(async (
    name: string,
    kind: ExperimentKind,
    configuration: Record<string, unknown>,
  ) => {
    if (active.current) return null;

    active.current = true;
    cancelRequested.current = false;
    currentId.current = null;

    const abort = new AbortController();
    controller.current = abort;

    setExperiment(null);
    setError(null);
    setIsRunning(true);

    try {
      const created = await experimentApi.create(
        name,
        kind,
        configuration,
      );

      currentId.current = created.id;

      if (abort.signal.aborted) return null;

      setExperiment(created as Experiment<T>);

      await experimentApi.run(created.id);

      if (cancelRequested.current) {
        try {
          await experimentApi.cancel(created.id);
        } catch (err) {
          if (!(err instanceof ApiError && err.status === 409)) {
            throw err;
          }
        }
      }

      const deadline = Date.now() + 600_000;

      while (
        !abort.signal.aborted &&
        Date.now() < deadline
      ) {
        const next = await experimentApi.get<T>(
          created.id,
          abort.signal,
        );

        if (abort.signal.aborted) return null;

        setExperiment(next);

        if (isTerminal(next.status)) {
          if (next.status === 'failed') {
            setError(
              next.errorMessage ?? 'Execution failed.',
            );
          }

          return next;
        }

        await new Promise(resolve =>
          setTimeout(resolve, 500),
        );
      }

      if (!abort.signal.aborted) {
        throw new Error(
          'Stopped waiting. Check saved experiments for the latest status.',
        );
      }

      return null;
    } catch (err) {
      if (mounted.current && !abort.signal.aborted) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to execute experiment.',
        );
      }

      return null;
    } finally {
      active.current = false;

      if (mounted.current && !abort.signal.aborted) {
        setIsRunning(false);
      }
    }
  }, []);

  const cancel = useCallback(async () => {
    cancelRequested.current = true;

    if (!currentId.current) return;

    try {
      const updated = await experimentApi.cancel(
        currentId.current,
      );

      if (mounted.current) {
        setExperiment(updated as Experiment<T>);
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        return;
      }

      if (mounted.current) {
        setError(
          err instanceof Error
            ? err.message
            : 'Cancellation failed.',
        );
      }
    }
  }, []);

  return {
    experiment,
    isRunning,
    error,
    run,
    cancel,
    clearError: () => setError(null),
  };
}
