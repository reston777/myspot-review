import { useEffect, useState } from 'react';
import { X, Navigation } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Restaurant } from '../../types';
import type { UserLocation } from '../../store/AppContext';

// Custom div icons — no asset bundling issues
const restaurantIcon = L.divIcon({
  html: `<div style="width:32px;height:32px;background:#7C3AED;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;box-shadow:0 2px 10px rgba(124,58,237,0.5)"></div>`,
  className: '',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

const userIcon = L.divIcon({
  html: `<div style="width:16px;height:16px;background:#3B82F6;border-radius:50%;border:3px solid white;box-shadow:0 0 0 5px rgba(59,130,246,0.25)"></div>`,
  className: '',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

function MapFitter({ positions }: { positions: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (positions.length < 2) {
      map.setView(positions[0], 16);
      return;
    }
    map.fitBounds(L.latLngBounds(positions), { padding: [56, 56], maxZoom: 16 });
  }, [map]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

interface MapModalProps {
  restaurant: Restaurant;
  userLocation?: UserLocation | null;
  onClose: () => void;
}

export function MapModal({ restaurant, userLocation, onClose }: MapModalProps) {
  const [route, setRoute] = useState<[number, number][] | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);

  const restPos: [number, number] = [restaurant.lat, restaurant.lng];
  const userPos: [number, number] | null = userLocation
    ? [userLocation.lat, userLocation.lng]
    : null;

  const mapPositions: [number, number][] = userPos ? [restPos, userPos] : [restPos];

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${restaurant.lat},${restaurant.lng}`;

  useEffect(() => {
    if (!userPos) return;
    setRouteLoading(true);
    const url = `https://router.project-osrm.org/route/v1/driving/${userPos[1]},${userPos[0]};${restPos[1]},${restPos[0]}?geometries=geojson&overview=full`;
    fetch(url)
      .then(r => r.json())
      .then(data => {
        if (data.routes?.[0]) {
          const coords: [number, number][] = data.routes[0].geometry.coordinates.map(
            ([lng, lat]: [number, number]) => [lat, lng]
          );
          setRoute(coords);
        }
      })
      .catch(() => {})
      .finally(() => setRouteLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-bg">
      {/* Header */}
      <div className="bg-surface/95 backdrop-blur-md px-5 pt-14 pb-4 border-b border-border/60 flex items-center gap-3 flex-shrink-0">
        <button
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center active:scale-90 transition-transform flex-shrink-0"
        >
          <X className="w-4 h-4 text-textPrimary" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-bold text-textSecondary uppercase tracking-widest">Lokasi Restoran</p>
          <h2 className="text-base font-extrabold text-textPrimary truncate">{restaurant.name}</h2>
        </div>
        {routeLoading && (
          <span className="text-xs text-textSecondary animate-pulse">Mencari rute…</span>
        )}
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        <MapContainer
          center={restPos}
          zoom={15}
          className="w-full h-full"
          zoomControl={false}
          attributionControl={false}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />

          <MapFitter positions={mapPositions} />

          {/* Route line */}
          {route && (
            <Polyline
              positions={route}
              pathOptions={{ color: '#7C3AED', weight: 4, opacity: 0.8, dashArray: '8 6' }}
            />
          )}

          {/* Fallback straight line */}
          {!route && userPos && (
            <Polyline
              positions={[userPos, restPos]}
              pathOptions={{ color: '#7C3AED', weight: 3, opacity: 0.4, dashArray: '6 8' }}
            />
          )}

          {/* Restaurant marker */}
          <Marker position={restPos} icon={restaurantIcon} />

          {/* User marker */}
          {userPos && <Marker position={userPos} icon={userIcon} />}
        </MapContainer>

        {/* Map legend */}
        <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-xl px-3 py-2 shadow-sm flex flex-col gap-1.5 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-primary rounded-full flex-shrink-0" />
            <span className="text-textSecondary font-medium">{restaurant.name}</span>
          </div>
          {userPos && (
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full flex-shrink-0" />
              <span className="text-textSecondary font-medium">Lokasiku</span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom action */}
      <div className="bg-surface/95 backdrop-blur-md border-t border-border/60 px-5 py-4 pb-safe flex-shrink-0">
        <p className="text-xs text-textSecondary text-center mb-3 line-clamp-1">{restaurant.address}</p>
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl bg-primary text-white text-sm font-bold active:scale-[0.98] transition-transform shadow-feature"
        >
          <Navigation className="w-4 h-4" />
          Mulai Navigasi di Google Maps
        </a>
      </div>
    </div>
  );
}
