import { useEffect } from "react";
import { CircleMarker, MapContainer, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function CenterLocation({
  latitude,
  longitude,
}: {
  latitude: number;
  longitude: number;
}) {
  const map = useMap();
  useEffect(() => {
    map.setView([latitude, longitude], 17);
  }, [map, latitude, longitude]);
  return null;
}
export function LocationPreview({
  latitude,
  longitude,
}: {
  latitude: number;
  longitude: number;
}) {
  return (
    <section
      aria-label="Prévia da localização do estabelecimento"
      className="space-y-3"
    >
      <h2 className="font-bold">Localização encontrada</h2>
      <p>
        Confira se o ponto corresponde ao estabelecimento. Se precisar, revise o
        endereço ou ajuste as coordenadas abaixo.
      </p>
      <div className="rounded-xl overflow-hidden border border-slate-300">
        <MapContainer
          center={[latitude, longitude]}
          zoom={17}
          scrollWheelZoom={false}
          style={{ height: "280px", width: "100%", zIndex: 0 }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <CenterLocation latitude={latitude} longitude={longitude} />
          <CircleMarker
            center={[latitude, longitude]}
            radius={10}
            pathOptions={{
              color: "#174e3a",
              fillColor: "#176754",
              fillOpacity: 0.8,
            }}
          />
        </MapContainer>
      </div>
      <p className="text-sm">
        Latitude: {latitude}. Longitude: {longitude}.
      </p>
    </section>
  );
}
