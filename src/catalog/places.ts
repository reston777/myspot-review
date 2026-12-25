import type { Entry } from './types';

export type PlacePin = {
  key: string;
  /** Stable number shared by the map pin and the cards. Filtering never changes it. */
  number: number;
  name: string;
  lat: number;
  lng: number;
};

export const placeKey = (e: Entry) => `${e.place.name}|${e.place.area}`;

export function buildPins(entries: Entry[]): Map<string, PlacePin> {
  const pins = new Map<string, PlacePin>();
  for (const e of entries) {
    const key = placeKey(e);
    const { name, lat, lng } = e.place;
    if (lat === null || lng === null || pins.has(key)) continue;
    pins.set(key, { key, number: pins.size + 1, name, lat, lng });
  }
  return pins;
}

export function directionsUrl(e: Entry): string {
  const { name, area, lat, lng } = e.place;
  const query = lat !== null && lng !== null ? `${lat},${lng}` : `${name}, ${area}, ${e.city}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
