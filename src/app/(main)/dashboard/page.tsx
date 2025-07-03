import Image from 'next/image';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { summarizeEventReport, SummarizeEventReportInput } from '@/ai/flows/summarize-event-report';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Lightbulb, CheckCircle } from 'lucide-react';

// Mock data, in a real app this would come from Firestore
const mockEvents = [
  {
    id: '1',
    reportText: 'Major traffic jam on Hosur Road near Silk Board junction. A truck has broken down, blocking two lanes. Traffic is backed up for several kilometers. Avoid the area if possible. Estimated delay is over 45 minutes.',
    eventCategory: 'Traffic',
    location: 'Silk Board, Bengaluru',
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    thumbnail: 'https://placehold.co/400x300.png',
    dataAiHint: 'traffic jam',
  },
  {
    id: '2',
    reportText: 'Waterlogging reported in Koramangala 5th Block after heavy rains. Several streets are flooded, and manholes are overflowing. Residents are advised to stay indoors. BBMP has been notified.',
    eventCategory: 'Civic Issue',
    location: 'Koramangala, Bengaluru',
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    thumbnail: 'https://placehold.co/400x300.png',
    dataAiHint: 'flood street',
  },
  {
    id: '3',
    reportText: 'A peaceful protest is taking place at Freedom Park regarding environmental policies. A crowd of around 200 people has gathered. Police are on site to manage the situation. No disruption to traffic reported so far.',
    eventCategory: 'Public Event',
    location: 'Freedom Park, Bengaluru',
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    thumbnail: 'https://placehold.co/400x300.png',
    dataAiHint: 'protest crowd',
  },
];

async function EventCard({ event }: { event: (typeof mockEvents)[0] }) {
  const aiInput: SummarizeEventReportInput = {
    reportText: event.reportText,
    eventCategory: event.eventCategory,
    location: event.location,
    timestamp: event.timestamp,
  };
  const aiSummary = await summarizeEventReport(aiInput);

  return (
    <Card className="hover:shadow-lg transition-shadow overflow-hidden">
      {event.thumbnail && <Image src={event.thumbnail} alt={event.eventCategory} width={400} height={200} className="w-full object-cover" data-ai-hint={event.dataAiHint} />}
      <div className="p-6">
        <CardTitle className="pb-2">{event.eventCategory} at {event.location}</CardTitle>
        <CardDescription>{new Date(event.timestamp).toLocaleString()}</CardDescription>
        
        <div className="mt-4">
            <h4 className="font-semibold text-foreground mb-2 flex items-center"><Lightbulb className="w-4 h-4 mr-2 text-primary"/>AI Summary</h4>
            <p className="text-sm text-muted-foreground">{aiSummary.summary}</p>
        </div>
        
        <div className="mt-4">
            <h4 className="font-semibold text-foreground mb-2 flex items-center"><AlertCircle className="w-4 h-4 mr-2 text-primary"/>Key Facts</h4>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
            {aiSummary.keyFacts.map((fact, index) => <li key={index}>{fact}</li>)}
            </ul>
        </div>

        <div className="mt-4">
            <h4 className="font-semibold text-foreground mb-2 flex items-center"><CheckCircle className="w-4 h-4 mr-2 text-primary"/>Suggested Actions</h4>
            <div className="flex flex-wrap gap-2">
                {aiSummary.availableActions.map((action, index) => <Badge key={index} variant="secondary">{action}</Badge>)}
            </div>
        </div>
      </div>
    </Card>
  );
}

export default function Dashboard() {
  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      <Card className="mb-8 shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline">Welcome to CitySense</CardTitle>
          <CardDescription>The Living Pulse of Your City</CardDescription>
        </CardHeader>
        <CardContent className="text-muted-foreground space-y-4">
          <p>
            CitySense is an intelligent platform that provides real-time insights into the dynamic environment of your city. By leveraging advanced AI, we process and summarize events as they happen, helping you stay informed and make smarter decisions.
          </p>
          <div>
              <h4 className="font-semibold text-foreground mb-2">Key Applications:</h4>
              <ul className="list-disc list-inside space-y-1">
                  <li><strong>Urban Mobility:</strong> Get real-time updates on traffic, public transport schedules, and road closures to plan your commute efficiently.</li>
                  <li><strong>Civic Engagement:</strong> Stay informed about local issues like waterlogging, power outages, and public infrastructure work.</li>
                  <li><strong>Public Safety:</strong> Receive timely alerts about public events, protests, or other situations that may require caution.</li>
                  <li><strong>Community Awareness:</strong> Discover local community events, festivals, and gatherings happening around you.</li>
              </ul>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold mb-4 font-headline">Live Event Map</h2>
          <Card className="w-full h-[600px] flex items-center justify-center bg-muted">
            {/* Placeholder for Google Map */}
            <Image src="https://placehold.co/800x600.png" alt="Map of Bengaluru with event pins" width={800} height={600} className="object-cover w-full h-full rounded-lg" data-ai-hint="city map" />
          </Card>
        </div>

        <aside className="lg:sticky lg:top-20">
          <h2 className="text-2xl font-bold mb-4 font-headline">Real-time Event Feed</h2>
          <div className="space-y-6 max-h-[600px] overflow-y-auto pr-2 rounded-lg">
            {mockEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
