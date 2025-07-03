
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { getCityUpdates, GetCityUpdatesOutput } from '@/ai/flows/get-city-updates';
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, ExternalLink, RefreshCw, Newspaper } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/lib/i18n';
import { formatDistanceToNow } from 'date-fns';
import MapComponent, { MapMarker } from '@/components/common/map';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

type Update = GetCityUpdatesOutput['updates'][0] & { sourceHostname?: string };

const categoryColorMap: { [key: string]: "default" | "secondary" | "destructive" | "outline" } = {
    'Traffic': 'destructive',
    'Civic Issue': 'secondary',
    'Public Transport': 'default',
    'Community Event': 'outline',
    'Weather Alert': 'default',
    'Other': 'secondary',
};

const REFRESH_INTERVAL = 25 * 60 * 1000; // 25 minutes

function UpdateListItem({ update, isActive, onClick }: { update: Update, isActive: boolean, onClick: () => void }) {
    return (
        <div
            onClick={onClick}
            className={cn(
                "p-4 border-b border-border cursor-pointer hover:bg-muted/50 transition-colors",
                isActive && "bg-muted"
            )}
        >
            <div className="flex justify-between items-start">
                <Badge variant={categoryColorMap[update.category] || 'default'}>{update.category}</Badge>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {formatDistanceToNow(new Date(update.timestamp), { addSuffix: true })}
                </span>
            </div>
            <h4 className="font-semibold mt-2">{update.title}</h4>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{update.description}</p>
        </div>
    )
}


