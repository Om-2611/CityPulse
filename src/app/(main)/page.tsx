import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowRight, TrafficCone, FileText, Camera, Bell } from 'lucide-react';

const features = [
  {
    icon: <TrafficCone className="h-10 w-10 text-primary" />,
    title: "Real-time Traffic Updates",
    description: "Navigate the city with live traffic data and avoid congestion.",
  },
  {
    icon: <FileText className="h-10 w-10 text-primary" />,
    title: "AI-Synthesized Civic Reports",
    description: "Understand complex civic issues with AI-powered summaries.",
  },
  {
    icon: <Camera className="h-10 w-10 text-primary" />,
    title: "Citizen-Powered Visual Reporting",
    description: "Report issues with photos and videos directly from your phone.",
  },
  {
    icon: <Bell className="h-10 w-10 text-primary" />,
    title: "Predictive Alerts & Mood Mapping",
    description: "Get ahead of events with predictive alerts for your area.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col items-center">
      <section className="w-full py-20 md:py-32 lg:py-40 bg-card">
        <div className="container mx-auto px-4 md:px-6 text-center">
          <h1 className="text-4xl font-headline font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl">
            CitySense – The Living Pulse of Bengaluru
          </h1>
          <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl mt-4">
            CitySense is a smart city platform that provides real-time insights into urban life. We help citizens and authorities understand and respond to live events, from traffic jams to civic issues, making Bengaluru a more connected and responsive city.
          </p>
          <div className="mt-6">
            <Button asChild size="lg" className="bg-accent hover:bg-accent/90">
              <Link href="/dashboard">
                View Live Dashboard <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="w-full py-12 md:py-24 lg:py-32">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <Card key={feature.title} className="flex flex-col items-center text-center p-6 transition-transform transform hover:-translate-y-2">
                <CardHeader className="items-center p-2">
                  {feature.icon}
                  <CardTitle className="mt-4">{feature.title}</CardTitle>
                </CardHeader>
                <CardDescription>{feature.description}</CardDescription>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
