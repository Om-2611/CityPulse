
'use client';

import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
import { Skeleton } from '@/components/ui/skeleton';
import { categoryConfig } from '@/lib/config';

const containerStyle = {
  width: '100%',
  height: '100%',
};

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  category: string;
}

interface MapProps {
  center: {
    lat: number;
    lng: number;
  };
  markers: MapMarker[];
  activeMarkerId: string | null;
  onMarkerClick: (markerId: string) => void;
  onInfoWindowClose: () => void;
  children?: React.ReactNode;
}

function MapComponent({ center, markers, activeMarkerId, onMarkerClick, onInfoWindowClose, children }: MapProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey || apiKey === "YOUR_API_KEY_HERE") {
    return (
      <div className="flex flex-col items-center justify-center h-full text-sm text-destructive-foreground bg-destructive/80 rounded-lg p-4 text-center space-y-2">
        <p className="font-bold">Map Configuration Error</p>
        <p>Google Maps API key is missing. Please add your key to the .env file.</p>
      </div>
    );
  }

  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: apiKey,
  });

  const activeMarker = activeMarkerId ? markers.find(m => m.id === activeMarkerId) : null;

  if (loadError) {
    const isBillingError = loadError.message.includes('BillingNotEnabledMapError');
    const errorMessage = isBillingError
      ? "Google Maps billing is not enabled for this project. Please enable it in your Google Cloud Console."
      : "The map could not be loaded. Please check if your API key is correct and has the necessary permissions.";
    
    return (
        <div className="flex flex-col items-center justify-center h-full text-sm text-destructive-foreground bg-destructive/80 rounded-lg p-4 text-center space-y-2">
            <p className="font-bold">Map Error</p>
            <p>{errorMessage}</p>
        </div>
    );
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
      {markers.map((marker) => {
        const markerColor = categoryConfig[marker.category as keyof typeof categoryConfig]?.color || categoryConfig['Other'].color;
        
        return (
            <Marker
            key={marker.id}
            position={{ lat: marker.lat, lng: marker.lng }}
            onClick={() => onMarkerClick(marker.id)}
            icon={{
                path: window.google.maps.SymbolPath.CIRCLE,
                scale: activeMarker?.id === marker.id ? 10 : 7,
                fillColor: activeMarker?.id === marker.id ? "hsl(var(--primary))" : markerColor,
                fillOpacity: 0.9,
                strokeWeight: 2,
                strokeColor: "#ffffff"
            }}
            />
        )
      })}
      {activeMarker && (
        <InfoWindow
          position={{ lat: activeMarker.lat, lng: activeMarker.lng }}
          onCloseClick={onInfoWindowClose}
          options={{ pixelOffset: new window.google.maps.Size(0, -35) }}
        >
          <div className="p-1 max-w-sm">
            {children}
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}

export default MapComponent;
