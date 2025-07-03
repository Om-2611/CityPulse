'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getCityUpdates, GetCityUpdatesOutput } from '@/ai/flows/get-city-updates';
import { getEventImage } from '@/ai/flows/get-event-image';
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, Loader2, ExternalLink, RefreshCw, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/lib/i18n';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { formatDistanceToNow } from 'date-fns';
import { Input } from '@/components/ui/input';

type Update = GetCityUpdatesOutput['updates'][0] & { imageUrl?: string; sourceHostname?: string };

const categoryColorMap: { [key: string]: "default" | "secondary" | "destructive" | "outline" } = {
    'Traffic': 'destructive',
    'Civic Issue': 'secondary',
    'Public Transport': 'default',
    'Community Event': 'outline',
    'Weather Alert': 'default',
    'Other': 'secondary',
};

const REFRESH_INTERVAL = 25 * 60 * 1000; // 25 minutes

function UpdateSlide({ update }: { update: Update }) {
    const [isImageLoading, setIsImageLoading] = useState(!update.imageUrl);

    useEffect(() => {
        if (update.imageUrl) {
            setIsImageLoading(false);
        }
    }, [update.imageUrl]);

    const placeholderImg = `https://placehold.co/1200x800.png`;

    return (
        <a href={update.sourceUrl} target="_blank" rel="noopener noreferrer" className="block h-full w-full group focus:outline-none focus:ring-4 focus:ring-primary/50 rounded-lg">
            <Card className="h-full w-full overflow-hidden flex flex-col justify-end text-white relative border-none">
                {isImageLoading && <Skeleton className="absolute inset-0 z-0" />}
                <img
                    src={update.imageUrl || placeholderImg}
                    alt={update.title}
                    data-ai-hint={update.dataAiHint}
                    className={`absolute inset-0 z-0 w-full h-full object-cover transition-all duration-500 ease-in-out group-hover:scale-105 ${isImageLoading ? 'opacity-0' : 'opacity-100'}`}
                    onLoad={() => setIsImageLoading(false)}
                    onError={() => setIsImageLoading(false)}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-10"></div>
                
                <CardContent className="relative z-20 p-6 md:p-8 space-y-3">
                    <div className="flex justify-between items-center">
                        <Badge variant={categoryColorMap[update.category] || 'default'} className="text-sm">{update.category}</Badge>
                        <div className="flex items-center gap-2 text-xs font-semibold bg-black/30 backdrop-blur-sm px-2 py-1 rounded-full">
                            {update.sourceHostname} <ExternalLink className="w-3 h-3"/>
                        </div>
                    </div>
                    <h3 className="font-bold text-2xl md:text-3xl leading-tight text-shadow-lg line-clamp-3">{update.title}</h3>
                    <p className="text-sm text-white/80 line-clamp-2">{update.description}</p>
                    <p className="text-xs text-white/60">{formatDistanceToNow(new Date(update.timestamp), { addSuffix: true })}</p>
                </CardContent>
            </Card>
        </a>
    );
}

export function UpdatesFeed() {
    const [updates, setUpdates] = useState<Update[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [statusMessage, setStatusMessage] = useState('Initializing...');
    const [searchQuery, setSearchQuery] = useState('');
    const { toast } = useToast();
    const { t, languageName } = useLanguage();
    const searchParams = useSearchParams();
    const router = useRouter();

    const fetchUpdates = useCallback(async (params: { location?: string, coordinates?: { lat: number, lon: number } }) => {
        setIsLoading(true);
        setUpdates([]);
        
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
            
            const imagePromises = updatesWithHostnames.map(update => 
                getEventImage({ title: update.title, dataAiHint: update.dataAiHint })
            );

            const imageResults = await Promise.all(imagePromises);

            setUpdates(prevUpdates => prevUpdates.map((update, index) => ({
                ...update,
                imageUrl: imageResults[index]?.imageUrl
            })));

        } catch (error) {
            console.error("Failed to fetch updates:", error);
            const description = t('errorFetchUpdates');
            toast({ title: t('error'), description, variant: "destructive" });
            setStatusMessage(description);
        } finally {
            setIsLoading(false);
        }
    }, [t, toast, languageName]);

    const handleSearchSubmit = useCallback((e: React.FormEvent) => {
        e.preventDefault();
        const trimmedQuery = searchQuery.trim();
        if (trimmedQuery) {
            router.push(`/updates?q=${encodeURIComponent(trimmedQuery)}`);
        } else {
            toast({
                title: t('invalidSearch'),
                description: t('invalidSearchDesc'),
                variant: 'destructive'
            });
        }
    }, [searchQuery, router, t, toast]);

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
            setSearchQuery(queryFromUrl);
            fetchUpdates({ location: queryFromUrl });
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

        const intervalId = setInterval(manualRefresh, REFRESH_INTERVAL);

        return () => clearInterval(intervalId);
    }, [searchParams, fetchUpdates, handleLocationError, manualRefresh, t]);


    const showStatus = isLoading || updates.length === 0;

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] bg-black">
            <div className="p-4 bg-black/70 border-b border-white/10 shadow-lg z-10">
                <form onSubmit={handleSearchSubmit} className="flex gap-2 max-w-lg mx-auto">
                    <Input
                        placeholder={t('searchCityPlaceholder')}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:bg-white/20 focus:ring-primary"
                    />
                    <Button type="submit" variant="outline" size="icon" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                        <Search className="h-5 w-5" />
                        <span className="sr-only">{t('search')}</span>
                    </Button>
                </form>
            </div>
            <div className="flex-1 relative p-2 md:p-4 overflow-hidden">
                {showStatus ? (
                    <div className="flex flex-col items-center justify-center h-full text-center text-white">
                        {isLoading ? (
                            <>
                                <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                                <p className="text-lg font-semibold text-muted-foreground">{statusMessage}</p>
                            </>
                        ) : (
                            <>
                                <MapPin className="h-12 w-12 text-primary mb-4" />
                                <p className="text-lg font-semibold text-muted-foreground">{statusMessage}</p>
                                <Button onClick={manualRefresh} className="mt-4">
                                    <RefreshCw className="mr-2 h-4 w-4" />
                                    Try Again
                                </Button>
                            </>
                        )}
                    </div>
                ) : (
                    <Carousel 
                        opts={{
                            align: "start",
                            loop: true,
                        }}
                        orientation="vertical"
                        className="w-full h-full"
                    >
                        <CarouselContent className="h-full -mt-0">
                            {updates.map((update) => (
                                <CarouselItem key={update.id} className="pt-0 p-2 md:p-4">
                                    <UpdateSlide update={update} />
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                        <div className="absolute bottom-6 right-6 md:bottom-10 md:right-10 z-30 flex flex-col gap-2">
                            <CarouselPrevious className="static translate-y-0 -rotate-90" />
                            <CarouselNext className="static translate-y-0 -rotate-90" />
                        </div>
                        <Button variant="outline" size="icon" onClick={manualRefresh} className="absolute top-6 right-6 z-30 bg-black/30 backdrop-blur-sm text-white border-white/50 hover:bg-white/20">
                            <RefreshCw className="h-5 w-5"/>
                            <span className="sr-only">Refresh Feed</span>
                        </Button>
                    </Carousel>
                )}
            </div>
        </div>
    );
}
