import {memo, useEffect, useRef} from 'react';
import {icon, map, marker, tileLayer} from 'leaflet';
import type {Marker} from 'leaflet';
import type {Offer} from '../../types/offer';
import 'leaflet/dist/leaflet.css';

type MapVariant = 'cities' | 'offer';

type MapProps = {
  center: Offer['location'];
  zoom: number;
  offers: readonly Pick<Offer, 'id' | 'location' | 'title'>[];
  variant?: MapVariant;
  activeOfferId?: Offer['id'];
};

const MARKER_OPTIONS = {
  iconSize: [27, 39] as [number, number],
  iconAnchor: [13, 39] as [number, number],
};
const ACTIVE_MARKER_OFFSET = 1000;
const MAX_ZOOM = 19;
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const OFFER_ICON = icon({...MARKER_OPTIONS, iconUrl: '/img/pin.svg'});
const ACTIVE_OFFER_ICON = icon({...MARKER_OPTIONS, iconUrl: '/img/pin-active.svg'});

const Map = memo(({center, zoom, offers, variant = 'cities', activeOfferId}: MapProps): JSX.Element => {
  const containerRef = useRef<HTMLElement>(null);

  const activeMarkerRef = useRef<Marker>();
  const markersRef = useRef(new globalThis.Map<Offer['id'], Marker>());

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }

    const leafletMap = map(containerRef.current, {
      center: [center.latitude, center.longitude],
      zoom,
    });

    tileLayer(TILE_URL, {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: MAX_ZOOM,
    }).addTo(leafletMap);

    const markers = markersRef.current;

    for (const {id, location, title} of offers) {
      const offerMarker = marker([location.latitude, location.longitude], {
        icon: OFFER_ICON,
        alt: title,
        title,
        interactive: false,
        keyboard: false,
      }).addTo(leafletMap);
      markers.set(id, offerMarker);
    }

    return () => {
      leafletMap.remove();
      markers.clear();
      activeMarkerRef.current = undefined;
    };
  }, [center, offers, zoom]);

  useEffect(() => {
    const previousMarker = activeMarkerRef.current;
    const activeMarker = activeOfferId === undefined ? undefined : markersRef.current.get(activeOfferId);

    if (previousMarker === activeMarker) {
      return;
    }

    previousMarker?.setIcon(OFFER_ICON).setZIndexOffset(0);
    activeMarker?.setIcon(ACTIVE_OFFER_ICON).setZIndexOffset(ACTIVE_MARKER_OFFSET);
    activeMarkerRef.current = activeMarker;
  }, [activeOfferId, center, offers, zoom]);

  return <section className={`${variant}__map map`} aria-label="Map of rental offers" ref={containerRef} />;
});

Map.displayName = 'Map';

export default Map;
