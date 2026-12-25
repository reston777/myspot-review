import type { Platform } from './types';

export type Post = { platform: Platform; id: string };

export const PLATFORM_LABEL: Record<Platform, string> = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
};

/** Works out the platform and post id from a link. Returns null for anything we can't embed. */
export function parsePostUrl(input: string): Post | null {
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:') return null;

  const host = url.hostname.replace(/^(www|m)\./, '');
  const path = url.pathname;

  if (host === 'instagram.com') {
    const id = path.match(/^\/(?:[\w.]+\/)?(?:p|reels?|tv)\/([\w-]+)/)?.[1];
    return id ? { platform: 'instagram', id } : null;
  }
  if (host === 'tiktok.com') {
    const id = path.match(/^\/@[\w.]+\/(?:video|photo)\/(\d+)/)?.[1];
    return id ? { platform: 'tiktok', id } : null;
  }
  if (host === 'youtube.com' || host === 'youtu.be') {
    const id =
      host === 'youtu.be'
        ? path.slice(1)
        : (path.match(/^\/shorts\/([\w-]+)/)?.[1] ?? url.searchParams.get('v') ?? '');
    return /^[\w-]{11}$/.test(id) ? { platform: 'youtube', id } : null;
  }
  return null;
}