export function UpdatesFeed() {
    const [updates, setUpdates] = useState<Update[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [statusMessage, setStatusMessage] = useState('Initializing...');
    const [activeUpdateId, setActiveUpdateId] = useState<string | null>(null);
    const [mapCenter, setMapCenter] = useState({ lat: 12.9716, lng: 77.5946 }); // Default to Bengaluru
    
    const { toast } = useToast();
    const { t, languageName } = useLanguage();
    const searchParams = useSearchParams();
    const router = useRouter();
    const listItemRefs = useRef<Map<string, HTMLDivElement | null>>(new Map());


    const fetchUpdates = useCallback(async (params: { location?: string, coordinates?: { lat: number, lon: number } }) => {
        setIsLoading(true);
        setUpdates([]);
        setActiveUpdateId(null);
        
        const status = params.location ? `${t('fetchingUpdatesFor')} ${params.location}...` : t('fetchingUpdatesFor');
        setStatusMessage(status);
        try {
            const aiResponse = await getCityUpdates({ ...params, currentTime: new Date().toISOString(), language: languageName });
            const newUpdates = aiResponse.updates || [];

            if (newUpdates.length === 0) {
              setStatusMessage(t('noUpdatesFound'));
              setUpdates([]);
              return;
            }

            const updatesWithHostnames: Update[] = newUpdates.map(u => {
                try {
                    const url = new URL(u.sourceUrl);
                    return { ...u, sourceHostname: url.hostname.replace('www.', '') };
                } catch {
                    return { ...u, sourceHostname: u.sourceUrl };
                }
            });
            
            setUpdates(updatesWithHostnames);
            if (updatesWithHostnames.length > 0) {
                const firstUpdate = updatesWithHostnames[0];
                setMapCenter({ lat: firstUpdate.coordinates.lat, lng: firstUpdate.coordinates.lon });
                setActiveUpdateId(firstUpdate.id);
            }

        } catch (error) {
            console.error("Failed to fetch updates:", error);
            const description = t('errorFetchUpdates');
            toast({ title: t('error'), description, variant: "destructive" });
            setStatusMessage(description);
        } finally {
            setIsLoading(false);
        }
    }, [t, toast, languageName]);

    const handleLocationError = useCallback(() => {
        toast({ title: t('locationAccessDenied'), description: t('showingDefault') });
        fetchUpdates({ location: 'Bengaluru' });
    }, [toast, t, fetchUpdates]);

    const manualRefresh = useCallback(() => {
        toast({ title: "Refreshing feed...", description: "Fetching the latest updates for you." });
        const query = searchParams.get('q');
        if (query) {
            fetchUpdates({ location: query });
        } else {
            setStatusMessage(t('requestingLocation'));
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        fetchUpdates({
                            coordinates: { lat: position.coords.latitude, lon: position.coords.longitude },
                        });
                    },
                    handleLocationError
                );
            } else {
                 handleLocationError();
            }
        }
    }, [searchParams, fetchUpdates, handleLocationError, t, toast]);


    useEffect(() => {
        const queryFromUrl = searchParams.get('q');
        if (queryFromUrl) {
            fetchUpdates({ location: queryFromUrl });
        } else {
            setStatusMessage(t('requestingLocation'));
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        const coords = { lat: position.coords.latitude, lon: position.coords.longitude };
                        setMapCenter(coords);
                        fetchUpdates({ coordinates: coords });
                    },
                    handleLocationError
                );
            } else {
                handleLocationError();
            }
        }

        const intervalId = setInterval(manualRefresh, REFRESH_INTERVAL);

        return () => clearInterval(intervalId);
    }, [searchParams, fetchUpdates, handleLocationError, manualRefresh, t]);

    const mapMarkers: MapMarker[] = updates.map(u => ({
        id: u.id,
        lat: u.coordinates.lat,
        lng: u.coordinates.lon,
        title: u.title,
    }));

    const activeUpdate = updates.find(u => u.id === activeUpdateId);

    const handleMarkerClick = (markerId: string) => {
        setActiveUpdateId(markerId);
        const ref = listItemRefs.current.get(markerId);
        ref?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    const handleListItemClick = (updateId: string) => {
        setActiveUpdateId(updateId);
        const update = updates.find(u => u.id === updateId);
        if (update) {
            setMapCenter({ lat: update.coordinates.lat, lng: update.coordinates.lon });
        }
    };

    const showStatus = isLoading && updates.length === 0;

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] bg-background text-foreground">
             <div className="p-4 flex justify-between items-center border-b border-border shadow-sm z-10">
                <div>
                    <h1 className="text-xl font-bold">Live City Updates</h1>
                    <p className="text-sm text-muted-foreground">{searchParams.get('q') || 'Your Current Location'}</p>
                </div>
                <Button type="button" variant="outline" size="icon" onClick={manualRefresh} aria-label="Refresh Feed">
                    <RefreshCw className="h-5 w-5"/>
                </Button>
            </div>
            
            <div className="grid md:grid-cols-[400px_1fr] flex-1 overflow-hidden">
                {/* Left Panel: News List */}
                <div className="h-full flex flex-col border-r border-border">
                    <div className="p-4 border-b border-border">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                           <Newspaper className="h-5 w-5 text-primary"/>
                           {t('updates')}
                        </h2>
                        {!isLoading && <p className="text-sm text-muted-foreground">{t('showingUpdates', { count: updates.length })}</p>}
                    </div>

                    <ScrollArea className="flex-1">
                        {showStatus ? (
                            <div className="p-4 space-y-4">
                                {[...Array(10)].map((_, i) => (
                                    <div key={i} className="space-y-2 p-4">
                                        <Skeleton className="h-4 w-1/4" />
                                        <Skeleton className="h-5 w-3/4" />
                                        <Skeleton className="h-10 w-full" />
                                    </div>
                                ))}
                            </div>
                        ) : updates.length > 0 ? (
                           <div className="divide-y divide-border">
                                {updates.map(update => (
                                    <div key={update.id} ref={(el) => listItemRefs.current.set(update.id, el)}>
                                        <UpdateListItem 
                                            update={update} 
                                            isActive={update.id === activeUpdateId}
                                            onClick={() => handleListItemClick(update.id)}
                                        />
                                    </div>
                                ))}
                            </div>
                        ) : (
                           <div className="flex flex-col items-center justify-center h-full text-center p-8">
                                <MapPin className="h-12 w-12 text-muted-foreground mb-4" />
                                <p className="text-lg font-semibold">{t('noUpdatesFound')}</p>
                                <p className="text-sm text-muted-foreground">{statusMessage}</p>
                            </div>
                        )}
                    </ScrollArea>
                </div>

                {/* Right Panel: Map */}
                <div className="h-full relative hidden md:block">
                     <MapComponent
                        center={mapCenter}
                        markers={mapMarkers}
                        activeMarkerId={activeUpdateId}
                        onMarkerClick={handleMarkerClick}
                        onInfoWindowClose={() => setActiveUpdateId(null)}
                    >
                        {activeUpdate && (
                            <div className="p-1 max-w-sm space-y-1">
                                <Badge variant={categoryColorMap[activeUpdate.category] || 'default'}>{activeUpdate.category}</Badge>
                                <h3 className="font-bold text-base">{activeUpdate.title}</h3>
                                <p className="text-sm text-muted-foreground">{activeUpdate.description}</p>
                                <p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(activeUpdate.timestamp), { addSuffix: true })}</p>
                                <Button asChild variant="link" size="sm" className="p-0 h-auto text-primary">
                                    <a href={activeUpdate.sourceUrl} target="_blank" rel="noopener noreferrer">
                                        {t('viewSource', {hostname: activeUpdate.sourceHostname})} <ExternalLink className="ml-1 h-3 w-3" />
                                    </a>
                                </Button>
                            </div>
                        )}
                    </MapComponent>
                </div>
            </div>
        </div>
    );
}
