import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/host-grotesk';
import './catalog.css';
import { CreatorPage } from './CreatorPage';
import { findCreator } from './sampleCreator';

const handle = window.location.pathname.match(/^\/@([A-Za-z0-9._]+)\/?$/)?.[1] ?? '';
const creator = findCreator(handle);
if (creator) document.title = `${creator.name} (@${creator.handle}) | MySpot Review`;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {creator ? (
      <CreatorPage creator={creator} />
    ) : (
      <main className="mx-auto max-w-md px-4 py-24">
        <h1 className="text-2xl font-extrabold">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-textSecondary">Periksa lagi nama kreator di alamat halaman ini.</p>
      </main>
    )}
  </StrictMode>,
);
