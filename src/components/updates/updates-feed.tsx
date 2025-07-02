'use client';

import Image from 'next/image';
import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getCityUpdates, GetCityUpdatesOutput, GetCityUpdatesInput } from '@/ai/flows/get-city-updates';
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { summarizeEventReport, SummarizeEventReportOutput } from '@/ai/flows/summarize-event-report';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, CheckCircle, Lightbulb } from 'lucide-react';
import MapComponent from '@/components/common/map';

const categoryColorMap: { [key: string]: "default" | "secondary" | "destructive" | "outline" } = {
    'Public Transport': 'default',
    'Environment': 'secondary',
    'Community Event': 'outline',
    'Infrastructure': 'default',
    'Other': 'secondary',
};

type Update = GetCityUpdatesOutput['updates'][0];

function UpdateDetail({ update }: { update: Update }) {
  const [details, setDetails] = useState<SummarizeEventReportOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (!update) return;

    const fetchDetails = async () => {
      setIsLoading(true);
      try {
        const summary = await summarizeEventReport({
          reportText: update.description,
          eventCategory: update.category,
          location: update.title, // Use title for location context
          timestamp: update.timestamp,
        });
        setDetails(summary);
      } catch (error) {
        console.error("Failed to fetch event details:", error);
        toast({
          title: "Error",
          description: "Could not fetch event details.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetails();
  }, [update, toast]);

  if (!update) return null;

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-2xl">{update.title}</DialogTitle>
        <DialogDescription>
          {update.category} - {new Date(update.timestamp).toLocaleString()}
        </DialogDescription>
      </DialogHeader>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4 max-h-[70vh] overflow-y-auto pr-4">
        <div className="space-y-4">
          <Image
            src={update.imageUrl || `https://placehold.co/600x400.png`}
            alt={update.title}
            width={600}
            height={400}
            className="w-full object-cover rounded-lg"
            data-ai-hint={update.dataAiHint}
          />
          <div>
            <h3 className="font-semibold text-lg mb-2">Location</h3>
            <div className="aspect-video bg-muted rounded-lg">
              {update.coordinates ? (
                <MapComponent center={{ lat: update.coordinates.lat, lng: update.coordinates.lon }} />
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  Map data not available.
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="space-y-4">
          {isLoading ? (
            <div className="space-y-6">
                <div>
                    <Skeleton className="h-6 w-1/3 mb-2" />
                    <Skeleton className="h-20 w-full" />
                </div>
                 <div>
                    <Skeleton className="h-6 w-1/3 mb-2" />
                    <Skeleton className="h-16 w-full" />
                </div>
                <div>
                    <Skeleton className="h-6 w-1/3 mb-2" />
                    <Skeleton className="h-12 w-full" />
                </div>
            </div>
          ) : (
            details && (
              <>
                <div>
                  <h4 className="font-semibold text-lg mb-2 flex items-center"><Lightbulb className="w-5 h-5 mr-2 text-primary"/>AI Summary</h4>
                  <p className="text-sm text-muted-foreground">{details.summary}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-lg mb-2 flex items-center"><AlertCircle className="w-5 h-5 mr-2 text-primary"/>Key Facts</h4>
                  <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                    {details.keyFacts.map((fact, index) => <li key={index}>{fact}</li>)}
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-lg mb-2 flex items-center"><CheckCircle className="w-5 h-5 mr-2 text-primary"/>Suggested Actions</h4>
                  <div className="flex flex-wrap gap-2">
                    {details.availableActions.map((action, index) => <Badge key={index} variant="secondary">{action}</Badge>)}
                  </div>
                </div>
              </>
            )
          )}
        </div>
      </div>
    </>
  );
}


export function UpdatesFeed() {
  const [displayLocation, setDisplayLocation] = useState<string | null>(null);
  const [updates, setUpdates] = useState<Update[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUpdate, setSelectedUpdate] = useState<Update | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchUpdates = async (params: GetCityUpdatesInput) => {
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
            coordinates: {
              lat: position.coords.latitude,
              lon: position.coords.longitude,
            },
            currentTime: new Date().toISOString(),
          });
        },
        () => {
          toast({
            title: "Location Access Denied",
            description: "Showing default updates for Bengaluru.",
          });
          setDisplayLocation('Bengaluru');
          fetchUpdates({
            location: 'Bengaluru',
            currentTime: new Date().toISOString(),
          });
        }
      );
    } else {
        toast({
            title: "Geolocation Not Supported",
            description: "Showing default updates for Bengaluru.",
        });
        setDisplayLocation('Bengaluru');
        fetchUpdates({
            location: 'Bengaluru',
            currentTime: new Date().toISOString(),
        });
    }
  }, [toast]);

  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold font-headline">City Updates & News</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          {isLoading ? 'Fetching news...' : `Showing updates for ${displayLocation || 'your city'}.`}
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 8 }).map((_, index) => (
                <Card key={index} className="flex flex-col animate-pulse">
                    <div className="w-full bg-muted aspect-[16/10]"></div>
                    <CardHeader>
                        <div className="h-5 w-1/4 bg-muted rounded"></div>
                        <div className="h-6 w-3/4 bg-muted rounded mt-2"></div>
                    </CardHeader>
                    <CardContent>
                        <div className="h-4 w-full bg-muted rounded"></div>
                        <div className="h-4 w-5/6 bg-muted rounded mt-2"></div>
                    </CardContent>
                </Card>
            ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {updates.length > 0 ? (
            updates.map((update) => (
              <Card 
                key={update.id} 
                className="hover:shadow-lg transition-shadow overflow-hidden flex flex-col cursor-pointer"
                onClick={() => setSelectedUpdate(update)}
              >
                <Image 
                  src={update.imageUrl || `https://placehold.co/400x250.png`} 
                  alt={update.title} 
                  width={400} 
                  height={250} 
                  className="w-full object-cover aspect-[16/10]" 
                  data-ai-hint={update.dataAiHint} 
                />
                <CardHeader>
                  <div className="flex justify-between items-center mb-2">
                     <Badge variant={categoryColorMap[update.category] || 'default'}>{update.category}</Badge>
                     <CardDescription>{new Date(update.timestamp).toLocaleDateString()}</CardDescription>
                  </div>
                  <CardTitle>{update.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-muted-foreground text-sm">{update.description}</p>
                </CardContent>
              </Card>
            ))
          ) : (
            <p className="col-span-full text-center text-muted-foreground">No updates available for {displayLocation}. Please try again later.</p>
          )}
        </div>
      )}

      <Dialog open={!!selectedUpdate} onOpenChange={(isOpen) => !isOpen && setSelectedUpdate(null)}>
        <DialogContent className="max-w-3xl">
          {selectedUpdate && <UpdateDetail update={selectedUpdate} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
