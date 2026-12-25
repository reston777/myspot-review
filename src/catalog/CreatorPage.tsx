import { useMemo, useRef, useState } from 'react';
import { EntryCard } from './EntryCard';
import { PlaceMap } from './PlaceMap';
import { buildPins, placeKey } from './places';
import type { Creator, Entry } from './types';
import { useTagFilter } from './useTagFilter';

const tagsOf = (e: Entry) => [e.city, ...e.tags];

export function CreatorPage({ creator }: { creator: Creator }) {
  const { selected, toggle, clear } = useTagFilter();
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const cards = useRef(new Map<string, HTMLLIElement>());

  const entries = useMemo(() => creator.entries.filter(e => e.status === 'published'), [creator]);
  const allPins = useMemo(() => buildPins(entries), [entries]);
  const visible = useMemo(
    () => entries.filter(e => selected.every(t => tagsOf(e).includes(t))),
    [entries, selected],
  );
  const pins = useMemo(() => {
    const keys = new Set(visible.map(placeKey));
    return [...allPins.values()].filter(p => keys.has(p.key));
  }, [allPins, visible]);

  // How many entries would remain with each tag, so no tap leads to an empty list.
  const tagCounts = useMemo(() => {
    const counts = new Map<string, number>(entries.flatMap(tagsOf).map(t => [t, 0]));
    visible.flatMap(tagsOf).forEach(t => counts.set(t, (counts.get(t) ?? 0) + 1));
    return [...counts];
  }, [entries, visible]);

  const selectPlace = (key: string) => {
    setActiveKey(key);
    const first = visible.find(e => placeKey(e) === key);
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (first) cards.current.get(first.id)?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  };

  const placeCount = new Set(entries.map(placeKey)).size;

  return (
    <>
      {creator.isSample && (
        <p className="bg-mango px-4 py-2 text-center text-sm font-medium text-primary">
          Halaman contoh. Video milik pembuatnya, yang tidak terkait dengan MySpot.
        </p>
      )}

      <header className="bg-primary text-white">
        <div className="mx-auto max-w-6xl px-4 pb-6 pt-5 sm:px-6">
          <p className="text-sm font-semibold text-white/70">MySpot Review</p>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">{creator.name}</h1>
          <p className="mt-1 text-white/70">
            @{creator.handle} · {placeCount} tempat · {entries.length} video
          </p>
          <p className="mt-3 max-w-prose">{creator.bio}</p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-6 lg:px-6">
        <section aria-label="Peta" className="isolate h-[42vh] min-h-[280px] lg:order-2 lg:sticky lg:top-6 lg:mt-6 lg:h-[calc(100vh-3rem)] lg:overflow-hidden lg:rounded-2xl">
          <PlaceMap pins={pins} activeKey={activeKey} onSelect={selectPlace} />
        </section>

        <section aria-label="Daftar tempat" className="px-4 pb-16 pt-5 sm:px-6 lg:px-0">
          <div role="group" aria-label="Filter tag" className="flex flex-wrap gap-2">
            {tagCounts.map(([tag, count]) => {
              const on = selected.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={on}
                  disabled={!on && count === 0}
                  onClick={() => toggle(tag)}
                  className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-caramel disabled:cursor-not-allowed disabled:opacity-40 ${on ? 'border-primary bg-primary text-white' : 'border-border bg-surface enabled:hover:bg-primary-soft'}`}
                >
                  {tag} <span className={on ? 'text-white/70' : 'text-textSecondary'}>{count}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex min-h-11 items-center justify-between gap-4 text-sm text-textSecondary">
            <p aria-live="polite">
              {visible.length} dari {entries.length} video. Tag menurut kreator.
            </p>
            {selected.length > 0 && (
              <button type="button" onClick={clear} className="min-h-11 shrink-0 font-semibold text-textPrimary underline underline-offset-4">
                Hapus filter
              </button>
            )}
          </div>

          {visible.length === 0 ? (
            <p className="mt-4">Belum ada video dengan semua tag ini. Hapus filter untuk melihat semuanya.</p>
          ) : (
            <ul className="mt-2 space-y-3">
              {visible.map(e => (
                <li
                  key={e.id}
                  className="scroll-mt-4"
                  ref={el => {
                    if (el) cards.current.set(e.id, el);
                    else cards.current.delete(e.id);
                  }}
                >
                  <EntryCard
                    entry={e}
                    pinNumber={allPins.get(placeKey(e))?.number ?? null}
                    highlighted={placeKey(e) === activeKey}
                    playing={playingId === e.id}
                    onPlay={() => {
                      setPlayingId(e.id);
                      setActiveKey(placeKey(e));
                    }}
                    onStop={() => setPlayingId(null)}
                  />
                </li>
              ))}
            </ul>
          )}
          <p className="mt-6 text-sm text-textSecondary">
            Video baru dimuat dari TikTok, Instagram, atau YouTube setelah kamu menekan “Putar di sini”.
          </p>
        </section>
      </main>
    </>
  );
}
