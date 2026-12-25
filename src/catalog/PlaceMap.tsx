import { useEffect } from 'react';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { PlacePin } from './places';

// OpenStreetMap's public tiles have no uptime guarantee, so the provider can be changed at build time.
const TILE_URL = import.meta.env.VITE_TILE_URL ?? 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_CREDIT =
  import.meta.env.VITE_TILE_CREDIT ??
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

const pinIcon = (number: number, active: boolean) =>
  L.divIcon({
    html: `<span class="pin${active ? ' pin-active' : ''}">${number}</span>`,
    className: '',
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  });

function FitToPins({ pins }: { pins: PlacePin[] }) {
  const map = useMap();
  useEffect(() => {
    if (pins.length === 0) return;
    map.fitBounds(L.latLngBounds(pins.map(p => [p.lat, p.lng])), { padding: [44, 44], maxZoom: 15 });
  }, [map, pins]);
  return null;
}

type Props = {
  pins: PlacePin[];
  activeKey: string | null;
  onSelect: (key: string) => void;
};

export function PlaceMap({ pins, activeKey, onSelect }: Props) {
  return (
    <MapContainer center={[-6.2, 106.82]} zoom={11} scrollWheelZoom={false} className="h-full w-full">
      <TileLayer url={TILE_URL} attribution={TILE_CREDIT} />
      <FitToPins pins={pins} />
      {pins.map(p => (
        <Marker
          key={p.key}
          position={[p.lat, p.lng]}
          icon={pinIcon(p.number, p.key === activeKey)}
          zIndexOffset={p.key === activeKey ? 1000 : 0}
          title={p.name}
          alt={`${p.number}. ${p.name}`}
          eventHandlers={{ click: () => onSelect(p.key) }}
        />
      ))}
    </MapContainer>
  );
}
