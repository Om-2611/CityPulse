
'use client';

import { useState, SVGProps } from 'react';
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
  password: z.string().min(8, { message: 'Password must be at least 8 characters.' }),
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
    const { login } = useAuth();
    const { t } = useLanguage();
    const { toast } = useToast();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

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
        setTimeout(() => {
            login({ name: data.name, email: data.email });
            toast({ title: t('signUpSuccessTitle'), description: t('signUpSuccessDesc') });
            setIsLoading(false);
        }, 1500);
    };

    const handleSignIn = (data: SignInFormValues) => {
        setIsLoading(true);
        setTimeout(() => {
            try {
                const storedUserString = localStorage.getItem('user');
                if (storedUserString && storedUserString !== 'undefined') {
                    const storedUser = JSON.parse(storedUserString);
                    if (storedUser.email === data.email) {
                        login({ name: storedUser.name, email: data.email });
                        toast({ title: t('signInSuccessTitle'), description: t('signInSuccessDesc') });
                    } else {
                        toast({ title: t('userNotFoundTitle'), description: t('userNotFoundDescSignup'), variant: 'destructive'});
                    }
                } else {
                    toast({ title: t('userNotFoundTitle'), description: t('userNotFoundDescGeneric'), variant: 'destructive'});
                }
            } catch (error) {
                console.error("Failed to process sign in:", error);
                toast({ title: t('error'), description: t('signInErrorDesc'), variant: 'destructive' });
            } finally {
                setIsLoading(false);
            }
        }, 1500);
    };
    
    const form = authMode === 'signin' ? signInForm : signUpForm;
    const onSubmit = authMode === 'signin' ? handleSignIn : handleSignUp;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 font-body">
            <header className="absolute top-0 left-0 w-full p-8">
                <Link href="/" className="text-2xl font-bold tracking-tight">CitySense</Link>
            </header>
            <main className="w-full max-w-5xl">
                <div className="grid md:grid-cols-2 rounded-lg shadow-2xl overflow-hidden bg-white">
                    {/* Left Column */}
                    <div className="p-12 flex-col justify-center hidden md:flex">
                         <h2 className="text-4xl font-serif font-bold mb-4">{authMode === 'signin' ? 'Welcome back.' : 'Create your account.'}</h2>
                        <p className="text-muted-foreground mb-8">
                            {authMode === 'signin' 
                                ? 'Sign in to access your personalized homepage, and see updates that matter to you.'
                                : 'Join CitySense to report issues, and stay informed about your city.'}
                        </p>
                        <div className="relative w-full aspect-square">
                            <Image
                                src="https://placehold.co/600x600.png"
                                alt="Abstract collage of a person with swirling thoughts"
                                fill
                                className="object-cover"
                                data-ai-hint="abstract collage"
                            />
                        </div>
                    </div>
                    {/* Right Column */}
                    <div className="p-12 bg-accent/10 flex flex-col justify-center">
                        <div className="text-center mb-6">
                            <h3 className="text-2xl font-bold mb-2">{authMode === 'signin' ? 'Sign In' : 'Sign Up'}</h3>
                            <p className="text-sm">
                                {authMode === 'signin' ? "Don't have an account?" : 'Already have an account?'}
                                <Button variant="link" onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')} className="text-accent font-bold p-1">
                                    {authMode === 'signin' ? 'Sign up' : 'Sign in'}
                                </Button>
                            </p>
                        </div>
                        
                        {/* Social Buttons (Visual Only) */}
                        <div className="space-y-3 mb-6">
                            <Button variant="outline" className="w-full"><GoogleIcon className="w-4 h-4 mr-2" /> Sign in with Google</Button>
                            <Button variant="outline" className="w-full"><FacebookIcon className="w-4 h-4 mr-2" /> Sign in with Facebook</Button>
                            <Button variant="outline" className="w-full"><TwitterIcon className="w-4 h-4 mr-2" /> Sign in with Twitter</Button>
                        </div>

                        <div className="relative my-4">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-accent/10 px-2 text-muted-foreground">Or continue with email</span>
                            </div>
                        </div>

                        {/* Email Form */}
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            {authMode === 'signup' && (
                                <div className="space-y-1">
                                    <Label htmlFor="name">Name</Label>
                                    <Input id="name" {...signUpForm.register('name')} />
                                    {signUpForm.formState.errors.name && <p className="text-sm text-destructive">{signUpForm.formState.errors.name.message}</p>}
                                </div>
                            )}
                            <div className="space-y-1">
                                <Label htmlFor="email">Email</Label>
                                <Input id="email" type="email" {...form.register('email')} />
                                {(form.formState.errors.email) && (
                                    <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
                                )}
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="password">Password</Label>
                                <Input id="password" type="password" {...form.register('password')} />
                                {(form.formState.errors.password) && (
                                    <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>
                                )}
                            </div>
                            <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" disabled={isLoading}>
                                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                {authMode === 'signin' ? 'Sign In' : 'Create account'}
                            </Button>
                        </form>
                    </div>
                </div>
            </main>
        </div>
    );
}
