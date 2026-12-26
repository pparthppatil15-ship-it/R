import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
} from '@vis.gl/react-google-maps';
import { Compass, ExternalLink, Info, Loader2, LocateFixed, Navigation } from 'lucide-react';
import type { Destination } from '../types/travel';

interface MapPoint {
  id: string;
  name: string;
  subtitle: string;
  lat: number;
  lng: number;
  destination?: Destination;
}

interface InteractiveMapProps {
  destinations: Destination[];
  center?: { lat: number; lng: number };
  zoom?: number;
  heightClass?: string;
  selectedId?: string | null;
  userLocation?: { lat: number; lng: number } | null;
  onSelectDestination?: (dest: Destination) => void;
  onRequestLocation?: () => void;
  locating?: boolean;
  showSetupNotice?: boolean;
  extraPoints?: MapPoint[];
}

const GOOGLE_MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

function directionsUrl(lat: number, lng: number, name: string): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${lat},${lng}`
  )}&destination_place_name=${encodeURIComponent(name)}`;
}

// Fallback interactive dark map using Leaflet + CartoDB Dark Matter tiles
function LeafletFallbackMap({
  points,
  center,
  zoom,
  heightClass,
  userLocation,
  onSelectDestination,
}: {
  points: MapPoint[];
  center: { lat: number; lng: number };
  zoom: number;
  heightClass: string;
  userLocation?: { lat: number; lng: number } | null;
  onSelectDestination?: (dest: Destination) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const [activePoint, setActivePoint] = useState<MapPoint | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [center.lat, center.lng],
      zoom,
      worldCopyJump: true,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      maxZoom: 19,
    }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (mapRef.current) {
      mapRef.current.setView([center.lat, center.lng], zoom, { animate: true });
    }
  }, [center.lat, center.lng, zoom]);

  useEffect(() => {
    const group = layerRef.current;
    if (!group) return;
    group.clearLayers();

    points.forEach((pt) => {
      const marker = L.circleMarker([pt.lat, pt.lng], {
        radius: pt.destination?.isIndia ? 8 : 7,
        fillColor: pt.destination?.isIndia ? '#FBBF24' : '#2DD4BF',
        color: '#07111F',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.92,
      });

      marker.on('click', () => {
        setActivePoint(pt);
      });
      marker.bindTooltip(pt.name, { direction: 'top', offset: [0, -6] });
      marker.addTo(group);
    });

    if (userLocation) {
      L.circleMarker([userLocation.lat, userLocation.lng], {
        radius: 9,
        fillColor: '#38BDF8',
        color: '#FFFFFF',
        weight: 2.5,
        fillOpacity: 1,
      })
        .bindTooltip('Your current location', { direction: 'top' })
        .addTo(group);
    }
  }, [points, userLocation]);

  return (
    <div className={`relative w-full overflow-hidden rounded-2xl border border-slate-400/20 ${heightClass}`}>
      <div ref={containerRef} className="h-full w-full z-0" />

      {activePoint && (
        <div className="absolute bottom-4 left-4 right-4 z-[500] max-w-sm rounded-xl border border-slate-400/25 bg-[#0D1B2E]/95 p-4 shadow-2xl backdrop-blur-md">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h4 className="font-semibold text-white">{activePoint.name}</h4>
              <p className="mt-0.5 text-xs text-slate-400">{activePoint.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setActivePoint(null)}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Close
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {activePoint.destination && onSelectDestination && (
              <button
                type="button"
                onClick={() => onSelectDestination(activePoint.destination!)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#14B8A6] px-3 py-1.5 text-xs font-semibold text-[#07111F] hover:bg-[#2DD4BF] cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5" />
                Open guide
              </button>
            )}
            <a
              href={directionsUrl(activePoint.lat, activePoint.lng, activePoint.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-400/25 px-3 py-1.5 text-xs font-medium text-slate-100 hover:border-[#2DD4BF]/50 hover:text-[#5EEAD4]"
            >
              <Navigation className="h-3.5 w-3.5" />
              Directions
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

// Live Google Maps JS API implementation via @vis.gl/react-google-maps
function GoogleLiveMap({
  points,
  center,
  zoom,
  heightClass,
  userLocation,
  onSelectDestination,
}: {
  points: MapPoint[];
  center: { lat: number; lng: number };
  zoom: number;
  heightClass: string;
  userLocation?: { lat: number; lng: number } | null;
  onSelectDestination?: (dest: Destination) => void;
}) {
  const [activePoint, setActivePoint] = useState<MapPoint | null>(null);

  return (
    <div className={`relative w-full overflow-hidden rounded-2xl border border-slate-400/20 ${heightClass}`}>
      <APIProvider apiKey={GOOGLE_MAPS_KEY!} language="en" region="US">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          defaultCenter={center}
          defaultZoom={zoom}
          center={center}
          zoom={zoom}
          gestureHandling="greedy"
          colorScheme="DARK"
          style={{ width: '100%', height: '100%' }}
        >
          {points.map((pt) => (
            <AdvancedMarker
              key={pt.id}
              position={{ lat: pt.lat, lng: pt.lng }}
              title={pt.name}
              onClick={() => setActivePoint(pt)}
            >
              <div
                className={`h-4 w-4 rounded-full border-2 border-[#07111F] shadow-md transition-transform hover:scale-125 ${
                  pt.destination?.isIndia ? 'bg-amber-400' : 'bg-[#2DD4BF]'
                }`}
              />
            </AdvancedMarker>
          ))}

          {userLocation && (
            <AdvancedMarker
              position={{ lat: userLocation.lat, lng: userLocation.lng }}
              title="Your location"
            >
              <div className="h-4 w-4 rounded-full border-2 border-white bg-[#38BDF8] shadow-lg" />
            </AdvancedMarker>
          )}

          {activePoint && (
            <InfoWindow
              position={{ lat: activePoint.lat, lng: activePoint.lng }}
              onCloseClick={() => setActivePoint(null)}
            >
              <div className="p-1 text-slate-900 max-w-[220px]">
                <div className="font-semibold text-sm">{activePoint.name}</div>
                <div className="text-xs text-slate-600 mt-0.5">{activePoint.subtitle}</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {activePoint.destination && onSelectDestination && (
                    <button
                      type="button"
                      onClick={() => onSelectDestination(activePoint.destination!)}
                      className="rounded bg-teal-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-700 cursor-pointer"
                    >
                      Open guide
                    </button>
                  )}
                  <a
                    href={directionsUrl(activePoint.lat, activePoint.lng, activePoint.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-100"
                  >
                    Directions
                  </a>
                </div>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </APIProvider>
    </div>
  );
}

export function InteractiveMap({
  destinations,
  center = { lat: 23.2599, lng: 45.0 },
  zoom = 2,
  heightClass = 'h-[480px]',
  userLocation = null,
  onSelectDestination,
  onRequestLocation,
  locating = false,
  showSetupNotice = true,
  extraPoints = [],
}: InteractiveMapProps) {
  const hasGoogleKey = Boolean(GOOGLE_MAPS_KEY && GOOGLE_MAPS_KEY.trim().length > 0);

  const points: MapPoint[] = [
    ...destinations.map((d) => ({
      id: d.id,
      name: d.name,
      subtitle: `${d.stateOrRegion} · ${d.country}`,
      lat: d.lat,
      lng: d.lng,
      destination: d,
    })),
    ...extraPoints,
  ];

  return (
    <div className="space-y-3">
      {showSetupNotice && !hasGoogleKey && (
        <div className="flex flex-col gap-2 rounded-xl border border-[#38BDF8]/25 bg-[#0D1B2E] px-4 py-3 text-xs text-slate-300 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
            <span>
              Interactive map active with OpenStreetMap. To switch to Google Maps JS API & Places API (New), configure{' '}
              <code className="rounded bg-[#07111F] px-1.5 py-0.5 font-mono text-[#5EEAD4]">
                VITE_GOOGLE_MAPS_API_KEY
              </code>{' '}
              in your environment secrets.
            </span>
          </div>
          {onRequestLocation && (
            <button
              type="button"
              onClick={onRequestLocation}
              disabled={locating}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#2DD4BF]/35 bg-[#14B8A6]/10 px-3 py-1.5 text-xs font-medium text-[#5EEAD4] hover:bg-[#14B8A6]/20 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {locating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <LocateFixed className="h-3.5 w-3.5" />}
              {locating ? 'Locating...' : 'Use my location'}
            </button>
          )}
        </div>
      )}

      {showSetupNotice && hasGoogleKey && onRequestLocation && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onRequestLocation}
            disabled={locating}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2DD4BF]/35 bg-[#14B8A6]/10 px-3 py-1.5 text-xs font-medium text-[#5EEAD4] hover:bg-[#14B8A6]/20 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {locating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <LocateFixed className="h-3.5 w-3.5" />}
            {locating ? 'Locating...' : 'Use my location'}
          </button>
        </div>
      )}

      {hasGoogleKey ? (
        <GoogleLiveMap
          points={points}
          center={center}
          zoom={zoom}
          heightClass={heightClass}
          userLocation={userLocation}
          onSelectDestination={onSelectDestination}
        />
      ) : (
        <LeafletFallbackMap
          points={points}
          center={center}
          zoom={zoom}
          heightClass={heightClass}
          userLocation={userLocation}
          onSelectDestination={onSelectDestination}
        />
      )}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-400">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" aria-hidden="true" />
          India destinations
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#2DD4BF]" aria-hidden="true" />
          International destinations
        </span>
        {userLocation && (
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#38BDF8]" aria-hidden="true" />
            Your location (consent granted)
          </span>
        )}
      </div>
    </div>
  );
}
