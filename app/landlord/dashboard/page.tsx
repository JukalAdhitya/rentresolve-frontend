"use client";

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import Link from 'next/link';
import { Filter, Inbox, CheckCircle, Clock, ArrowRight } from 'lucide-react';
import clsx from 'clsx';
import { motion } from 'framer-motion';

export default function LandlordDashboard() {
    const [issues, setIssues] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, pending, resolved

    useEffect(() => {
        fetchIssues();
    }, []);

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

    const filteredIssues = issues.filter(issue => {
        if (filter === 'all') return true;
        if (filter === 'pending') return issue.status === 'pending' || issue.status === 'in_progress';
        if (filter === 'resolved') return issue.status === 'resolved';
        return true;
    });

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6"
            >
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground drop-shadow-sm">Issue Inbox</h2>
                    <p className="text-muted-foreground mt-1">Manage tenant requests and maintenance.</p>
                </div>

                <div className="flex bg-muted/50 p-1.5 rounded-xl border border-border backdrop-blur-md">
                    {['all', 'pending', 'resolved'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={clsx(
                                "px-6 py-2 text-sm font-bold uppercase tracking-wider rounded-lg transition-all relative z-10",
                                filter === f ? "text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            {filter === f && (
                                <motion.div
                                    layoutId="filter-pill"
                                    className="absolute inset-0 bg-primary rounded-lg -z-10"
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                />
                            )}
                            {f}
                        </button>
                    ))}
                </div>
            </motion.div>

            <motion.div
                layout
                className="rounded-2xl border border-border bg-card/60 backdrop-blur-xl shadow-2xl overflow-hidden"
            >
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left border-b border-border text-muted-foreground uppercase tracking-widest text-xs">
                            <tr>
                                <th className="px-6 py-5 font-bold">Tenant Issue</th>
                                <th className="px-6 py-5 font-bold">Location</th>
                                <th className="px-6 py-5 font-bold">Status</th>
                                <th className="px-6 py-5 font-bold">Date</th>
                                <th className="px-6 py-5 font-bold text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40">
                            {loading ? (
                                <tr><td colSpan={5} className="px-6 py-12 text-center text-muted-foreground animate-pulse">Loading inbox...</td></tr>
                            ) : filteredIssues.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-16 text-center text-muted-foreground">
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center border border-border">
                                                <Inbox className="w-8 h-8 text-muted-foreground" />
                                            </div>
                                            <p className="font-medium text-lg">No issues found</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredIssues.map((issue) => (
                                    <motion.tr
                                        layout
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        key={issue._id || issue.id}
                                        className="hover:bg-muted/40 transition-colors group"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-foreground mb-1 group-hover:text-primary transition-colors">{issue.title}</div>
                                            <div className="text-xs text-muted-foreground uppercase tracking-wide border border-border px-2 py-0.5 rounded inline-block bg-muted/30">{issue.issue_type}</div>
                                        </td>
                                        <td className="px-6 py-4 text-foreground/80">{issue.location}</td>
                                        <td className="px-6 py-4">
                                            <span className={clsx(`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-bold uppercase tracking-wider border`,
                                                issue.status === 'resolved' ? 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20' :
                                                    issue.status === 'in_progress' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20' :
                                                        'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20'
                                            )}>
                                                {issue.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-muted-foreground font-mono text-xs">{new Date(issue.created_at).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 text-right">
                                            <Link href={`/landlord/issues/${issue._id || issue.id}`} className="inline-flex items-center gap-2 text-primary hover:text-foreground font-bold text-xs uppercase tracking-wider group-hover:translate-x-1 transition-transform">
                                                Review
                                                <ArrowRight className="w-3 h-3" />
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
