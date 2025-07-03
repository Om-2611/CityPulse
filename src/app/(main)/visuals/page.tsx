'use client';

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { useLanguage } from "@/lib/i18n";

export default function VisualsPage() {
  const { t } = useLanguage();
  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">{t('visualsTitle')}</CardTitle>
            <CardDescription>{t('visualsDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{t('comingSoon')}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
