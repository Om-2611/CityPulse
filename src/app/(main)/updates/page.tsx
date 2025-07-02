import Image from 'next/image';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getCityUpdates } from '@/ai/flows/get-city-updates';

const categoryColorMap: { [key: string]: "default" | "secondary" | "destructive" | "outline" } = {
    'Public Transport': 'default',
    'Environment': 'secondary',
    'Community Event': 'outline',
    'Infrastructure': 'default',
    'Other': 'secondary',
};

export default async function UpdatesPage() {
  const aiResponse = await getCityUpdates({
    location: "Bengaluru",
    currentTime: new Date().toISOString(),
  });
  const updates = aiResponse.updates || [];

  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold font-headline">City Updates & News</h1>
        <p className="mt-2 text-lg text-muted-foreground">Stay informed about the latest happenings in Bengaluru.</p>
      </div>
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
          <p className="col-span-full text-center text-muted-foreground">No updates available at the moment. Please check back later.</p>
        )}
      </div>
    </div>
  );
}
