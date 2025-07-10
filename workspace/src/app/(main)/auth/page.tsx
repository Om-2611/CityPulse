
'use client';

import { useState, SVGProps, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/lib/auth';
import { useLanguage } from '@/lib/i18n';
import { useToast } from '@/hooks/use-toast';

const signUpSchema = z.object({
  name: z.string().min(3, { message: 'Name must be at least 3 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

const signInSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});

type SignUpFormValues = z.infer<typeof signUpSchema>;
type SignInFormValues = z.infer<typeof signInSchema>;

// SVG Icons for social buttons
const GoogleIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
        <title>Google</title>
        <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.08-2.58 2.26-4.8 2.26-4.29 0-7.75-3.5-7.75-7.75s3.46-7.75 7.75-7.75c2.44 0 4.01 1.01 4.9 1.94l2.62-2.62C18.01 2.44 15.65 1 12.48 1 5.83 1 1 5.83 1 12.5s4.83 11.5 11.48 11.5c3.21 0 5.73-1.08 7.59-2.92 1.95-1.92 2.58-4.86 2.58-7.88 0-.8-.07-1.55-.2-2.3z" fill="#4285F4"/>
    </svg>
);

const FacebookIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
        <title>Facebook</title>
        <path d="M22.675 0h-21.35C.59 0 0 .59 0 1.325v21.351C0 23.41.59 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h5.713c.735 0 1.325-.59 1.325-1.325V1.325C24 .59 23.409 0 22.675 0z" fill="#1877F2"/>
    </svg>
);

const TwitterIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
        <title>Twitter</title>
        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.22.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" fill="#1DA1F2"/>
    </svg>
);


