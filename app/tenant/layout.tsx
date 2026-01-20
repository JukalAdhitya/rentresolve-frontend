"use client";

import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LayoutDashboard, PlusCircle, LogOut, User } from 'lucide-react';
import { ModeToggle } from '@/components/theme-toggle';

export default function TenantLayout({ children }: { children: React.ReactNode }) {
    const { user, isLoading, logout } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading && (!user || user.role !== 'tenant')) {
            router.push('/login');
        }
    }, [user, isLoading, router]);

    if (isLoading) return (
        <div className="flex min-h-screen items-center justify-center bg-background text-primary">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-background text-foreground overflow-hidden relative">
            {/* Ambient Background Glows */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[150px]" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-secondary/10 rounded-full blur-[150px]" />
            </div>

            <aside className="w-64 bg-sidebar/80 backdrop-blur-xl border-r border-sidebar-border z-10 flex flex-col transition-all duration-300">
                <div className="p-6 border-b border-sidebar-border">
                    <h1 className="text-2xl font-bold text-primary drop-shadow-sm tracking-tight">
                        RentResolve
                    </h1>
                    <p className="text-xs text-muted-foreground mt-1 uppercase tracking-widest">Tenant Portal</p>
                </div>
                <nav className="p-4 space-y-3 flex-1">
                    <Link href="/tenant/dashboard" className="flex items-center gap-3 p-3 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground rounded-xl transition-all group">
                        <LayoutDashboard className="h-5 w-5 group-hover:text-primary transition-colors" />
                        <span className="font-medium">Dashboard</span>
                    </Link>
                    <Link href="/tenant/new" className="flex items-center gap-3 p-3 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground rounded-xl transition-all group">
                        <PlusCircle className="h-5 w-5 group-hover:text-primary transition-colors" />
                        <span className="font-medium">New Issue</span>
                    </Link>
                    <Link href="/profile" className="flex items-center gap-3 p-3 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground rounded-xl transition-all group">
                        <User className="h-5 w-5 group-hover:text-primary transition-colors" />
                        <span className="font-medium">Profile</span>
                    </Link>
                </nav>
                <div className="p-4 border-t border-sidebar-border space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="px-2">
                            <p className="text-xs text-muted-foreground">Theme</p>
                        </div>
                        <ModeToggle />
                    </div>

                    <div className="px-2">
                        <p className="text-xs text-muted-foreground">Logged in as</p>
                        <Link href="/profile" className="text-sm font-semibold text-sidebar-foreground truncate hover:text-primary transition-colors block py-1">
                            {user?.email}
                        </Link>
                    </div>
                    <button onClick={logout} className="flex w-full items-center gap-3 p-3 text-destructive hover:bg-destructive/10 rounded-xl transition-all group">
                        <LogOut className="h-5 w-5" />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </aside>
            <main className="flex-1 p-8 overflow-y-auto relative z-10">
                {children}
            </main>
        </div>
    );
}
