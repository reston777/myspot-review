import { useCallback, useState } from 'react';

const read = () => new URLSearchParams(window.location.search).getAll('tag');

/** Selected tags, kept in the URL so a filtered page can be shared. */
export function useTagFilter() {
  const [selected, setSelected] = useState<string[]>(read);

  const update = useCallback((next: string[]) => {
    const params = new URLSearchParams(window.location.search);
    params.delete('tag');
    next.forEach(t => params.append('tag', t));
    const query = params.toString();
    window.history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : ''));
    setSelected(next);
  }, []);

  const toggle = (tag: string) =>
    update(selected.includes(tag) ? selected.filter(t => t !== tag) : [...selected, tag]);

  return { selected, toggle, clear: () => update([]) };
}
