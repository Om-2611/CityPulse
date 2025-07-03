'use client';

import { useState } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '../ui/button';
import Link from 'next/link';

const containerStyle = {
  width: '100%',
  height: '100%',
};

interface MapMarker {
  lat: number;
  lng: number;
  title: string;
  description: string;
  category: string;
}

interface MapProps {
  center: {
    lat: number;
    lng: number;
  };
  markers: MapMarker[];
}

function MapComponent({ center, markers }: MapProps) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
  });

  const [activeMarker, setActiveMarker] = useState<MapMarker | null>(null);

  const handleMarkerClick = (marker: MapMarker) => {
    setActiveMarker(marker);
  };
  
  if (loadError) {
    return <div className="flex items-center justify-center h-full text-sm text-destructive-foreground bg-destructive/80 rounded-lg">Map could not be loaded. Check API key.</div>;
  }

  if (!isLoaded) {
    return <Skeleton className="w-full h-full" />;
  }

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={center}
      zoom={13}
      options={{
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
        zoomControl: true,
        clickableIcons: false,
        styles: [
            {
                "featureType": "poi",
                "elementType": "labels.text",
                "stylers": [
                    {
                        "visibility": "off"
                    }
                ]
            },
            {
                "featureType": "poi.business",
                "stylers": [
                    {
                        "visibility": "off"
                    }
                ]
            },
            {
                "featureType": "road",
                "elementType": "labels.icon",
                "stylers": [
                    {
                        "visibility": "off"
                    }
                ]
            },
            {
                "featureType": "transit",
                "stylers": [
                    {
                        "visibility": "off"
                    }
                ]
            }
        ]
      }}
    >
      {markers.map((marker, index) => (
        <Marker
          key={index}
          position={{ lat: marker.lat, lng: marker.lng }}
          onClick={() => handleMarkerClick(marker)}
          icon={{
            path: window.google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: "#ef4444",
            fillOpacity: 0.8,
            strokeWeight: 2,
            strokeColor: "#ffffff"
          }}
        />
      ))}
      {activeMarker && (
        <InfoWindow
          position={{ lat: activeMarker.lat, lng: activeMarker.lng }}
          onCloseClick={() => setActiveMarker(null)}
          options={{ pixelOffset: new window.google.maps.Size(0, -30) }}
        >
          <div className="p-1 max-w-xs">
            <h4 className="font-bold text-md mb-1">{activeMarker.title}</h4>
            <p className="text-sm text-muted-foreground mb-2">{activeMarker.description}</p>
             <Button asChild size="sm" variant="link" className="p-0 h-auto">
                <Link href="/updates">Tell me more</Link>
             </Button>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}

export default MapComponent;
