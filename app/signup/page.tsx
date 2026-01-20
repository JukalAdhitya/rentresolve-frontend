"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SignupPage() {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuth();

    const onSubmit = async (data: any) => {
        setIsLoading(true);
        setError('');

        try {
            const response = await api.post('/auth/signup', data);
            login(response.data.access_token, response.data.role);
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.detail || 'Signup failed.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8 overflow-hidden relative">
            {/* Background Glows */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[100px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/20 rounded-full blur-[100px]" />

            <div className="w-full max-w-md space-y-8 relative z-10 bg-card/80 backdrop-blur-xl p-8 rounded-2xl border border-input shadow-2xl">
                <div>
                    <h2 className="mt-2 text-center text-3xl font-bold tracking-tight text-foreground drop-shadow-sm">
                        Create an account
                    </h2>
                    <p className="text-center text-muted-foreground mt-2 text-sm">Join the future of rental dispute resolution</p>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium leading-6 text-foreground/80">Full Name</label>
                            <input
                                {...register("full_name", { required: true })}
                                type="text"
                                className="block w-full rounded-lg border border-input bg-background/50 py-2 text-foreground ring-offset-background focus:ring-2 focus:ring-primary focus:border-transparent sm:text-sm sm:leading-6 px-3 transition-all"
                                placeholder="John Doe"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium leading-6 text-foreground/80">Phone Number</label>
                            <input
                                {...register("phone_number", { required: true })}
                                type="tel"
                                className="block w-full rounded-lg border border-input bg-background/50 py-2 text-foreground ring-offset-background focus:ring-2 focus:ring-primary focus:border-transparent sm:text-sm sm:leading-6 px-3 transition-all"
                                placeholder="+91 98765 43210"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium leading-6 text-foreground/80">Email address</label>
                            <input
                                {...register("email", { required: true })}
                                type="email"
                                className="block w-full rounded-lg border border-input bg-background/50 py-2 text-foreground ring-offset-background focus:ring-2 focus:ring-primary focus:border-transparent sm:text-sm sm:leading-6 px-3 transition-all"
                                placeholder="you@example.com"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium leading-6 text-foreground/80">Password</label>
                            <input
                                {...register("password", { required: true })}
                                type="password"
                                className="block w-full rounded-lg border border-input bg-background/50 py-2 text-foreground ring-offset-background focus:ring-2 focus:ring-primary focus:border-transparent sm:text-sm sm:leading-6 px-3 transition-all"
                                placeholder="••••••••"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium leading-6 text-foreground/80">I am a...</label>
                            <select
                                {...register("role", { required: true })}
                                className="block w-full rounded-lg border border-input bg-background/50 py-2 text-foreground ring-offset-background focus:ring-2 focus:ring-primary focus:border-transparent sm:text-sm sm:leading-6 px-3 transition-all"
                            >
                                <option value="tenant" className="bg-popover text-popover-foreground">Tenant</option>
                                <option value="landlord" className="bg-popover text-popover-foreground">Landlord</option>
                            </select>
                        </div>
                    </div>

                    {error && <p className="text-destructive text-sm text-center bg-destructive/10 py-2 rounded border border-destructive/20">{error}</p>}

                    <div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="group relative flex w-full justify-center rounded-lg bg-primary px-3 py-3 text-sm font-bold text-primary-foreground uppercase tracking-wider hover:opacity-90 shadow-lg shadow-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? <Loader2 className="animate-spin h-5 w-5" /> : 'Sign up'}
                        </button>
                    </div>
                    <div className="text-center text-sm text-muted-foreground">
                        Already have an account?{' '}
                        <Link href="/login" className="font-semibold text-primary hover:underline transition-colors">
                            Log in
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
