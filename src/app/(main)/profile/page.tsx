
'use client';

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";

export default function ProfilePage() {
  const { t } = useLanguage();
  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      <div className="max-w-xl mx-auto">
        <Card className="shadow-lg">
          <CardHeader className="items-center text-center">
            <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-primary">
              <AvatarImage src="https://placehold.co/100x100.png" alt="User" data-ai-hint="profile avatar" />
              <AvatarFallback>U</AvatarFallback>
            </Avatar>
            <CardTitle className="text-2xl font-bold">Alex Doe</CardTitle>
            <CardDescription>alex.doe@example.com</CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-muted-foreground mb-6">
              {t("userSince")}
            </p>
            <Button>{t("editProfile")}</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
