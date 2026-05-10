import { getCityCoords } from "@/lib/cityData";

import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

interface MapPreviewProps {
  stops: any[];
}

export function MapPreview({ stops }: MapPreviewProps) {
  if (!stops || stops.length === 0) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center bg-white/[0.02] text-muted-foreground gap-3">
        <div className="text-4xl">🗺️</div>
        <p className="text-sm font-medium">Add destinations to visualize your route</p>
      </div>
    );
  }

  const positions: [number, number][] = stops.map(s => getCityCoords(s.cityName || s.city || ""));
  const center = positions[0];

  return (
    <div className="h-full w-full rounded-[1.8rem] overflow-hidden">
      <MapContainer center={center} zoom={5} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {stops.map((stop, idx) => (
          <Marker key={stop.id || idx} position={positions[idx]}>
            <Popup>
              <strong>Stop {idx + 1}</strong><br />
              {stop.cityName || stop.city}
            </Popup>
          </Marker>
        ))}
        {positions.length > 1 && (
          <Polyline positions={positions} color="#06B6D4" weight={3} dashArray="8 6" />
        )}
      </MapContainer>
    </div>
  );
}
