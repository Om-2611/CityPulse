
'use client';

import { ArrowRight, Bus, Building2, Siren, CalendarHeart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n";

export default function Dashboard() {
  const { t } = useLanguage();

  const features = [
    {
      icon: <Bus className="h-8 w-8 text-primary" />,
      title: t("urbanMobility"),
      description: t("urbanMobilityDesc"),
    },
    {
      icon: <Building2 className="h-8 w-8 text-primary" />,
      title: t("civicEngagement"),
      description: t("civicEngagementDesc"),
    },
    {
      icon: <Siren className="h-8 w-8 text-primary" />,
      title: t("publicSafety"),
      description: t("publicSafetyDesc"),
    },
    {
      icon: <CalendarHeart className="h-8 w-8 text-primary" />,
      title: t("communityAwareness"),
      description: t("communityAwarenessDesc"),
    },
  ];

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-gradient-to-b from-background to-muted/50 p-4">
      <div className="container mx-auto text-center space-y-12">
        
        {/* Hero Content */}
        <div className="max-w-4xl mx-auto">
          <h1 
            className="text-4xl md:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-primary via-blue-500 to-accent bg-clip-text text-transparent"
            style={{
              textShadow: '0px 2px 4px hsla(var(--foreground) / 0.1), 0px 8px 16px hsla(var(--foreground) / 0.1)',
            }}
          >
            {t("welcomeToCitySense")}
          </h1>
          <p className="mt-4 text-md md:text-lg text-muted-foreground max-w-2xl mx-auto">
            {t("welcomeSubtitle")}
          </p>
          <div className="mt-6 flex justify-center">
            <Button asChild size="lg" className="text-base py-6 px-7 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <Link href="/updates">
                {t("exploreLiveUpdates")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Features Section */}
        <div>
          <h2 className="text-3xl font-bold font-headline mb-8">{t("keyApplications")}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="text-center shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-transform duration-300 bg-card/80 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit">
                    {feature.icon}
                  </div>
                  <CardTitle className="mt-3 text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
