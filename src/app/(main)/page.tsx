'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { getCityUpdates, GetCityUpdatesOutput } from '@/ai/flows/get-city-updates';
import { useToast } from "@/hooks/use-toast";
import MapComponent from '@/components/common/map';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Building2, 
  LineChart, 
  TrafficCone, 
  Users, 
  AlertTriangle, 
  Landmark, 
  Calendar, 
  Siren, 
  Car, 
  Trash2, 
  MessageSquare,
  MapPin,
  Flame,
  Vote,
  Sun,
  ChevronDown
} from 'lucide-react';

type Update = GetCityUpdatesOutput['updates'][0];
interface MapMarker {
  lat: number;
  lng: number;
  title: string;
  description: string;
  category: string;
}

const LeftSidebar = () => (
  <aside className="space-y-6">
    <Card>
      <CardHeader>
        <CardTitle>Ask the City</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <Button variant="outline" className="w-full justify-start text-left h-auto py-2">Why is traffic jammed in Koramangala right now?</Button>
        <Button variant="outline" className="w-full justify-start text-left h-auto py-2">Mood status for my area</Button>
        <Button asChild variant="outline" className="w-full justify-start text-left h-auto py-2">
          <Link href="/report">Report a civic issue</Link>
        </Button>
        <Button asChild variant="outline" className="w-full justify-start text-left h-auto py-2">
           <Link href="/updates">Discover local events</Link>
        </Button>
      </CardContent>
    </Card>
    <Card>
      <CardHeader>
        <CardTitle>Agents</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <TrafficCone className="h-6 w-6 text-primary" />
          <span className="font-medium">Traffic Agent</span>
        </div>
        <div className="flex items-center gap-4">
          <Building2 className="h-6 w-6 text-primary" />
          <span className="font-medium">Civic Agent</span>
        </div>
        <div className="flex items-center gap-4">
          <Users className="h-6 w-6 text-primary" />
          <span className="font-medium">Culture Agent</span>
        </div>
        <div className="flex items-center gap-4">
          <LineChart className="h-6 w-6 text-primary" />
          <span className="font-medium">Data Insights Agent</span>
        </div>
      </CardContent>
    </Card>
  </aside>
);

const RightSidebar = () => (
    <aside className="space-y-6 lg:sticky lg:top-20 self-start">
        <Card>
            <CardHeader>
                <CardTitle>Today's Pulse Summary</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-between items-center">
                <div className="space-y-1">
                    <p className="flex items-center gap-2"><Landmark className="text-primary w-4 h-4"/> 62 civic issues</p>
                    <p className="flex items-center gap-2"><Calendar className="text-primary w-4 h-4"/> 7 events</p>
                    <p className="flex items-center gap-2"><Siren className="text-destructive w-4 h-4"/> 4 alerts</p>
                </div>
                <div className="w-16 h-16 bg-accent/20 rounded-full flex items-center justify-center">
                    <div className="w-12 h-12 bg-accent/40 rounded-full"></div>
                </div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Mood Meter</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                    <div className="text-lg">😡</div>
                    <Progress value={80} className="h-3" />
                </div>
                 <div className="flex items-center gap-2">
                    <div className="text-lg">😐</div>
                    <Progress value={50} className="h-3" />
                </div>
                 <div className="flex items-center gap-2">
                    <div className="text-lg">😊</div>
                    <Progress value={30} className="h-3" />
                </div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Top Alerts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-destructive">
                    <AlertTriangle className="h-5 w-5"/>
                    <span className="font-medium">Flood warning</span>
                </div>
                <div className="flex items-center gap-2 text-destructive">
                    <AlertTriangle className="h-5 w-5"/>
                    <span className="font-medium">Power outage</span>
                </div>
                 <div className="flex items-center gap-2 text-amber-600">
                    <AlertTriangle className="h-5 w-5"/>
                    <span className="font-medium">Protest activity</span>
                </div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Live Feed</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="flex items-start gap-3">
                    <div className="p-2 bg-secondary rounded-full"><Car className="h-5 w-5 text-secondary-foreground"/></div>
                    <p className="text-sm">Traffic slowed at Richmond Road due to procession.</p>
                </div>
                 <div className="flex items-start gap-3">
                    <div className="p-2 bg-secondary rounded-full"><Trash2 className="h-5 w-5 text-secondary-foreground"/></div>
                    <p className="text-sm">Garbage reported in Jayanagar 4th Block not cleared.</p>
                </div>
            </CardContent>
        </Card>
        <div className="flex justify-end">
            <Button variant="default" className="rounded-full h-14 w-14 shadow-lg">
                <MessageSquare className="h-7 w-7"/>
            </Button>
        </div>
    </aside>
);

