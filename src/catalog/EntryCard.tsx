import { ExternalLink, MapPin, Play, X } from 'lucide-react';
import { directionsUrl } from './places';
import { parsePostUrl, PLATFORM_LABEL } from './post';
import { PostPlayer } from './PostPlayer';
import type { Entry } from './types';

type Props = {
  entry: Entry;
  pinNumber: number | null;
  highlighted: boolean;
  playing: boolean;
  onPlay: () => void;
  onStop: () => void;
};

const action =
  'inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-caramel';

export function EntryCard({ entry, pinNumber, highlighted, playing, onPlay, onStop }: Props) {
  const post = parsePostUrl(entry.postUrl);
  if (!post) return null;
  const platform = PLATFORM_LABEL[post.platform];

  return (
    <article
      className={`rounded-2xl border bg-surface p-4 transition-colors sm:p-5 ${highlighted ? 'border-caramel' : 'border-border'}`}
    >
      <div className="flex gap-3">
        <span
          aria-hidden
          className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold ${pinNumber ? 'bg-primary text-white' : 'border border-dashed border-textSecondary text-textSecondary'}`}
        >
          {pinNumber ?? '?'}
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-bold leading-snug">{entry.place.name}</h2>
          <p className="text-textSecondary">{entry.title}</p>
        </div>
      </div>

      <a
        href={directionsUrl(entry)}
        target="_blank"
        rel="noopener"
        className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm text-textSecondary underline decoration-border underline-offset-4 hover:decoration-textSecondary"
      >
        <MapPin className="h-4 w-4 shrink-0" aria-hidden />
        {entry.place.area}
      </a>
      {!pinNumber && <p className="text-sm text-textSecondary">Pin belum dipastikan, jadi belum ada di peta.</p>}

      <p className="mt-1 text-sm text-textSecondary">{[entry.city, ...entry.tags].join(' · ')}</p>

      {playing && (
        <div className="mt-4">
          <PostPlayer key={entry.id} post={post} title={`${entry.place.name}: ${entry.title}`} />
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {playing ? (
          <button type="button" onClick={onStop} className={`${action} bg-primary-soft hover:bg-border`}>
            <X className="h-4 w-4" aria-hidden /> Tutup video
          </button>
        ) : (
          <button type="button" onClick={onPlay} className={`${action} bg-primary text-white hover:bg-primary-hover`}>
            <Play className="h-4 w-4" aria-hidden /> Putar di sini
          </button>
        )}
        <a
          href={entry.postUrl}
          target="_blank"
          rel="noopener"
          className={`${action} border border-border hover:bg-primary-soft`}
        >
          <ExternalLink className="h-4 w-4" aria-hidden /> Buka di {platform}
        </a>
      </div>
      {entry.author && <p className="mt-3 text-sm text-textSecondary">Video oleh @{entry.author}</p>}
    </article>
  );
}
