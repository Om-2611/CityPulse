'use client';

import Image from 'next/image';
import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getCityUpdates, GetCityUpdatesOutput } from '@/ai/flows/get-city-updates';
import { Loader2 } from 'lucide-react';

const categoryColorMap: { [key: string]: "default" | "secondary" | "destructive" | "outline" } = {
    'Public Transport': 'default',
    'Environment': 'secondary',
    'Community Event': 'outline',
    'Infrastructure': 'default',
    'Other': 'secondary',
};

type Update = GetCityUpdatesOutput['updates'][0];

export function UpdatesFeed() {
  const [location, setLocation] = useState('Bengaluru');
  const [inputValue, setInputValue] = useState('Bengaluru');
  const [updates, setUpdates] = useState<Update[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUpdates = async (city: string) => {
    setIsLoading(true);
    setUpdates([]);
    try {
      const aiResponse = await getCityUpdates({
        location: city,
        currentTime: new Date().toISOString(),
      });
      setUpdates(aiResponse.updates || []);
    } catch (error) {
      console.error("Failed to fetch updates:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUpdates(location);
  }, [location]);

  const handleSearch = () => {
    if (inputValue.trim()) {
        setLocation(inputValue.trim());
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold font-headline">City Updates & News</h1>
        <p className="mt-2 text-lg text-muted-foreground">Stay informed about the latest happenings in your city.</p>
      </div>
      
      <div className="flex justify-center mb-8 gap-2 max-w-md mx-auto">
        <Input 
          type="text" 
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Enter a city name..."
          onKeyDown={(e) => { if (e.key === 'Enter') handleSearch() }}
        />
        <Button onClick={handleSearch} disabled={isLoading}>
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, index) => (
                <Card key={index} className="flex flex-col">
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
            <p className="col-span-full text-center text-muted-foreground">No updates available for {location}. Please try another city.</p>
          )}
        </div>
      )}
    </div>
  );
}
