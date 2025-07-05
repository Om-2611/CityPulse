
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, BarChart2, Map } from 'lucide-react';
import { useLanguage } from "@/lib/i18n";
import type { UserReport } from '@/components/report/report-form';
import type { GetCityUpdatesOutput } from '@/ai/flows/get-city-updates';
import MapComponent, { type MapMarker } from '@/components/common/map';
import { CategoryChart, type ChartData } from '@/components/visuals/category-chart';
import { BENGALURU_CENTER, categoryConfig } from '@/lib/config';
import { refreshNewsUpdates } from '@/lib/data-fetcher';

type NewsUpdate = GetCityUpdatesOutput['updates'][0];
const REFRESH_INTERVAL = 25 * 60 * 1000; // 25 minutes

export default function VisualsPage() {
    const { t, languageName } = useLanguage();
    const [chartData, setChartData] = useState<ChartData[]>([]);
    const [mapMarkers, setMapMarkers] = useState<MapMarker[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeMarkerId, setActiveMarkerId] = useState<string | null>(null);

    const processVisualsData = useCallback(() => {
        setIsLoading(true);

        // Fetch data from localStorage
        const userReportsRaw = localStorage.getItem('citysense_user_reports');
        const newsUpdatesRaw = localStorage.getItem('citysense_news_updates');

        const userReports: UserReport[] = userReportsRaw ? JSON.parse(userReportsRaw) : [];
        const newsUpdates: NewsUpdate[] = newsUpdatesRaw ? JSON.parse(newsUpdatesRaw) : [];

        // Process data for the chart
        const categoryCounts: { [key: string]: number } = {};
        
        const allIncidents = [
            ...userReports.map(r => r.analysis?.category || r.formData.eventType),
            ...newsUpdates.map(u => u.category)
        ].filter(Boolean) as string[];

        allIncidents.forEach(category => {
            categoryCounts[category] = (categoryCounts[category] || 0) + 1;
        });
        
        const categoryKeyMap: {[key: string]: string} = {
            "Traffic": "traffic",
            "Civic Issue": "civicIssue",
            "Public Transport": "publicTransport",
            "Community Event": "communityAwareness",
            "Public Event": "publicEvent",
            "Weather Alert": "weatherAlert",
            "Other": "other"
        }

        const formattedChartData: ChartData[] = Object.entries(categoryCounts).map(([name, total]) => ({
            name: t(categoryKeyMap[name] || name),
            total,
            fill: categoryConfig[name as keyof typeof categoryConfig]?.color || categoryConfig['Other'].color
        }));

        setChartData(formattedChartData);

        // Process data for the map (only from news updates with coordinates)
        const markers: MapMarker[] = newsUpdates
            .filter(update => update.coordinates)
            .map(update => ({
                id: update.id,
                lat: update.coordinates.lat,
                lng: update.coordinates.lon,
                title: update.title,
                category: update.category,
            }));

        setMapMarkers(markers);
        setIsLoading(false);
    }, [t]);

    useEffect(() => {
        processVisualsData();
        
        const handleUpdate = () => processVisualsData();
        window.addEventListener('news-updated', handleUpdate);

        const intervalId = setInterval(() => {
            refreshNewsUpdates({ location: 'Bengaluru', language: languageName });
        }, REFRESH_INTERVAL);

        return () => {
            window.removeEventListener('news-updated', handleUpdate);
            clearInterval(intervalId);
        };
    }, [processVisualsData, languageName]);
    
    const activeMarker = activeMarkerId ? mapMarkers.find(m => m.id === activeMarkerId) : null;
    
    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }
    
    return (
        <div className="container mx-auto p-4 md:p-6 lg:p-8 space-y-8">
             <Card className="shadow-lg col-span-1 lg:col-span-2">
                <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2"><BarChart2 className="h-6 w-6" />{t('visualsTitle')}</CardTitle>
                    <CardDescription>{t('visualsDesc')}</CardDescription>
                </CardHeader>
            </Card>

            {chartData.length === 0 && mapMarkers.length === 0 ? (
                <Alert>
                    <AlertTitle>{t('noDataTitle')}</AlertTitle>
                    <AlertDescription>{t('noDataDescVisuals')}</AlertDescription>
                </Alert>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                    <Card className="shadow-lg lg:col-span-2">
                        <CardHeader>
                            <CardTitle>{t('categoryDistribution')}</CardTitle>
                            <CardDescription>{t('categoryDistributionDesc')}</CardDescription>
                        </CardHeader>
                        <CardContent>
                           {chartData.length > 0 ? <CategoryChart data={chartData} /> : <div className="h-[350px] flex items-center justify-center text-muted-foreground">{t('noDataForChart')}</div>}
                        </CardContent>
                    </Card>
                    <Card className="shadow-lg lg:col-span-3 min-h-[400px] lg:min-h-0">
                        <CardHeader>
                            <CardTitle>{t('incidentMap')}</CardTitle>
                            <CardDescription>{t('incidentMapDesc')}</CardDescription>
                        </CardHeader>
                        <CardContent className="h-[500px] p-0">
                             {mapMarkers.length > 0 ? (
                                <MapComponent
                                    center={BENGALURU_CENTER}
                                    markers={mapMarkers}
                                    activeMarkerId={activeMarkerId}
                                    onMarkerClick={setActiveMarkerId}
                                    onInfoWindowClose={() => setActiveMarkerId(null)}
                                >
                                    {activeMarker && (
                                        <div className="p-1 font-sans">
                                            <h4 className="font-bold text-sm">{activeMarker.title}</h4>
                                            <p className="text-xs text-muted-foreground">{activeMarker.category}</p>
                                        </div>
                                    )}
                                </MapComponent>
                             ) : <div className="h-full flex items-center justify-center text-muted-foreground">{t('noDataForMap')}</div>}
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}
