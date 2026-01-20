"use client";

import { useEffect, useState, use } from 'react';
import api from '@/lib/api';
import { Loader2, Send, Check, AlertCircle, FileText, ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

export default function LandlordIssueDetails({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [issue, setIssue] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [replyParams, setReplyParams] = useState({ stance: 'will_fix', tone: 'professional' });
    const [generating, setGenerating] = useState(false);
    const [generatedReply, setGeneratedReply] = useState<any>(null);

    useEffect(() => {
        fetchIssue();
    }, [id]);

    const fetchIssue = async () => {
        try {
            const res = await api.get(`/issues/${id}`);
            setIssue(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (status: string) => {
        try {
            await api.patch(`/issues/${issue._id || issue.id}`, { status });
            fetchIssue(); // Refresh
        } catch (err) {
            alert('Failed to update status');
        }
    };

    const generateReply = async () => {
        setGenerating(true);
        try {
            const res = await api.post('/analyze/landlord', {
                issue_details: issue.description,
                landlord_stance: replyParams.stance,
                tone: replyParams.tone
            });
            setGeneratedReply(res.data);
        } catch (err) {
            alert('Failed to generate reply');
        } finally {
            setGenerating(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading details...</div>;
    if (!issue) return <div className="p-8 text-center text-slate-500">Issue not found</div>;

    return (
        <div className="space-y-8 max-w-5xl mx-auto pb-12 animate-in fade-in duration-500">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start justify-between border-b border-border pb-6"
            >
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-3xl font-bold text-foreground drop-shadow-sm">{issue.title}</h1>
                        <span className={clsx(
                            "inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-bold uppercase tracking-wider border",
                            issue.status === 'resolved' ? 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20' :
                                issue.status === 'in_progress' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20' :
                                    'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20'
                        )}>
                            {issue.status.replace('_', ' ')}
                        </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">Reported on {new Date(issue.created_at).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>{issue.location}</span>
                    </div>
                </div>
                <div className="flex gap-2">
                    {issue.status !== 'in_progress' && (
                        <button
                            onClick={() => updateStatus('in_progress')}
                            className="px-4 py-2 text-sm font-bold uppercase tracking-wider bg-card border border-border text-foreground rounded-lg hover:bg-muted/50 transition-all"
                        >
                            Mark In Progress
                        </button>
                    )}
                    {issue.status !== 'resolved' && (
                        <button
                            onClick={() => updateStatus('resolved')}
                            className="px-4 py-2 text-sm font-bold uppercase tracking-wider bg-green-600 text-white rounded-lg hover:bg-green-700 shadow-lg shadow-green-500/20 transition-all"
                        >
                            Resolve Issue
                        </button>
                    )}
                </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left: Complaint */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="space-y-6"
                >
                    <div className="bg-card/40 backdrop-blur-xl p-6 rounded-2xl border border-border shadow-sm">
                        <h3 className="font-bold text-foreground mb-4 flex items-center gap-2 text-sm uppercase tracking-widest">
                            <AlertCircle className="w-5 h-5 text-red-500" />
                            Tenant Complaint
                        </h3>
                        <div className="bg-red-500/5 p-4 rounded-xl border border-red-500/20 text-foreground/90 text-sm leading-relaxed mb-6">
                            {issue.description}
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div className="p-3 bg-muted/30 rounded-lg border border-border/50">
                                <span className="block text-xs uppercase text-muted-foreground font-bold mb-1">Type</span>
                                <span className="font-medium text-foreground">{issue.issue_type}</span>
                            </div>
                            <div className="p-3 bg-muted/30 rounded-lg border border-border/50">
                                <span className="block text-xs uppercase text-muted-foreground font-bold mb-1">Location</span>
                                <span className="font-medium text-foreground">{issue.location}</span>
                            </div>
                        </div>
                    </div>

                    {/* AI Reply Gen */}
                    <div className="bg-gradient-to-br from-slate-900 to-slate-800 dark:from-card dark:to-card/40 p-6 rounded-2xl border border-border shadow-xl relative overflow-hidden text-white dark:text-foreground">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-[50px] pointer-events-none"></div>

                        <h3 className="font-bold mb-1 flex items-center gap-2 relative z-10 text-lg">
                            <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                            AI Assistant
                        </h3>
                        <p className="text-white/60 dark:text-muted-foreground text-sm mb-6 relative z-10">Generate a professional response in seconds.</p>

                        <div className="space-y-4 relative z-10">
                            <div>
                                <label className="block text-xs font-bold text-white/40 dark:text-muted-foreground uppercase tracking-wider mb-1.5">Your Response Strategy</label>
                                <div className="relative">
                                    <select
                                        value={replyParams.stance}
                                        onChange={(e) => setReplyParams({ ...replyParams, stance: e.target.value })}
                                        className="block w-full rounded-xl border-0 bg-white/10 dark:bg-muted/30 py-3 pl-4 pr-10 text-white dark:text-foreground shadow-sm ring-1 ring-inset ring-white/10 dark:ring-border focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6 appearance-none"
                                    >
                                        <option value="will_fix" className="bg-slate-800 text-white">I will fix it soon</option>
                                        <option value="need_investigation" className="bg-slate-800 text-white">Need to investigate</option>
                                        <option value="deposit_deduction_valid" className="bg-slate-800 text-white">Deduction is valid</option>
                                        <option value="rent_increase_final" className="bg-slate-800 text-white">Rent increase is final</option>
                                        <option value="meet_to_discuss" className="bg-slate-800 text-white">Let's meet to discuss</option>
                                    </select>
                                    <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-white/50 dark:text-muted-foreground pointer-events-none" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-white/40 dark:text-muted-foreground uppercase tracking-wider mb-1.5">Tone</label>
                                <div className="relative">
                                    <select
                                        value={replyParams.tone}
                                        onChange={(e) => setReplyParams({ ...replyParams, tone: e.target.value })}
                                        className="block w-full rounded-xl border-0 bg-white/10 dark:bg-muted/30 py-3 pl-4 pr-10 text-white dark:text-foreground shadow-sm ring-1 ring-inset ring-white/10 dark:ring-border focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6 appearance-none"
                                    >
                                        <option value="professional" className="bg-slate-800 text-white">Professional & Helpful</option>
                                        <option value="firm" className="bg-slate-800 text-white">Firm & Direct</option>
                                        <option value="empathetic" className="bg-slate-800 text-white">Empathetic</option>
                                    </select>
                                    <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-white/50 dark:text-muted-foreground pointer-events-none" />
                                </div>
                            </div>
                            <button
                                onClick={generateReply}
                                disabled={generating}
                                className="w-full inline-flex justify-center items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold uppercase tracking-wider text-primary-foreground hover:opacity-90 shadow-lg shadow-primary/25 transition-all hover:scale-[1.02] mt-2 disabled:opacity-50"
                            >
                                {generating ? <Loader2 className="animate-spin h-5 w-5" /> : 'Generate Draft'}
                            </button>
                        </div>
                    </div>
                </motion.div>

                {/* Right: Output */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="space-y-6"
                >
                    {generatedReply ? (
                        <div className="bg-card/60 backdrop-blur-xl rounded-2xl border border-primary/20 shadow-lg p-6 space-y-6 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-primary"></div>
                            <h3 className="font-bold text-foreground flex items-center gap-2 text-lg">
                                <Check className="w-5 h-5 text-primary" />
                                Generated Draft
                            </h3>

                            <div className="space-y-6 text-sm">
                                <div>
                                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">WhatsApp / Chat</span>
                                    <div className="mt-2 bg-green-500/10 p-4 rounded-xl border border-green-500/20 text-foreground/90">
                                        {generatedReply.whatsapp_reply}
                                    </div>
                                </div>

                                <div>
                                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Email Response</span>
                                    <div className="mt-2 border border-border rounded-xl p-5 bg-muted/20">
                                        <div className="text-sm font-bold border-b border-border pb-2 mb-3 text-foreground">{generatedReply.email_reply_subject}</div>
                                        <div className="text-sm whitespace-pre-wrap text-muted-foreground leading-relaxed">{generatedReply.email_reply_body}</div>
                                    </div>
                                </div>

                                <div>
                                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Recommended Next Steps</span>
                                    <ul className="mt-2 space-y-2">
                                        {generatedReply.next_steps?.map((step: string, i: number) => (
                                            <li key={i} className="flex items-start gap-2 text-muted-foreground">
                                                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5"></div>
                                                {step}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed border-border rounded-2xl p-12 bg-muted/10">
                            <Send className="h-12 w-12 mb-4 opacity-20" />
                            <p className="font-bold text-lg text-muted-foreground">Waiting for generation...</p>
                            <p className="text-sm">Select options on the left to create a customized reply.</p>
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
}
