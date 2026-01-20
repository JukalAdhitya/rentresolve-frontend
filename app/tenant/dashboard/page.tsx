"use client";

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import Link from 'next/link';
import { Plus, Clock, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function TenantDashboard() {
    const [issues, setIssues] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchIssues = async () => {
            try {
                const res = await api.get('/issues/');
                setIssues(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchIssues();
    }, []);

    const stats = [
        { label: 'Open Issues', value: issues.filter(i => i.status === 'pending' || i.status === 'in_progress').length, icon: AlertCircle, color: 'text-orange-500 dark:text-orange-400', bg: 'bg-orange-500/10' },
        { label: 'Resolved', value: issues.filter(i => i.status === 'resolved').length, icon: CheckCircle, color: 'text-green-500 dark:text-green-400', bg: 'bg-green-500/10' },
    ];

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between"
            >
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground drop-shadow-sm">Dashboard</h2>
                    <p className="text-muted-foreground mt-1">Status overview & activity.</p>
                </div>
                <Link href="/tenant/new" className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground uppercase tracking-wider hover:opacity-90 shadow-lg shadow-primary/25 transition-all hover:scale-105 active:scale-95">
                    <Plus className="h-5 w-5" />
                    Raise New Issue
                </Link>
            </motion.div>

            {/* Stats Grid */}
            <div className="grid gap-6 md:grid-cols-3">
                {stats.map((stat, i) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="rounded-2xl border border-border bg-card/60 backdrop-blur-xl p-6 shadow-sm hover:border-primary/50 transition-all group"
                    >
                        <div className="flex items-center gap-4">
                            <div className={`p-4 rounded-xl ${stat.bg} group-hover:scale-110 transition-transform`}>
                                <stat.icon className={`h-8 w-8 ${stat.color} drop-shadow-sm`} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">{stat.label}</p>
                                <p className="text-3xl font-bold text-foreground mt-1">{stat.value}</p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Issues List */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="rounded-2xl border border-border bg-card/40 backdrop-blur-md shadow-xl overflow-hidden"
            >
                <div className="p-6 border-b border-border flex items-center justify-between bg-muted/30">
                    <h3 className="text-lg font-bold text-foreground tracking-wide">Recent Issues</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="px-6 py-4 font-semibold text-muted-foreground uppercase tracking-wider text-xs">Title</th>
                                <th className="px-6 py-4 font-semibold text-muted-foreground uppercase tracking-wider text-xs">Status</th>
                                <th className="px-6 py-4 font-semibold text-muted-foreground uppercase tracking-wider text-xs">Date created</th>
                                <th className="px-6 py-4 font-semibold text-muted-foreground uppercase tracking-wider text-xs">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40">
                            {loading ? (
                                <tr><td colSpan={4} className="px-6 py-12 text-center text-muted-foreground animate-pulse">Loading data streams...</td></tr>
                            ) : issues.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center border border-border">
                                                <CheckCircle className="w-8 h-8 text-muted-foreground" />
                                            </div>
                                            <p className="text-lg">All systems nominal. No active issues.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                issues.map((issue, idx) => (
                                    <motion.tr
                                        key={issue._id || issue.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.1 * idx }}
                                        className="hover:bg-muted/40 transition-colors group border-l-2 border-transparent hover:border-primary"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-foreground text-base">{issue.title}</div>
                                            <div className="text-xs text-primary/80 font-mono mt-1">{issue.issue_type}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center rounded-lg px-3 py-1 text-xs font-bold uppercase tracking-wider shadow-sm ${issue.status === 'resolved' ? 'bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20' :
                                                issue.status === 'in_progress' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20' :
                                                    'bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20'
                                                }`}>
                                                {issue.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-muted-foreground flex items-center gap-2 font-mono text-xs">
                                            <Clock className="w-3 h-3" />
                                            {new Date(issue.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <Link href={`/tenant/issues/${issue._id || issue.id}`} className="inline-flex items-center gap-1 text-primary hover:text-foreground font-bold group-hover:translate-x-1 transition-transform">
                                                DETAILS
                                                <ArrowRight className="w-4 h-4" />
                                            </Link>
                                        </td>
                                    </motion.tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
}