export default function AuthPage() {
    const { user, signup, login, signInWithGoogle, signInWithFacebook, signInWithTwitter, isLoading: isAuthLoading } = useAuth();
    const { t } = useLanguage();
    const { toast } = useToast();
    const router = useRouter();
    const [isFormLoading, setIsFormLoading] = useState(false);
    const [isSocialLoading, setIsSocialLoading] = useState<string | null>(null);
    const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

    useEffect(() => {
        if (!isAuthLoading && user) {
            router.push('/profile');
        }
    }, [user, isAuthLoading, router]);

    const signUpForm = useForm<SignUpFormValues>({
        resolver: zodResolver(signUpSchema),
        defaultValues: { name: '', email: '', password: '' },
    });

    const signInForm = useForm<SignInFormValues>({
        resolver: zodResolver(signInSchema),
        defaultValues: { email: '', password: '' },
    });

    const handleSignUp = async (data: SignUpFormValues) => {
        setIsFormLoading(true);
        const result = await signup(data);
        if (result.success) {
            toast({ title: t('signUpSuccessTitle'), description: t('signUpSuccessDesc') });
        } else {
            toast({ title: t('auth.errorTitle'), description: t(result.messageKey), variant: 'destructive' });
        }
        setIsFormLoading(false);
    };

    const handleSignIn = async (data: SignInFormValues) => {
        setIsFormLoading(true);
        const result = await login(data);
        if (!result.success) {
            toast({ title: t('auth.errorTitle'), description: t(result.messageKey), variant: 'destructive' });
        } else {
            toast({ title: t('signInSuccessTitle'), description: t('signInSuccessDesc') });
        }
        setIsFormLoading(false);
    };
    
    const handleSocialSignIn = async (provider: 'google' | 'facebook' | 'twitter') => {
        setIsSocialLoading(provider);
        let result;
        if (provider === 'google') result = await signInWithGoogle();
        if (provider === 'facebook') result = await signInWithFacebook();
        if (provider === 'twitter') result = await signInWithTwitter();
    
        if (result?.success) {
            toast({ title: t('signInSuccessTitle'), description: t('signInSuccessDesc') });
        } else if (result) {
            toast({ title: t('auth.errorTitle'), description: t(result.messageKey), variant: 'destructive' });
        }
        setIsSocialLoading(null);
    };

    const form = authMode === 'signin' ? signInForm : signUpForm;
    const onSubmit = authMode === 'signin' ? handleSignIn : handleSignUp;
    const anyLoading = isFormLoading || !!isSocialLoading;

    if (isAuthLoading || (!isAuthLoading && user)) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-background">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
            <header className="absolute top-0 left-0 w-full p-8">
                <Link href="/" className="text-2xl font-bold tracking-tight font-headline">CitySense</Link>
            </header>
            <main className="w-full max-w-5xl">
                <div className="grid md:grid-cols-2 rounded-lg shadow-2xl overflow-hidden bg-card">
                    {/* Left Column */}
                    <div className="p-12 flex flex-col justify-center">
                         <h2 className="text-4xl font-headline font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent text-shadow-lg">{authMode === 'signin' ? t('welcomeBack') : t('createAnAccount')}</h2>
                        <p className="text-muted-foreground mb-8">
                            {authMode === 'signin' 
                                ? t('welcomeBackDesc')
                                : t('createAnAccountDesc')}
                        </p>
                        <div className="relative w-full aspect-square">
                            <Image
                                src="https://storage.googleapis.com/aifire-6e58b.appspot.com/users%2F-LoS941C-85S4-l0i5Y3%2Fstudio%2F96eb73918d360f08a50672e04771aa13.png"
                                alt="Abstract collage of a person with swirling thoughts"
                                fill
                                className="object-cover"
                                data-ai-hint="abstract collage"
                            />
                        </div>
                    </div>
                    {/* Right Column */}
                    <div className="p-12 bg-accent/5 flex flex-col justify-center">
                        <div className="text-center mb-6">
                            <h3 className="text-2xl font-bold mb-2 font-headline">{authMode === 'signin' ? t('signIn') : t('signUp')}</h3>
                            <p className="text-sm">
                                {authMode === 'signin' ? "Don't have an account?" : 'Already have an account?'}
                                <Button variant="link" onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')} className="text-primary font-bold p-1" disabled={anyLoading}>
                                    {authMode === 'signin' ? t('signUp') : t('signIn')}
                                </Button>
                            </p>
                        </div>
                        
                        {/* Social Buttons */}
                        <div className="space-y-3 mb-6">
                            <Button variant="outline" className="w-full" onClick={() => handleSocialSignIn('google')} disabled={anyLoading}>
                                {isSocialLoading === 'google' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <GoogleIcon className="w-4 h-4 mr-2" />}
                                 Sign in with Google
                            </Button>
                            <Button variant="outline" className="w-full" onClick={() => handleSocialSignIn('facebook')} disabled={anyLoading}>
                                {isSocialLoading === 'facebook' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FacebookIcon className="w-4 h-4 mr-2" />}
                                Sign in with Facebook
                            </Button>
                            <Button variant="outline" className="w-full" onClick={() => handleSocialSignIn('twitter')} disabled={anyLoading}>
                                {isSocialLoading === 'twitter' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <TwitterIcon className="w-4 h-4 mr-2" />}
                                Sign in with Twitter
                            </Button>
                        </div>

                        <div className="relative my-4">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-accent/5 px-2 text-muted-foreground">Or continue with email</span>
                            </div>
                        </div>

                        {/* Email Form */}
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            {authMode === 'signup' && (
                                <div className="space-y-1">
                                    <Label htmlFor="name">{t('fullName')}</Label>
                                    <Input id="name" {...signUpForm.register('name')} disabled={anyLoading} />
                                    {signUpForm.formState.errors.name && <p className="text-sm text-destructive">{signUpForm.formState.errors.name.message}</p>}
                                </div>
                            )}
                            <div className="space-y-1">
                                <Label htmlFor="email">{t('email')}</Label>
                                <Input id="email" type="email" {...form.register('email')} disabled={anyLoading}/>
                                {(form.formState.errors.email) && (
                                    <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
                                )}
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="password">{t('password')}</Label>
                                <Input id="password" type="password" {...form.register('password')} disabled={anyLoading}/>
                                {(form.formState.errors.password) && (
                                    <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>
                                )}
                            </div>
                            <Button type="submit" className="w-full" disabled={anyLoading}>
                                {isFormLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                {authMode === 'signin' ? t('signIn') : t('createAnAccount')}
                            </Button>
                        </form>
                    </div>
                </div>
            </main>
        </div>
    );
}
