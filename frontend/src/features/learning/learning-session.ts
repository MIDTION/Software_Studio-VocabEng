import { useEffect, useState } from 'react';

export function useLearningHistory<T>(scope: string, initial: T) {
  const [route, setRoute] = useState(initial);
  const [origin] = useState(() => initial);
  useEffect(() => {
    function restore() {
      const saved = history.state?.berry;
      setRoute(saved?.scope === scope ? saved.route : origin);
    }
    restore();
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [scope, origin]);

  function remember(next: T) {
    history.replaceState({ berry: { scope, route: next } }, '');
  }
  function navigate(next: T, resumeAt?: T) {
    if (resumeAt) remember(resumeAt);
    else if (JSON.stringify(next) !== JSON.stringify(route))
      history.pushState({ berry: { scope, route: next } }, '');
    setRoute(next);
  }
  return [route, navigate, remember] as const;
}

export function clearDraft(id: string) {
  try { sessionStorage.removeItem('berry:draft:v1:' + id); } catch { /* Storage disabled. */ }
}

// Write in the event handler so even an immediate reload keeps the last choice.
export function useDraft<T>(id: string, initial: T, valid: (value: T) => boolean) {
  const key = 'berry:draft:v1:' + id;
  const [value, setValue] = useState(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null');
      if (saved && valid(saved)) return saved as T;
    } catch { /* Storage may be disabled or corrupt. */ }
    return initial;
  });
  function save(next: T) {
    setValue(next);
    try { sessionStorage.setItem(key, JSON.stringify(next)); } catch { /* In memory only. */ }
  }
  function clear() {
    clearDraft(id);
  }
  return [value, save, clear] as const;
}
