import Image from 'next/image';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

// Mock data for city updates and news
const mockUpdates = [
  {
    id: 'update001',
    title: 'New Metro Line "Green-2" to launch in September',
    category: 'Public Transport',
    description: 'The much-awaited Green-2 metro line connecting northern and southern parts of the city is set to begin operations next month, promising to reduce commute times by up to 40%.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    thumbnail: 'https://placehold.co/400x250.png',
    dataAiHint: 'metro train',
  },
  {
    id: 'update002',
    title: 'City-wide Plastic Ban: Phase 2 Implementation',
    category: 'Environment',
    description: 'Starting this week, the second phase of the city-wide plastic ban will be enforced. All single-use plastic bags below 75 microns are now prohibited.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    thumbnail: 'https://placehold.co/400x250.png',
    dataAiHint: 'plastic ban',
  },
  {
    id: 'update003',
    title: 'Annual Tech Summit announced for November',
    category: 'Community Event',
    description: 'Bengaluru will host its annual Tech Summit from November 15th to 17th at the Palace Grounds, featuring global tech leaders and innovators.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
    thumbnail: 'https://placehold.co/400x250.png',
    dataAiHint: 'tech conference',
  },
    {
    id: 'update004',
    title: 'Whitefield Road Widening Project Nearing Completion',
    category: 'Infrastructure',
    description: 'The road widening project on the main Whitefield artery is 90% complete and is expected to be fully operational by the end of the month, easing traffic congestion in the area.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
    thumbnail: 'https://placehold.co/400x250.png',
    dataAiHint: 'road construction',
  },
];

const categoryColorMap: { [key: string]: "default" | "secondary" | "destructive" | "outline" } = {
    'Public Transport': 'default',
    'Environment': 'secondary',
    'Community Event': 'outline',
    'Infrastructure': 'default',
};


export default function UpdatesPage() {
  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold font-headline">City Updates & News</h1>
        <p className="mt-2 text-lg text-muted-foreground">Stay informed about the latest happenings in Bengaluru.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockUpdates.map((update) => (
          <Card key={update.id} className="hover:shadow-lg transition-shadow overflow-hidden flex flex-col">
            <Image src={update.thumbnail} alt={update.title} width={400} height={250} className="w-full object-cover" data-ai-hint={update.dataAiHint} />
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
        ))}
      </div>
    </div>
  );
}
