import { ArrowRight, Bus, Building2, Siren, CalendarHeart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

const features = [
  {
    icon: <Bus className="h-10 w-10 text-primary" />,
    title: "Urban Mobility",
    description: "Real-time updates on traffic, public transport, and road closures to plan your commute efficiently.",
  },
  {
    icon: <Building2 className="h-10 w-10 text-primary" />,
    title: "Civic Engagement",
    description: "Stay informed about local issues like waterlogging, power outages, and public infrastructure work.",
  },
  {
    icon: <Siren className="h-10 w-10 text-primary" />,
    title: "Public Safety",
    description: "Receive timely alerts about public events, protests, or other situations that may require caution.",
  },
  {
    icon: <CalendarHeart className="h-10 w-10 text-primary" />,
    title: "Community Awareness",
    description: "Discover local community events, festivals, and gatherings happening around you.",
  },
];


export default function Dashboard() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="flex-grow flex items-center justify-center text-center py-20 px-4 bg-gradient-to-b from-background to-muted/50">
        <div className="max-w-4xl mx-auto">
          <h1 
            className="text-5xl md:text-7xl font-extrabold tracking-tight bg-gradient-to-r from-primary via-blue-500 to-accent bg-clip-text text-transparent"
            style={{
              textShadow: '0px 2px 4px hsla(var(--foreground) / 0.1), 0px 8px 16px hsla(var(--foreground) / 0.1)',
            }}
          >
            Welcome to CitySense
          </h1>
          <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            The living pulse of your city. We leverage advanced AI to provide real-time insights, helping you stay informed and make smarter decisions every day.
          </p>
          <div className="mt-8 flex justify-center">
            <Button asChild size="lg" className="text-lg py-7 px-8 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <Link href="/updates">
                Explore Live Updates
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-background">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold font-headline">Key Applications</h2>
            <p className="text-muted-foreground mt-2">How CitySense enhances your urban experience.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="text-center shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-transform duration-300">
                <CardHeader>
                  <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
                    {feature.icon}
                  </div>
                  <CardTitle className="mt-4">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
