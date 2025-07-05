
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, AlertTriangle, ListChecks } from 'lucide-react';
import { useLanguage } from "@/lib/i18n";
import type { UserReport } from '@/components/report/report-form';
import { predictHotspots, type PredictHotspotsOutput } from '@/ai/flows/predict-hotspots';
import { GetCityUpdatesOutput } from '@/ai/flows/get-city-updates';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { refreshNewsUpdates } from '@/lib/data-fetcher';

type Hotspot = PredictHotspotsOutput['hotspots'][0];
type NewsUpdate = GetCityUpdatesOutput['updates'][0];

const REFRESH_INTERVAL = 25 * 60 * 1000; // 25 minutes

export default function SummaryPage() {
  const { t, languageName } = useLanguage();
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const analyzeReports = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setHotspots([]);
    
    try {
      // Get user-submitted reports from local storage
      const storedReportsRaw = localStorage.getItem('citysense_user_reports');
      const storedReports: UserReport[] = storedReportsRaw ? JSON.parse(storedReportsRaw) : [];
      const reportsForAnalysis = storedReports.map(report => ({
        id: report.id,
        location: report.formData.location,
        category: report.analysis?.category || report.formData.eventType,
        description: report.analysis?.summary || report.formData.description,
      })).filter(r => r.id && r.location && r.category);

      // Get AI-generated news updates from local storage
      const newsUpdatesRaw = localStorage.getItem('citysense_news_updates');
      const newsUpdates: NewsUpdate[] = newsUpdatesRaw ? JSON.parse(newsUpdatesRaw) : [];
      const newsForAnalysis = newsUpdates.map(update => ({
          id: update.id,
          location: update.location,
          category: update.category,
          description: update.description,
      })).filter(r => r.id && r.location && r.category);

      // Combine both data sources for a comprehensive analysis
      const combinedReports = [...reportsForAnalysis, ...newsForAnalysis];
      
      if (combinedReports.length < 2) {
        setError(t('noReportsForAnalysis'));
        setIsLoading(false);
        return;
      }
      
      const result = await predictHotspots({
        reports: combinedReports,
        locationContext: 'the city', // Generic context
        language: languageName,
      });

      if (result.hotspots && result.hotspots.length > 0) {
        setHotspots(result.hotspots);
      } else {
        setError(t('noHotspotsFound'));
      }

    } catch (err) {
      console.error("Failed to predict hotspots:", err);
      setError(t('error'));
    } finally {
      setIsLoading(false);
    }
  }, [t, languageName]);

  useEffect(() => {
    analyzeReports();

    const handleUpdate = () => analyzeReports();
    window.addEventListener('news-updated', handleUpdate);

    const intervalId = setInterval(() => {
        refreshNewsUpdates({ location: 'Bengaluru', language: languageName });
    }, REFRESH_INTERVAL);

    return () => {
      window.removeEventListener('news-updated', handleUpdate);
      clearInterval(intervalId);
    };
  }, [analyzeReports, languageName]);

  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">{t('summaryTitleV2')}</CardTitle>
            <CardDescription>{t('summaryDescV2')}</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex flex-col items-center justify-center space-y-4 p-8">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-muted-foreground">{t('generatingSummary')}</p>
              </div>
            ) : error ? (
               <Alert variant="default" className="bg-secondary dark:bg-secondary/50">
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                <AlertTitle>{t('hotspotAnalysis')}</AlertTitle>
                <AlertDescription>
                  {error}
                </AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-6">
                {hotspots.map((hotspot, index) => (
                  <Card key={index} className="bg-card/80 backdrop-blur-sm">
                    <CardHeader>
                      <div className="flex justify-between items-start gap-4">
                        <CardTitle>{hotspot.location}</CardTitle>
                        <Badge variant="destructive">{hotspot.category}</Badge>
                      </div>
                      <CardDescription className="pt-2">{hotspot.summary}</CardDescription>
                    </CardHeader>
                    <CardContent>
                       <Accordion type="single" collapsible className="w-full">
                        <AccordionItem value={`item-${index}`}>
                          <AccordionTrigger>
                            <div className="flex items-center gap-2 text-sm font-medium">
                              <ListChecks className="h-5 w-5" />
                              <span>{t('contributingReports')} ({hotspot.incidentCount})</span>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            <ul className="list-disc pl-6 text-muted-foreground text-sm space-y-1 mt-2">
                              {hotspot.contributingReports.map(reportId => (
                                <li key={reportId}>{t('reportId')}: <code className="bg-muted px-1.5 py-0.5 rounded text-xs">{reportId}</code></li>
                              ))}
                            </ul>
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
