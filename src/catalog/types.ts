export type Platform = 'instagram' | 'tiktok' | 'youtube';

export type Place = {
  name: string;
  /** What helps someone find it: mall and floor, or street and district. */
  area: string;
  /** Null when the location hasn't been verified. The entry still shows, without a pin. */
  lat: number | null;
  lng: number | null;
};

/** One post at one place. A video covering several places becomes several entries. */
export type Entry = {
  id: string;
  postUrl: string;
  /** Handle of the post's owner, without @. Null when unknown. */
  author: string | null;
  title: string;
  place: Place;
  city: string;
  tags: string[];
  status: 'draft' | 'published';
};

export type Creator = {
  handle: string;
  name: string;
  bio: string;
  isSample: boolean;
  entries: Entry[];
};
