
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { AtSign, User, KeyRound, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/lib/auth';
import { useLanguage } from '@/lib/i18n';
import { useToast } from '@/hooks/use-toast';

const signUpSchema = z.object({
  name: z.string().min(3, { message: 'Name must be at least 3 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters.' }),
});

const signInSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});

type SignUpFormValues = z.infer<typeof signUpSchema>;
type SignInFormValues = z.infer<typeof signInSchema>;

export default function AuthPage() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const signUpForm = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  const signInForm = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  const handleSignUp = (data: SignUpFormValues) => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      login({ name: data.name, email: data.email });
      toast({ title: t('signUpSuccessTitle'), description: t('signUpSuccessDesc') });
      setIsLoading(false);
    }, 1500);
  };

  const handleSignIn = (data: SignInFormValues) => {
    setIsLoading(true);
    // Simulate API call and credential verification
    setTimeout(() => {
      try {
        const storedUserString = localStorage.getItem('user');
        if (storedUserString && storedUserString !== 'undefined') {
          const storedUser = JSON.parse(storedUserString);
          // In a real app, you'd also verify the password.
          // For this simulation, we'll just check if an account exists with this email.
          if (storedUser.email === data.email) {
            login({ name: storedUser.name, email: data.email });
            toast({ title: t('signInSuccessTitle'), description: t('signInSuccessDesc') });
          } else {
            toast({
              title: t('userNotFoundTitle'),
              description: t('userNotFoundDescSignup'),
              variant: 'destructive',
            });
          }
        } else {
          // No user has ever signed up/in on this browser.
          toast({
            title: t('userNotFoundTitle'),
            description: t('userNotFoundDescGeneric'),
            variant: 'destructive',
          });
        }
      } catch (error) {
        console.error("Failed to process sign in:", error);
        toast({
          title: t('error'),
          description: t('signInErrorDesc'),
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    }, 1500);
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-gradient-to-br from-background via-muted/50 to-background p-4">
      <Tabs defaultValue="sign-up" className="w-full max-w-md">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="sign-up">{t('signUp')}</TabsTrigger>
          <TabsTrigger value="sign-in">{t('signIn')}</TabsTrigger>
        </TabsList>
        <TabsContent value="sign-up">
          <Card className="shadow-2xl shadow-primary/10">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold">{t('createAnAccount')}</CardTitle>
              <CardDescription>{t('createAnAccountDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={signUpForm.handleSubmit(handleSignUp)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">{t('fullName')}</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="name" placeholder={t('fullNamePlaceholder')} className="pl-10" {...signUpForm.register('name')} />
                  </div>
                  {signUpForm.formState.errors.name && <p className="text-sm text-destructive">{signUpForm.formState.errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email-signup">{t('email')}</Label>
                  <div className="relative">
                    <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="email-signup" type="email" placeholder="m@example.com" className="pl-10" {...signUpForm.register('email')} />
                  </div>
                   {signUpForm.formState.errors.email && <p className="text-sm text-destructive">{signUpForm.formState.errors.email.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password-signup">{t('password')}</Label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="password-signup" type="password" placeholder="********" className="pl-10" {...signUpForm.register('password')} />
                  </div>
                  {signUpForm.formState.errors.password && <p className="text-sm text-destructive">{signUpForm.formState.errors.password.message}</p>}
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                   {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {t('signUp')}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="sign-in">
          <Card className="shadow-2xl shadow-primary/10">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold">{t('welcomeBack')}</CardTitle>
              <CardDescription>{t('welcomeBackDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={signInForm.handleSubmit(handleSignIn)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email-signin">{t('email')}</Label>
                   <div className="relative">
                    <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="email-signin" type="email" placeholder="m@example.com" className="pl-10" {...signInForm.register('email')} />
                  </div>
                  {signInForm.formState.errors.email && <p className="text-sm text-destructive">{signInForm.formState.errors.email.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password-signin">{t('password')}</Label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="password-signin" type="password" placeholder="********" className="pl-10" {...signInForm.register('password')} />
                  </div>
                   {signInForm.formState.errors.password && <p className="text-sm text-destructive">{signInForm.formState.errors.password.message}</p>}
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {t('signIn')}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
