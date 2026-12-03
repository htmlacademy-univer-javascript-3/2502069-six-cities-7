import {useEffect, useRef} from 'react';
import {icon, map, marker, tileLayer} from 'leaflet';
import type {Offer} from '../../types/offer';
import 'leaflet/dist/leaflet.css';

type MapProps = {
  center: Offer['location'];
  zoom: number;
  offers: readonly Pick<Offer, 'location' | 'title'>[];
};

const offerIcon = icon({
  iconUrl: '/img/pin.svg',
  iconSize: [27, 39],
  iconAnchor: [13, 39],
});

function Map({center, zoom, offers}: MapProps): JSX.Element {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }

    const leafletMap = map(containerRef.current, {
      center: [center.latitude, center.longitude],
      zoom,
    });

    tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(leafletMap);

    for (const {location, title} of offers) {
      marker([location.latitude, location.longitude], {
        icon: offerIcon,
        alt: title,
        title,
        interactive: false,
        keyboard: false,
      }).addTo(leafletMap);
    }

    return () => {
      leafletMap.remove();
    };
  }, [center, offers, zoom]);

  return <section className="cities__map map" aria-label="Map of rental offers" ref={containerRef} />;
}

export default Map;
