
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useLanguage } from '@/lib/i18n';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

const profileSchema = z.object({
  name: z.string().min(3, { message: 'Name must be at least 3 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email.' }).optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const { user, isLoading: isAuthLoading, updateUser, logout } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const router = useRouter();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    // Redirect to auth page if not logged in after loading state
    if (!isAuthLoading && !user) {
      router.push('/auth');
    }
    // Set form values once user data is available
    if (user) {
      form.reset({
        name: user.name || '',
        email: user.email || '',
      });
    }
  }, [user, isAuthLoading, router, form]);
  
  const handleProfileUpdate = async (data: ProfileFormValues) => {
    setIsSubmitting(true);
    const result = await updateUser({ name: data.name });
    if (result.success) {
      toast({ title: t('profileUpdatedTitle'), description: t('profileUpdatedDesc') });
      setIsEditDialogOpen(false);
    } else {
      toast({ title: t('auth.errorTitle'), description: t(result.messageKey), variant: 'destructive' });
    }
    setIsSubmitting(false);
  };
  
  if (isAuthLoading || !user) {
    // Render a loading state while checking auth or redirecting
    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
    );
  }

  const getInitials = (name: string | null) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
  }

  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      <div className="max-w-xl mx-auto">
        <Card className="shadow-lg">
          <CardHeader className="items-center text-center">
            <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-primary">
              <AvatarImage src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || '')}&background=random&color=fff`} alt={user.name || ''} />
              <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <CardTitle className="text-2xl font-bold">{user.name}</CardTitle>
            <CardDescription>{user.email}</CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">
              {t("userSince")}
            </p>
            <div className="flex justify-center gap-4">
              <Button onClick={() => setIsEditDialogOpen(true)}>{t("editProfile")}</Button>
              <Button variant="destructive" onClick={logout}>{t("signOut")}</Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>{t('editProfile')}</DialogTitle>
                <DialogDescription>{t('editProfileDesc')}</DialogDescription>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(handleProfileUpdate)} className="space-y-4 py-4">
                <div className="space-y-2">
                    <Label htmlFor="edit-name">{t('fullName')}</Label>
                    <Input id="edit-name" {...form.register('name')} />
                    {form.formState.errors.name && <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>}
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="edit-email">{t('email')}</Label>
                    <Input id="edit-email" type="email" {...form.register('email')} disabled />
                    <p className="text-xs text-muted-foreground">Changing email is not supported in this demo.</p>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="secondary">{t('cancel')}</Button>
                    </DialogClose>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {t('saveChanges')}
                    </Button>
                </DialogFooter>
            </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
