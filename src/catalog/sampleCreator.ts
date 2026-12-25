import type { Creator, Entry } from './types';

// Sample data for building the page. The links are real public posts that belong
// to their authors, who have no connection to MySpot. Titles are our own words.
// Pins come from OpenStreetMap (ODbL); entries without a verified pin have none.
const entries: Entry[] = [
  {
    id: 's1',
    postUrl: 'https://www.tiktok.com/@janeferrinka/video/7525045677663997240',
    author: 'janeferrinka',
    title: 'Sarapan di gedung kolonial',
    place: { name: 'Cafe Batavia', area: 'Taman Fatahillah, Kota Tua', lat: -6.1344159, lng: 106.812774 },
    city: 'jakarta',
    tags: ['sarapan', 'legendaris'],
    status: 'published',
  },
  {
    id: 's2',
    postUrl: 'https://www.youtube.com/watch?v=BI-sY2faosM',
    author: null,
    title: 'Gado-gado ala fine dining',
    place: { name: 'Cafe Batavia', area: 'Taman Fatahillah, Kota Tua', lat: -6.1344159, lng: 106.812774 },
    city: 'jakarta',
    tags: ['indonesia', 'legendaris'],
    status: 'published',
  },
  {
    id: 's3',
    postUrl: 'https://www.tiktok.com/@kapancobain/video/7260182371704507653',
    author: 'kapancobain',
    title: 'Ketan susu dan gorengan, buka 24 jam',
    place: { name: 'Ketan Susu Kemayoran', area: 'Jl. Garuda No. 11, Kemayoran', lat: -6.1608148, lng: 106.8492458 },
    city: 'jakarta',
    tags: ['manis', 'larut malam', 'legendaris'],
    status: 'published',
  },
  {
    id: 's4',
    postUrl: 'https://www.tiktok.com/@beruangrakus/video/7397348326137498885',
    author: 'beruangrakus',
    title: 'Roti dan pisang bakar sejak 1971',
    place: { name: 'Roti Bakar Eddy', area: 'Jl. Raden Patah No. 11, Blok M', lat: -6.2364013, lng: 106.7997965 },
    city: 'jakarta',
    tags: ['manis', 'larut malam', 'halal', 'legendaris'],
    status: 'published',
  },
  {
    id: 's5',
    postUrl: 'https://www.tiktok.com/@farida.nurhan/video/7317187995252034821',
    author: 'farida.nurhan',
    title: 'Puluhan lauk Jawa dengan bumbu pedas',
    place: { name: 'Warung MJS', area: 'Jl. Setiabudi Tengah No. 11, Setiabudi', lat: -6.2088213, lng: 106.8268464 },
    city: 'jakarta',
    tags: ['pedas', 'indonesia'],
    status: 'published',
  },
  {
    id: 's6',
    postUrl: 'https://www.tiktok.com/@abang.lapar/video/7507531903164075272',
    author: 'abang.lapar',
    title: 'Soto mie Bogor favorit orang kantor',
    place: { name: 'Soto Mie Bang Udin', area: 'Jl. RP. Soeroso No. 56, Gondangdia', lat: null, lng: null },
    city: 'jakarta',
    tags: ['sarapan', 'indonesia', 'berkuah'],
    status: 'published',
  },
];

const SAMPLE: Creator = {
  handle: 'contoh',
  name: 'Kreator Contoh',
  bio: 'Tempat makan di Jakarta yang layak didatangi lagi.',
  isSample: true,
  entries,
};

/** Stands in for the future API call. */
export function findCreator(handle: string): Creator | null {
  return handle.toLowerCase() === SAMPLE.handle ? SAMPLE : null;
}
