import { useEffect, useRef } from 'react';
import type { Post } from './post';

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } };
  }
}

/** Official embed for a post. Mount it only after a tap: mounting contacts the platform. */
export function PostPlayer({ post, title }: { post: Post; title: string }) {
  if (post.platform === 'instagram') return <InstagramPlayer id={post.id} />;

  const isTikTok = post.platform === 'tiktok';
  const src = isTikTok
    ? `https://www.tiktok.com/player/v1/${post.id}?description=1&music_info=1&rel=0`
    : `https://www.youtube-nocookie.com/embed/${post.id}?playsinline=1`;

  return (
    <iframe
      src={src}
      title={title}
      allow="encrypted-media; fullscreen; picture-in-picture"
      allowFullScreen
      className={`block w-full rounded-xl bg-primary ${isTikTok ? 'mx-auto aspect-[9/16] max-w-[340px]' : 'aspect-video'}`}
    />
  );
}

function InstagramPlayer({ id }: { id: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    // embed.js replaces the blockquote with an iframe, so React must not own that node.
    const quote = document.createElement('blockquote');
    quote.className = 'instagram-media';
    quote.dataset.instgrmPermalink = `https://www.instagram.com/p/${id}/`;
    quote.dataset.instgrmVersion = '14';
    quote.dataset.instgrmCaptioned = '';
    quote.style.width = '100%';
    el.replaceChildren(quote);

    if (window.instgrm) {
      window.instgrm.Embeds.process();
    } else if (!document.getElementById('instagram-embed')) {
      const script = document.createElement('script');
      script.id = 'instagram-embed';
      script.async = true;
      script.src = 'https://www.instagram.com/embed.js';
      // Let a later tap try again after a failed load.
      script.onerror = () => script.remove();
      document.body.appendChild(script);
    }
    return () => el.replaceChildren();
  }, [id]);

  return <div ref={host} className="min-h-[200px]" />;
}
