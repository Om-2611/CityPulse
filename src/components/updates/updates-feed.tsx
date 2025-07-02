'use client';

import Image from 'next/image';
import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getCityUpdates, GetCityUpdatesOutput, GetCityUpdatesInput } from '@/ai/flows/get-city-updates';
import { useToast } from "@/hooks/use-toast";

const categoryColorMap: { [key: string]: "default" | "secondary" | "destructive" | "outline" } = {
    'Public Transport': 'default',
    'Environment': 'secondary',
    'Community Event': 'outline',
    'Infrastructure': 'default',
    'Other': 'secondary',
};

type Update = GetCityUpdatesOutput['updates'][0];

export function UpdatesFeed() {
  const [displayLocation, setDisplayLocation] = useState<string | null>(null);
  const [updates, setUpdates] = useState<Update[]>([]);
  const [isLoading, setIsLoading] = useState(true);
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
            {Array.from({ length: 3 }).map((_, index) => (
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
              <Card key={update.id} className="hover:shadow-lg transition-shadow overflow-hidden flex flex-col">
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
    </div>
  );
}
