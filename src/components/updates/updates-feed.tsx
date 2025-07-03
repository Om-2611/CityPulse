'use client';

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getCityUpdates, GetCityUpdatesOutput } from '@/ai/flows/get-city-updates';
import { useToast } from "@/hooks/use-toast";
import { summarizeEventReport, SummarizeEventReportOutput } from '@/ai/flows/summarize-event-report';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, CheckCircle, Lightbulb, MapPin } from 'lucide-react';
import MapComponent from '@/components/common/map';
import { cn } from '@/lib/utils';

const categoryColorMap: { [key: string]: "default" | "secondary" | "destructive" | "outline" } = {
    'Public Transport': 'default',
    'Environment': 'secondary',
    'Community Event': 'outline',
    'Infrastructure': 'default',
    'Other': 'secondary',
};

type Update = GetCityUpdatesOutput['updates'][0];

function UpdateCard({ update, isSelected, onClick }: { update: Update, isSelected: boolean, onClick: () => void }) {
    return (
        <div
            onClick={onClick}
            className={cn(
                "p-4 border-b cursor-pointer hover:bg-muted/50",
                isSelected ? "bg-muted border-l-4 border-primary" : "border-l-4 border-transparent"
            )}
        >
            <div className="flex justify-between items-center mb-1">
                <Badge variant={categoryColorMap[update.category] || 'default'} className="text-xs">{update.category}</Badge>
                <p className="text-xs text-muted-foreground">{new Date(update.timestamp).toLocaleDateString()}</p>
            </div>
            <h3 className="font-semibold">{update.title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2">{update.description}</p>
        </div>
    );
}

function InfoWindowContent({ update, summary, isLoading }: { update: Update, summary: SummarizeEventReportOutput | null, isLoading: boolean }) {
    if (isLoading) {
        return (
            <div className="space-y-4 py-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-16 w-full" />
            </div>
        );
    }

    if (!summary) {
        return <div>Details not available.</div>;
    }

    return (
        <div className="space-y-3">
            <div className="space-y-1">
                <h3 className="font-bold text-lg">{update.title}</h3>
                <p className="text-sm text-muted-foreground">{update.category} - {new Date(update.timestamp).toLocaleString()}</p>
            </div>
            <div>
              <h4 className="font-semibold text-base mb-1 flex items-center"><Lightbulb className="w-4 h-4 mr-2 text-primary"/>AI Summary</h4>
              <p className="text-sm text-muted-foreground">{summary.summary}</p>
            </div>
            <div>
              <h4 className="font-semibold text-base mb-1 flex items-center"><AlertCircle className="w-4 h-4 mr-2 text-primary"/>Key Facts</h4>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                {summary.keyFacts.map((fact, index) => <li key={index}>{fact}</li>)}
              </ul>
            </div>
        </div>
    );
}

export function UpdatesFeed() {
  const [displayLocation, setDisplayLocation] = useState<string | null>(null);
  const [updates, setUpdates] = useState<Update[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUpdate, setSelectedUpdate] = useState<Update | null>(null);
  const [summary, setSummary] = useState<SummarizeEventReportOutput | null>(null);
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  const { toast } = useToast();

  const handleSelectUpdate = async (update: Update | null) => {
    if (!update || selectedUpdate?.id === update.id) {
        setSelectedUpdate(null);
        setSummary(null);
        return;
    }

    setSelectedUpdate(update);
    setIsSummaryLoading(true);
    setSummary(null);

    try {
        const summaryData = await summarizeEventReport({
            reportText: update.description,
            eventCategory: update.category,
            location: update.title,
            timestamp: update.timestamp,
        });
        setSummary(summaryData);
    } catch (error) {
        console.error("Failed to fetch event summary:", error);
        toast({
            title: "Error",
            description: "Could not fetch event summary.",
            variant: "destructive",
        });
    } finally {
        setIsSummaryLoading(false);
    }
  };

  useEffect(() => {
    const fetchUpdates = async (params: any) => {
      setIsLoading(true);
      setUpdates([]);
      try {
        const aiResponse = await getCityUpdates(params);
        setUpdates(aiResponse.updates || []);
      } catch (error) {
        console.error("Failed to fetch updates:", error);
        toast({
          title: "Error",
          description: "Could not fetch news updates. Please try again later.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setDisplayLocation('your current location');
          fetchUpdates({
            coordinates: { lat: position.coords.latitude, lon: position.coords.longitude },
            currentTime: new Date().toISOString(),
          });
        },
        () => {
          toast({ title: "Location Access Denied", description: "Showing default updates for Bengaluru." });
          setDisplayLocation('Bengaluru');
          fetchUpdates({ location: 'Bengaluru', currentTime: new Date().toISOString() });
        }
      );
    } else {
        toast({ title: "Geolocation Not Supported", description: "Showing default updates for Bengaluru." });
        setDisplayLocation('Bengaluru');
        fetchUpdates({ location: 'Bengaluru', currentTime: new Date().toISOString() });
    }
  }, [toast]);

  const mapCenter = updates.length > 0
    ? { lat: updates[0].coordinates.lat, lng: updates[0].coordinates.lon }
    : { lat: 12.9716, lng: 77.5946 }; // Default to Bengaluru

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
        <div className="p-4 border-b">
            <h1 className="text-2xl font-bold font-headline">City Events Search</h1>
            <p className="text-muted-foreground">
              {isLoading ? 'Fetching events...' : `Showing events for ${displayLocation || 'your city'}.`}
            </p>
        </div>
        <div className="flex flex-1 overflow-hidden">
            {/* Left Panel: Updates List */}
            <div className="w-full md:w-1/2 lg:w-1/3 border-r overflow-y-auto">
                {isLoading ? (
                    <div className="p-4 space-y-4">
                        {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
                    </div>
                ) : (
                    updates.length > 0 ? (
                        updates.map((update) => (
                            <UpdateCard
                                key={update.id}
                                update={update}
                                isSelected={selectedUpdate?.id === update.id}
                                onClick={() => handleSelectUpdate(update)}
                            />
                        ))
                    ) : (
                       <div className="p-4 text-center text-muted-foreground">No updates available.</div>
                    )
                )}
            </div>

            {/* Right Panel: Map */}
            <div className="hidden md:block md:w-1/2 lg:w-2/3">
                <MapComponent
                    center={mapCenter}
                    markers={updates.map(u => ({
                        id: u.id,
                        lat: u.coordinates.lat,
                        lng: u.coordinates.lon,
                        title: u.title,
                    }))}
                    activeMarkerId={selectedUpdate?.id || null}
                    onMarkerClick={(markerId) => {
                        const update = updates.find(u => u.id === markerId);
                        if (update) handleSelectUpdate(update);
                    }}
                    onInfoWindowClose={() => handleSelectUpdate(null)}
                >
                    {selectedUpdate && (
                        <InfoWindowContent 
                            update={selectedUpdate}
                            summary={summary}
                            isLoading={isSummaryLoading}
                        />
                    )}
                </MapComponent>
            </div>
        </div>
    </div>
  );
}
