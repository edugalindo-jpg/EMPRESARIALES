import { useCallback, useEffect, useState } from 'react';
import { listExams } from '../services/examService';

/** Keeps the three request states together: loading, data and error. */
export default function useExams() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    listExams()
      .then((data) => {
        if (active) setExams(data.results || data);
      })
      .catch((requestError) => {
        if (!active) return;
        const detail =
          requestError.response?.data?.detail ||
          Object.values(requestError.response?.data || {})[0]?.[0] ||
          'No se pudo conectar con la API. Revisa que Django esté encendido.';
        setError(String(detail));
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [reloadKey]);

  return { exams, loading, error, retry, reload: retry };
}
