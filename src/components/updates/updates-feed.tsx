
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getCityUpdates, GetCityUpdatesOutput } from '@/ai/flows/get-city-updates';
import { getEventImage } from '@/ai/flows/get-event-image';
import { useToast } from "@/hooks/use-toast";
import Image from 'next/image';
import { ExternalLink, RefreshCw, Loader2, MapPin, Search } from 'lucide-react';
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { useLanguage } from '@/lib/i18n';
import { formatDistanceToNow } from 'date-fns';
import { Input } from '@/components/ui/input';

type Update = GetCityUpdatesOutput['updates'][0] & { 
    imageUrl?: string; 
    sourceHostname?: string;
    imageState?: 'loading' | 'loaded' | 'failed';
};

const REFRESH_INTERVAL = 25 * 60 * 1000; // 25 minutes

function UpdateSlide({ update, isActive }: { update: Update, isActive: boolean }) {
    const { t } = useLanguage();
    return (
        <div className="relative w-full h-full text-white overflow-hidden rounded-xl shadow-2xl flex flex-col justify-end">
             <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-10" />
            
            {update.imageUrl ? (
                <Image
                    src={update.imageUrl}
                    alt={update.title}
                    fill
                    sizes="100vw"
                    className="object-cover"
                    priority={isActive}
                />
            ) : (
                <div className="w-full h-full bg-secondary" />
            )}
            
            {isActive && update.imageState === 'loading' && (
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center z-20">
                    <Loader2 className="h-10 w-10 animate-spin text-white" />
                </div>
            )}

            <div className="relative z-20 p-6 md:p-8 space-y-4">
                <Card className="bg-black/40 border-white/20 backdrop-blur-md">
                    <CardHeader>
                        <div className="flex justify-between items-center text-sm text-white/80 mb-2">
                            <span>{update.category}</span>
                            <span>{formatDistanceToNow(new Date(update.timestamp), { addSuffix: true })}</span>
                        </div>
                        <CardTitle className="text-2xl md:text-3xl font-bold text-shadow-lg">{update.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <CardDescription className="text-white/90 text-base">{update.description}</CardDescription>
                         <Button asChild variant="link" className="text-accent p-0 mt-4">
                            <a href={update.sourceUrl} target="_blank" rel="noopener noreferrer">
                                {t('viewSource')} ({update.sourceHostname}) <ExternalLink className="ml-2 h-4 w-4" />
                            </a>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

export function UpdatesFeed() {
    const [updates, setUpdates] = useState<Update[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [statusMessage, setStatusMessage] = useState('Initializing...');
    const [api, setApi] = useState<CarouselApi>();
    const [current, setCurrent] = useState(0);
    const [localSearch, setLocalSearch] = useState('');

    const { toast } = useToast();
    const { t, languageName } = useLanguage();
    const searchParams = useSearchParams();
    const router = useRouter();

    const fetchUpdates = useCallback(async (params: { location?: string, coordinates?: { lat: number, lon: number } }) => {
        setIsLoading(true);
        setUpdates([]);
        setCurrent(0);
        const status = params.location ? `${t('fetchingUpdatesFor')} ${params.location}...` : t('fetchingUpdatesFor');
        setStatusMessage(status);

        try {
            const aiResponse = await getCityUpdates({ ...params, currentTime: new Date().toISOString(), language: languageName });
            
            if (aiResponse.updates && aiResponse.updates.length > 0) {
                const updatesWithHostnames: Update[] = aiResponse.updates.map(u => {
                    try {
                        const url = new URL(u.sourceUrl);
                        return { ...u, sourceHostname: url.hostname.replace('www.', '') };
                    } catch {
                        return { ...u, sourceHostname: u.sourceUrl };
                    }
                });
                setUpdates(updatesWithHostnames);
                localStorage.setItem('citysense_news_updates', JSON.stringify(updatesWithHostnames));
                // Pre-load first image
                if (updatesWithHostnames[0]) {
                     const firstUpdate = updatesWithHostnames[0];
                     setUpdates(prev => prev.map(u => u.id === firstUpdate.id ? { ...u, imageState: 'loading' } : u));
                     getEventImage({ title: firstUpdate.title, dataAiHint: firstUpdate.dataAiHint }).then(imageResponse => {
                        setUpdates(prev => prev.map(u => {
                            if (u.id === firstUpdate.id) {
                                return { ...u, imageUrl: imageResponse.imageUrl, imageState: imageResponse.imageUrl ? 'loaded' : 'failed' };
                            }
                            return u;
                        }));
                    });
                }
            } else {
                setStatusMessage(t('noUpdatesFound'));
                setUpdates([]);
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
        toast({ title: t('refreshingFeedTitle'), description: t('refreshingFeedDesc') });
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

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const query = localSearch.trim();
        if (query) {
            router.push(`/updates?q=${encodeURIComponent(query)}`);
        }
    };

    useEffect(() => {
        const queryFromUrl = searchParams.get('q');
        if (queryFromUrl) {
            setLocalSearch(queryFromUrl);
            fetchUpdates({ location: queryFromUrl });
        } else {
            setLocalSearch('');
            setStatusMessage(t('requestingLocation'));
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => fetchUpdates({
                        coordinates: { lat: position.coords.latitude, lon: position.coords.longitude },
                    }),
                    handleLocationError
                );
            } else {
                handleLocationError();
            }
        }

        const intervalId = setInterval(manualRefresh, REFRESH_INTERVAL);

        return () => clearInterval(intervalId);
    }, [searchParams, fetchUpdates, handleLocationError, manualRefresh, t]);

    useEffect(() => {
        if (!api) return;

        const onSelect = (api: CarouselApi) => {
            const newCurrent = api.selectedScrollSnap();
            setCurrent(newCurrent);
            const nextUpdate = updates[newCurrent];

            if (nextUpdate && !nextUpdate.imageState) {
                setUpdates(prev => prev.map(u => u.id === nextUpdate.id ? { ...u, imageState: 'loading' } : u));
                getEventImage({ title: nextUpdate.title, dataAiHint: nextUpdate.dataAiHint }).then(imageResponse => {
                    setUpdates(prev => prev.map(u => {
                        if (u.id === nextUpdate.id) {
                            return { ...u, imageUrl: imageResponse.imageUrl, imageState: imageResponse.imageUrl ? 'loaded' : 'failed' };
                        }
                        return u;
                    }));
                });
            }
        };

        api.on("select", onSelect);
        return () => {
            api.off("select", onSelect);
        };
    }, [api, updates]);
    
    const showStatus = isLoading && updates.length === 0;

    return (
        <div className="h-[calc(100vh-4rem)] bg-background text-foreground flex flex-col">
            <div className="p-4 border-b">
                <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                        placeholder={t("searchPlaceholder")}
                        className="pl-10"
                        value={localSearch}
                        onChange={(e) => setLocalSearch(e.target.value)}
                    />
                </form>
            </div>
            <div className="flex-1 p-4 relative">
                <div className="absolute top-6 right-6 z-30">
                    <Button type="button" variant="outline" size="icon" onClick={manualRefresh} aria-label="Refresh Feed">
                        <RefreshCw className="h-5 w-5"/>
                    </Button>
                </div>
                {showStatus ? (
                    <div className="flex flex-col items-center justify-center h-full">
                        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                        <p className="text-lg font-semibold">{statusMessage}</p>
                    </div>
                ) : updates.length > 0 ? (
                    <Carousel setApi={setApi} className="w-full h-full" orientation="vertical">
                        <CarouselContent className="-mt-0 h-full">
                            {updates.map((update, index) => (
                                <CarouselItem key={`${update.id}-${index}`} className="pt-0 basis-full">
                                    <UpdateSlide update={update} isActive={index === current} />
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                    </Carousel>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                        <MapPin className="h-12 w-12 text-muted-foreground mb-4" />
                        <p className="text-lg font-semibold">{t('noUpdatesFound')}</p>
                        <p className="text-sm text-muted-foreground">{statusMessage}</p>
                    </div>
                )}
            </div>
        </div>
    );
}
