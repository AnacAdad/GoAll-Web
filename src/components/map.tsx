import { useEffect, useMemo, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Link } from "react-router-dom";
import type { Place } from "../types";
function MapViewport({
  places,
  selectedId,
}: {
  places: Place[];
  selectedId?: string;
}) {
  const map = useMap();
  useEffect(() => {
    function positionMap() {
      map.invalidateSize();
      const selected = places.find((place) => place.id === selectedId);
      if (selected)
        map.setView(
          [selected.location.latitude, selected.location.longitude],
          16,
        );
      else if (places.length)
        map.fitBounds(
          L.latLngBounds(
            places.map((place) => [
              place.location.latitude,
              place.location.longitude,
            ]),
          ),
          { maxZoom: 15, padding: [40, 40] },
        );
    }
    positionMap();
    const observer = new ResizeObserver(positionMap);
    observer.observe(map.getContainer());
    return () => {
      observer.disconnect();
    };
  }, [places, selectedId, map]);
  return null;
}
function PlaceMarker({
  place,
  index,
  selected,
  onSelect,
}: {
  place: Place;
  index: number;
  selected: boolean;
  onSelect?: (id: string) => void;
}) {
  const ref = useRef<L.Marker>(null);
  useEffect(() => {
    ref.current
      ?.getElement()
      ?.setAttribute("aria-label", `${index + 1}. ${place.name}`);
    if (selected) ref.current?.openPopup();
    else ref.current?.closePopup();
  }, [selected, index, place.name]);
  const icon = useMemo(
    () =>
      L.divIcon({
        className: "goall-marker-container",
        html: `<span class="goall-marker${selected ? " selected" : ""}"><span>${index + 1}</span></span>`,
        iconSize: [36, 44],
        iconAnchor: [18, 42],
        popupAnchor: [0, -40],
      }),
    [index, selected],
  );
  return (
    <Marker
      ref={ref}
      icon={icon}
      alt={`${index + 1}. ${place.name}`}
      position={[place.location.latitude, place.location.longitude]}
      eventHandlers={{ click: () => onSelect?.(place.id) }}
    >
      <Popup>
        <strong>{place.name}</strong>
        <p>{place.address}</p>
        <p>Informações autodeclaradas.</p>
        <Link to={`/local/${place.id}`}>Ver detalhes de {place.name}</Link>
      </Popup>
    </Marker>
  );
}
export function Map({
  places,
  selectedId,
  onSelect,
}: {
  places: Place[];
  selectedId?: string;
  onSelect?: (id: string) => void;
}) {
  return (
    <section aria-label="Mapa dos estabelecimentos" className="explore-map">
      <MapContainer
        center={[-5.0892, -42.8016]}
        zoom={14}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%", zIndex: 0 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapViewport places={places} selectedId={selectedId} />
        {places.map((place, index) => (
          <PlaceMarker
            key={place.id}
            place={place}
            index={index}
            selected={selectedId === place.id}
            onSelect={onSelect}
          />
        ))}
      </MapContainer>
    </section>
  );
}
