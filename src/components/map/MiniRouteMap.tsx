import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Place } from '@/types/place';

interface MiniRouteMapProps {
  places: Place[];
  className?: string;
}

export function MiniRouteMap({ places, className = 'h-72 w-full rounded-2xl' }: MiniRouteMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (!mapRef.current) {
      mapRef.current = L.map(el, {
        zoomControl: true,
        scrollWheelZoom: false,
        attributionControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(mapRef.current);
    }

    const map = mapRef.current;

    // Clear existing markers/polylines
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.Polyline) {
        map.removeLayer(layer);
      }
    });

    if (places.length === 0) {
      map.setView([22.5, 79], 4);
      return;
    }

    const latLngs: L.LatLngExpression[] = [];

    places.forEach((p, idx) => {
      const point: L.LatLngExpression = [p.lat, p.lng];
      latLngs.push(point);

      const icon = L.divIcon({
        className: 'itinero-numbered-pin',
        html: `<div style="width:28px;height:28px;border-radius:9999px;background:#F28C28;color:#0E1726;font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center;border:2px solid #FAF6EF;box-shadow:0 4px 10px rgba(14,23,38,0.35);">${idx + 1}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      L.marker(point, { icon })
        .bindPopup(
          `<strong>${idx + 1}. ${p.name}</strong><br/><span>${p.city}, ${p.stateName}</span>`
        )
        .addTo(map);
    });

    if (latLngs.length > 1) {
      L.polyline(latLngs, {
        color: '#0F766E',
        weight: 3.5,
        opacity: 0.9,
        dashArray: '8 6',
      }).addTo(map);
    }

    const bounds = L.latLngBounds(latLngs);
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
  }, [places]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={className}
      aria-label="Route map preview with numbered stops"
    />
  );
}
