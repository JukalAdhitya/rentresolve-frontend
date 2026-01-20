"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth'; // Ensure this uses the new /users/me endpoint if possible or we fetch manually
import api from '@/lib/api';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Loader2, Save, User, Phone, MapPin, Mail, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ProfilePage() {
    const { user: authUser, isLoading: authLoading } = useAuth();
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const { register, handleSubmit, setValue } = useForm();

    useEffect(() => {
        if (!authLoading && authUser) {
            fetchProfile();
        }
    }, [authUser, authLoading]);

    const fetchProfile = async () => {
        try {
            const res = await api.get('/users/me');
            const data = res.data;
            setValue('full_name', data.full_name);
            setValue('email', data.email); // Read-only
            setValue('phone_number', data.phone_number);
            setValue('address', data.address);
            setValue('role', data.role); // Read-only
        } catch (err) {
            console.error(err);
        } finally {
            setFetching(false);
        }
    };

    const router = useRouter(); // Import this at the top with other imports

    const onSubmit = async (data: any) => {
        setLoading(true);
        try {
            await api.put('/users/me', {
                full_name: data.full_name,
                phone_number: data.phone_number,
                address: data.address
            });
            alert('Profile updated successfully!');
            // Redirect based on role
            if (authUser?.role === 'landlord') {
                router.push('/landlord/dashboard');
            } else {
                router.push('/tenant/dashboard');
            }
        } catch (err) {
            console.error(err);
            alert('Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    if (authLoading || fetching) return (
        <div className="flex min-h-screen items-center justify-center bg-background">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-background text-foreground p-8 flex justify-center items-center relative overflow-hidden">
            {/* Ambient Background */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-primary/10 rounded-full blur-[150px]" />
                <div className="absolute bottom-[-20%] left-[-10%] w-[50%] h-[50%] bg-secondary/10 rounded-full blur-[150px]" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-2xl bg-card/60 backdrop-blur-xl p-8 rounded-2xl border border-border shadow-2xl relative z-10"
            >
                <div className="flex items-center gap-4 mb-8 border-b border-border pb-6">
                    <div className="p-4 bg-primary/20 rounded-full border border-primary/50 text-primary shadow-[0_0_15px_rgba(0,243,255,0.3)]">
                        <User className="w-8 h-8" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-foreground drop-shadow-sm">Profile Settings</h1>
                        <p className="text-muted-foreground">Manage your account information</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        {/* Email (Read Only) */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                                <Mail className="w-4 h-4" /> Email
                            </label>
                            <input
                                {...register("email")}
                                disabled
                                className="w-full bg-muted/30 border border-border rounded-lg px-4 py-3 text-foreground opacity-70 cursor-not-allowed"
                            />
                        </div>

                        {/* Role (Read Only) */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                                <Shield className="w-4 h-4" /> Role
                            </label>
                            <input
                                {...register("role")}
                                disabled
                                className="w-full bg-muted/30 border border-border rounded-lg px-4 py-3 text-foreground opacity-70 cursor-not-allowed capitalize"
                            />
                        </div>

                        {/* Full Name */}
                        <div className="col-span-full space-y-2">
                            <label className="text-sm font-bold text-foreground flex items-center gap-2">
                                <User className="w-4 h-4 text-primary" /> Full Name
                            </label>
                            <input
                                {...register("full_name")}
                                className="w-full bg-background/50 border border-input rounded-lg px-4 py-3 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all placeholder:text-muted-foreground"
                                placeholder="John Doe"
                            />
                        </div>

                        {/* Phone Number */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-foreground flex items-center gap-2">
                                <Phone className="w-4 h-4 text-primary" /> Phone Number
                            </label>
                            <input
                                {...register("phone_number")}
                                className="w-full bg-background/50 border border-input rounded-lg px-4 py-3 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all placeholder:text-muted-foreground"
                                placeholder="+91 9876543210"
                            />
                        </div>

                        {/* Address */}
                        <div className="col-span-full space-y-2">
                            <label className="text-sm font-bold text-foreground flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-primary" /> Address
                            </label>
                            <textarea
                                {...register("address")}
                                rows={3}
                                className="w-full bg-background/50 border border-input rounded-lg px-4 py-3 text-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all placeholder:text-muted-foreground resize-none"
                                placeholder="123, Cyber Street, Tech City"
                            />
                        </div>
                    </div>

                    <div className="pt-6 border-t border-border flex justify-end gap-4">
                        <button
                            type="button"
                            onClick={() => window.history.back()}
                            className="px-6 py-3 rounded-xl font-bold text-muted-foreground hover:text-foreground transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex items-center gap-2 px-8 py-3 bg-primary text-primary-foreground rounded-xl font-bold uppercase tracking-wider shadow-[0_0_20px_rgba(0,243,255,0.3)] hover:opacity-90 transition-all hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                            Save Changes
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}