const MainContent = ({ markers, center, isLoading }: { markers: MapMarker[], center: {lat: number, lng: number}, isLoading: boolean}) => (
  <main>
    <Card className="p-2 mb-4">
      <div className="flex flex-wrap items-center gap-4">
        <span className="font-semibold">Filters:</span>
        <div className="flex items-center space-x-2">
            <Checkbox id="traffic" defaultChecked/>
            <Label htmlFor="traffic" className="flex items-center gap-1.5"><TrafficCone className="w-4 h-4"/>Traffic</Label>
        </div>
        <div className="flex items-center space-x-2">
            <Checkbox id="civic" defaultChecked/>
            <Label htmlFor="civic" className="flex items-center gap-1.5"><Vote className="w-4 h-4"/>Civic</Label>
        </div>
         <div className="flex items-center space-x-2">
            <Checkbox id="events" defaultChecked/>
            <Label htmlFor="events" className="flex items-center gap-1.5"><Flame className="w-4 h-4"/>Local Events</Label>
        </div>
        <div className="flex items-center space-x-2">
            <Checkbox id="sentiment" />
            <Label htmlFor="sentiment" className="flex items-center gap-1.5"><Sun className="w-4 h-4"/>Sentiment</Label>
        </div>
      </div>
    </Card>
    <div className="w-full h-[80vh] rounded-lg overflow-hidden shadow-lg">
      {isLoading ?
        <Skeleton className="w-full h-full" /> :
        <MapComponent center={center} markers={markers} />
      }
    </div>
  </main>
);


export default function DashboardPage() {
    const [updates, setUpdates] = useState<Update[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [center, setCenter] = useState({ lat: 12.9716, lng: 77.5946 }); // Default to Bengaluru
    const { toast } = useToast();

    useEffect(() => {
        const fetchUpdates = async (params: any) => {
            setIsLoading(true);
            try {
                const aiResponse = await getCityUpdates(params);
                setUpdates(aiResponse.updates || []);
            } catch (error) {
                console.error("Failed to fetch updates:", error);
                toast({
                    title: "Error fetching updates",
                    description: "Could not fetch news updates from AI. Please try again later.",
                    variant: "destructive",
                });
            } finally {
                setIsLoading(false);
            }
        };

        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const coords = {
                        lat: position.coords.latitude,
                        lon: position.coords.longitude,
                    };
                    setCenter({ lat: coords.lat, lng: coords.lon });
                    fetchUpdates({
                        coordinates: coords,
                        currentTime: new Date().toISOString(),
                    });
                },
                () => {
                    toast({
                        title: "Location Access Denied",
                        description: "Showing default updates for Bengaluru.",
                    });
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
            fetchUpdates({
                location: 'Bengaluru',
                currentTime: new Date().toISOString(),
            });
        }
    }, [toast]);

    const markers: MapMarker[] = updates.map(update => ({
        lat: update.coordinates.lat,
        lng: update.coordinates.lon,
        title: update.title,
        description: update.description,
        category: update.category,
    }));

    return (
        <div className="bg-secondary">
            <div className="container mx-auto grid grid-cols-1 lg:grid-cols-[280px_1fr_320px] gap-6 p-4">
                <LeftSidebar />
                <MainContent markers={markers} center={center} isLoading={isLoading} />
                <RightSidebar />
            </div>
        </div>
    );
}
