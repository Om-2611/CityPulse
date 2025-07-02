'use client';

import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import { Skeleton } from '@/components/ui/skeleton';

const containerStyle = {
  width: '100%',
  height: '100%',
  borderRadius: '0.5rem',
};

interface MapProps {
  center: {
    lat: number;
    lng: number;
  };
}

function MapComponent({ center }: MapProps) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
  });

  if (loadError) {
    return <div className="flex items-center justify-center h-full text-sm text-destructive-foreground bg-destructive/80 rounded-lg">Map could not be loaded.</div>;
  }

  if (!isLoaded) {
    return <Skeleton className="w-full h-full" />;
  }

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={center}
      zoom={15}
      options={{
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
        zoomControl: false,
        clickableIcons: false,
      }}
    >
      <Marker position={center} />
    </GoogleMap>
  );
}

export default MapComponent;
