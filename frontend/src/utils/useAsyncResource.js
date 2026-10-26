import { useCallback, useEffect, useState } from 'react';

const DEFAULT_ERROR = 'No pudimos cargar la información. Volvé a intentar.';

// loader debe ser una función estable (un servicio o una función con useCallback).
export function useAsyncResource(loader, fallbackMessage = DEFAULT_ERROR) {
  const [resource, setResource] = useState({ data: null, loading: true, error: null });
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision((current) => current + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setResource({ data: null, loading: true, error: null });

      try {
        const data = await loader({ signal: controller.signal });
        if (active && !controller.signal.aborted) {
          setResource({ data, loading: false, error: null });
        }
      } catch (error) {
        if (!active || controller.signal.aborted) return;

        const resourceError = error?.name === 'AbortError'
          ? null
          : error instanceof Error && error.message.trim()
            ? error
            : new Error(fallbackMessage, { cause: error });

        setResource({ data: null, loading: false, error: resourceError });
      }
    }

    load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [loader, fallbackMessage, revision]);

  return { ...resource, reload };
}
