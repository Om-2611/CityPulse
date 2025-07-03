
'use client';

import { useState, useEffect, FormEvent, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getCityUpdates, GetCityUpdatesOutput, GetCityUpdatesInput } from '@/ai/flows/get-city-updates';
import { useToast } from "@/hooks/use-toast";
import { summarizeEventReport, SummarizeEventReportOutput } from '@/ai/flows/summarize-event-report';
import { getEventImage } from '@/ai/flows/get-event-image';
import { Skeleton } from '@/components/ui/skeleton';
import { Lightbulb, CheckCircle, Search, MapPin, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from '@/components/ui/scroll-area';
import { useLanguage } from '@/lib/i18n';

type Update = GetCityUpdatesOutput['updates'][0] & { imageUrl?: string };

const categoryColorMap: { [key: string]: "default" | "secondary" | "destructive" | "outline" } = {
    'Traffic': 'destructive',
    'Civic Issue': 'secondary',
    'Public Transport': 'default',
    'Community Event': 'outline',
    'Weather Alert': 'default',
    'Other': 'secondary',
};

function UpdateDetailDialog({ update, isOpen, onOpenChange }: { update: Update | null, isOpen: boolean, onOpenChange: (open: boolean) => void }) {
    const [summary, setSummary] = useState<SummarizeEventReportOutput | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null | undefined>(null);
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();
    const { t, languageName } = useLanguage();

    useEffect(() => {
        if (isOpen && update) {
            const fetchDetails = async () => {
                setIsLoading(true);
                setSummary(null);
                setImageUrl(null);
                
                try {
                    const summaryPromise = summarizeEventReport({
                        reportText: update.description,
                        eventCategory: update.category,
                        location: update.title,
                        timestamp: update.timestamp,
                        language: languageName,
                    });

                    const imagePromise = getEventImage({
                        title: update.title,
                        dataAiHint: update.dataAiHint,
                    });

                    const [summaryData, imageData] = await Promise.all([summaryPromise, imagePromise]);

                    setSummary(summaryData);
                    setImageUrl(imageData.imageUrl);

                } catch (error) {
                    console.error("Failed to fetch event details:", error);
                    toast({
                        title: t('error'),
                        description: 'Could not fetch event details.',
                        variant: "destructive",
                    });
                } finally {
                    setIsLoading(false);
                }
            };
            fetchDetails();
        } else if (!isOpen) {
            setSummary(null);
            setImageUrl(null);
        }
    }, [isOpen, update, toast, t, languageName]);

    if (!update) return null;

    const placeholderImg = `https://placehold.co/800x600.png`;

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl p-0">
                <ScrollArea className="max-h-[90vh]">
                    <div className="relative h-72 w-full">
                        {isLoading ? (
                           <Skeleton className="w-full h-full rounded-t-lg" />
                        ) : (
                           <img
                                src={imageUrl || placeholderImg}
                                alt={update.title}
                                className="w-full h-full object-cover rounded-t-lg"
                                data-ai-hint={update.dataAiHint}
                            />
                        )}
                    </div>
                    <DialogHeader className="p-6">
                        <DialogTitle className="text-2xl">{update.title}</DialogTitle>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground pt-1">
                            <Badge variant={categoryColorMap[update.category] || 'default'}>{update.category}</Badge>
                            <span>{new Date(update.timestamp).toLocaleString()}</span>
                        </div>
                    </DialogHeader>
                    <div className="px-6 pb-6 space-y-6">
                        {isLoading && (
                            <div className="space-y-4">
                                <Skeleton className="h-24 w-full" />
                                <Skeleton className="h-20 w-full" />
                            </div>
                        )}
                        {summary && (
                            <>
                                <div>
                                    <h3 className="font-semibold text-lg mb-2 flex items-center"><Lightbulb className="w-5 h-5 mr-2 text-primary"/>{t('detailedSummary')}</h3>
                                    <p className="text-muted-foreground">{summary.summary}</p>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-lg mb-2 flex items-center"><CheckCircle className="w-5 h-5 mr-2 text-primary"/>{t('resolutionSteps')}</h3>
                                    <ul className="list-disc list-inside text-muted-foreground space-y-1">
                                        {summary.resolutionSteps.map((step, index) => <li key={index}>{step}</li>)}
                                    </ul>
                                </div>
                            </>
                        )}
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}

function UpdateCard({ update, onClick }: { update: Update, onClick: () => void }) {
    return (
        <Card onClick={onClick} className="w-full overflow-hidden cursor-pointer hover:shadow-xl transition-shadow duration-300 group">
            <div className="relative h-56 w-full">
                <img
                    src={`https://placehold.co/600x400.png`}
                    alt={update.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    data-ai-hint={update.dataAiHint}
                />
            </div>
            <CardContent className="p-4">
                <Badge variant={categoryColorMap[update.category] || 'default'} className="mb-2">{update.category}</Badge>
                <h3 className="font-bold text-lg leading-tight line-clamp-2">{update.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{new Date(update.timestamp).toLocaleDateString()}</p>
            </CardContent>
        </Card>
    );
}

interface UpdatesFeedProps {
  searchQueryParam?: string;
}

export function UpdatesFeed({ searchQueryParam }: UpdatesFeedProps) {
    const [updates, setUpdates] = useState<Update[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSearching, setIsSearching] = useState(false);
    const [statusMessage, setStatusMessage] = useState('Initializing...');
    const [searchQuery, setSearchQuery] = useState(searchQueryParam || '');
    const [selectedUpdate, setSelectedUpdate] = useState<Update | null>(null);
    const { toast } = useToast();
    const { t, languageName } = useLanguage();

    const fetchUpdates = useCallback(async (params: Omit<GetCityUpdatesInput, 'language'>, isSearch: boolean = false) => {
        if (isSearch) setIsSearching(true); else setIsLoading(true);
        setUpdates([]);
        const status = params.location ? `${t('fetchingUpdatesFor')} ${params.location}...` : t('fetchingUpdatesFor');
        setStatusMessage(status);
        try {
            const aiResponse = await getCityUpdates({...params, language: languageName});
            const newUpdates = aiResponse.updates || [];
            setUpdates(newUpdates);
            if (newUpdates.length === 0) {
              setStatusMessage(t('noUpdatesFound'));
            }
        } catch (error) {
            console.error("Failed to fetch updates:", error);
            const description = t('errorFetchUpdates');
            toast({ title: t('error'), description, variant: "destructive" });
            setStatusMessage(description);
        } finally {
            if (isSearch) setIsSearching(false); else setIsLoading(false);
        }
    }, [t, toast, languageName]);

    useEffect(() => {
        if (searchQueryParam) {
            setSearchQuery(searchQueryParam);
            fetchUpdates({ location: searchQueryParam, currentTime: new Date().toISOString() }, true);
        } else {
            setStatusMessage(t('requestingLocation'));
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        fetchUpdates({
                            coordinates: { lat: position.coords.latitude, lon: position.coords.longitude },
                            currentTime: new Date().toISOString(),
                        });
                    },
                    () => {
                        toast({ title: t('locationAccessDenied'), description: t('locationAccessDeniedDesc') });
                        setStatusMessage(t('locationAccessDeniedDesc'));
                        setIsLoading(false);
                    }
                );
            } else {
                toast({ title: t('geolocationNotSupported'), description: t('geolocationNotSupportedDesc') });
                setStatusMessage(t('geolocationNotSupportedDesc'));
                setIsLoading(false);
            }
        }
    }, [searchQueryParam, fetchUpdates, t, toast]);

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim().length < 3) {
            toast({ title: t('invalidSearch'), description: t('invalidSearchDesc'), variant: "destructive" });
            return;
        }
        fetchUpdates({ location: searchQuery, currentTime: new Date().toISOString() }, true);
    };

    const handleCardClick = (update: Update) => {
        setSelectedUpdate(update);
    };

    const handleDialogClose = () => {
        setSelectedUpdate(null);
    };

    const showStatus = isLoading || updates.length === 0;

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)]">
            <div className="p-4 border-b bg-card z-10">
                <form onSubmit={handleSearch} className="flex gap-2 items-center">
                    <div className="relative w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input
                            placeholder={t('searchCityPlaceholder')}
                            className="pl-10"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            disabled={isSearching}
                        />
                    </div>
                    <Button type="submit" disabled={isSearching}>
                        {isSearching ? <Loader2 className="animate-spin" /> : t('search')}
                    </Button>
                </form>
            </div>
            <div className="flex-1 overflow-y-auto bg-muted/20 p-4 sm:p-6 md:p-8">
                {showStatus ? (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                        {isLoading ? (
                            <>
                                <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                                <p className="text-lg font-semibold text-muted-foreground">{statusMessage}</p>
                            </>
                        ) : (
                            <>
                                <MapPin className="h-12 w-12 text-primary mb-4" />
                                <p className="text-lg font-semibold text-muted-foreground">{statusMessage}</p>
                            </>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {updates.map((update) => (
                            <UpdateCard key={update.id} update={update} onClick={() => handleCardClick(update)} />
                        ))}
                    </div>
                )}
            </div>
            <UpdateDetailDialog update={selectedUpdate} isOpen={!!selectedUpdate} onOpenChange={handleDialogClose} />
        </div>
    );
}
