
'use client';

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/lib/i18n";

const techStack = ["Next.js", "React", "Tailwind CSS", "Firebase", "Firestore", "Gemini AI", "Google Maps API"];

export default function AboutPage() {
  const { t } = useLanguage();
  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold font-headline">{t('aboutCitySense')}</h1>
          <p className="mt-2 text-lg text-muted-foreground">{t('aboutSubtitle')}</p>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>{t('ourMission')}</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground space-y-4 text-base">
            <p>
              {t('missionP1')}
            </p>
            <p>
              {t('missionP2')}
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>{t('techStack')}</CardTitle>
            <CardDescription>{t('techStackDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {techStack.map((tech) => (
                <Badge key={tech} variant="secondary" className="text-md py-1 px-3 font-medium">
                  {tech}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>{t('dataSources')}</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground space-y-4 text-base">
            <p>
              {t('dataSourcesP1')}
            </p>
            <p>
              {t('dataSourcesP2')}
            </p>
          </CardContent>
        </Card>
        
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>{t('contactUs')}</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground">
            <p>{t('contactUsP1')}</p>
            <a href="mailto:contact@citysense.dev" className="text-primary font-medium hover:underline">
              contact@citysense.dev
            </a>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
