import { useEffect, useState } from 'react';
import { requestMenu } from '../api/menu';

export function useMenu(id) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({});
  const key = `${id ?? 'list'}:${attempt}`;
  useEffect(() => {
    const controller = new AbortController();
    requestMenu(id, controller.signal).then(data => {
      setResult({ key, data });
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ key, error });
    });
    return () => controller.abort();
  }, [id, key]);
  return {
    data: result.key === key ? result.data : undefined,
    error: result.key === key ? result.error : undefined,
    loading: result.key !== key,
    retry: () => setAttempt(value => value + 1),
  };
}
