"use client";

import { useEffect, useState, use } from 'react';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import { Loader2, Copy, Check, Send, AlertTriangle, FileText, ChevronRight, MessageSquare, Clock, Upload } from 'lucide-react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

export default function IssueDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [issue, setIssue] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [emailSending, setEmailSending] = useState(false);
    const [activeTab, setActiveTab] = useState('whatsapp');
    const [copied, setCopied] = useState(false);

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

    const generateKit = async () => {
        setGenerating(true);
        try {
            const res = await api.post('/analyze/tenant', {
                location: issue.location,
                issue_type: issue.issue_type,
                amount: issue.amount?.toString(),
                date: issue.date_incident || new Date().toISOString(),
                description: issue.description,
                tone: 'firm',
                agreement_context: issue.agreement_content
            });

            const kit = res.data;
            setIssue({ ...issue, complaint_kit: kit });
        } catch (err) {
            console.error(err);
            alert('Failed to generate kit');
        } finally {
            setGenerating(false);
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const sendEmail = async () => {
        if (!issue.complaint_kit) return;

        // Use the landlord email from issue if available, else prompt
        const recipient = issue.landlord_email || prompt("Enter landlord email:");
        if (!recipient) return;

        setEmailSending(true);
        try {
            await api.post('/email/send', {
                to: recipient,
                subject: issue.complaint_kit.email_subject,
                body: issue.complaint_kit.email_body,
                issue_id: issue._id || issue.id
            });
            alert('Email queued!');
        } catch (err) {
            alert('Failed to send email');
        } finally {
            setEmailSending(false);
        }
    };

    if (loading) return (
        <div className="flex min-h-[50vh] items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
    );
    if (!issue) return <div className="p-8 text-center text-muted-foreground">Issue not found</div>;

    const strengthScore = issue.complaint_kit?.complaint_strength_score || 0;
    const scoreColor = strengthScore > 75 ? 'text-green-500 dark:text-green-400' : strengthScore > 50 ? 'text-yellow-500 dark:text-yellow-400' : 'text-red-500 dark:text-red-400';
    const scoreBorder = strengthScore > 75 ? 'border-green-500 dark:border-green-400' : strengthScore > 50 ? 'border-yellow-500 dark:border-yellow-400' : 'border-red-500 dark:border-red-400';

    return (
        <div className="space-y-8 max-w-6xl mx-auto pb-12 animate-in fade-in duration-500">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col md:flex-row items-start justify-between border-b border-border pb-6 gap-4"
            >
                <div>
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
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
                        <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {new Date(issue.created_at).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>{issue.location}</span>
                    </div>
                </div>

                {issue.complaint_kit && (
                    <button
                        onClick={async () => {
                            try {
                                const res = await api.get(`/issues/${id}/export`, { responseType: 'blob' });
                                const url = window.URL.createObjectURL(new Blob([res.data]));
                                const link = document.createElement('a');
                                link.href = url;
                                link.setAttribute('download', `RentResolve_Case_${id}.pdf`);
                                document.body.appendChild(link);
                                link.click();
                            } catch (err) {
                                alert('Failed to export PDF');
                            }
                        }}
                        className="flex items-center gap-2 bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 px-4 py-2.5 rounded-xl font-bold uppercase tracking-wider text-xs transition-all hover:scale-105"
                    >
                        <FileText className="w-4 h-4" />
                        Export Resolution Pack
                    </button>
                )}
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Col: Details */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="space-y-6"
                >
                    <div className="bg-card/40 backdrop-blur-xl p-6 rounded-2xl border border-border shadow-md relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-[50px] pointer-events-none"></div>

                        <h3 className="font-bold text-foreground mb-4 flex items-center gap-2 uppercase tracking-widest text-sm">
                            <FileText className="w-5 h-5 text-primary" />
                            Issue Details
                        </h3>
                        <div className="space-y-6 text-sm">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <span className="block text-muted-foreground text-xs uppercase tracking-wider font-semibold mb-1">Type</span>
                                    <span className="font-medium text-foreground bg-secondary/50 px-2 py-1 rounded inline-block">{issue.issue_type}</span>
                                </div>
                                <div>
                                    <span className="block text-muted-foreground text-xs uppercase tracking-wider font-semibold mb-1">Amount</span>
                                    <span className="font-medium text-foreground">{issue.amount ? `₹${issue.amount}` : 'N/A'}</span>
                                </div>
                            </div>
                            <div>
                                <span className="block text-muted-foreground text-xs uppercase tracking-wider font-semibold mb-2">Description</span>
                                <p className="text-foreground/90 leading-relaxed bg-muted/30 p-4 rounded-lg border border-border/50 backdrop-blur-sm">{issue.description}</p>
                            </div>
                            {issue.landlord_email && (
                                <div>
                                    <span className="block text-muted-foreground text-xs uppercase tracking-wider font-semibold mb-1">Landlord Email</span>
                                    <p className="text-primary font-mono bg-primary/10 px-2 py-1 rounded inline-block">{issue.landlord_email}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {!issue.complaint_kit && (
                        <div className="bg-gradient-to-br from-primary/20 via-blue-900/10 to-secondary/20 p-6 rounded-2xl border border-primary/30 text-center relative overflow-hidden shadow-sm">
                            <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20"></div>
                            <div className="relative z-10">
                                <h3 className="font-bold text-foreground mb-2 text-lg drop-shadow-sm">AI Legal Analysis</h3>
                                <p className="text-sm text-muted-foreground mb-6">Generate a legally robust complaint kit with a Complaint Strength Score.</p>
                                <button
                                    onClick={generateKit}
                                    disabled={generating}
                                    className="w-full inline-flex justify-center items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground uppercase tracking-wider hover:opacity-90 shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {generating ? <Loader2 className="animate-spin h-5 w-5" /> : 'Generate Complaint Kit'}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Legal Score Card (Only if generated) */}
                    {issue.complaint_kit && (
                        <div className="bg-card/40 backdrop-blur-xl p-6 rounded-2xl border border-border shadow-md text-center">
                            <h3 className="font-bold text-muted-foreground uppercase tracking-widest text-xs mb-4">Complaint Strength Score (Non-Legal)</h3>
                            <div className={`relative inline-flex items-center justify-center w-32 h-32 rounded-full border-8 ${scoreBorder} bg-background/50 shadow-lg ${scoreColor}`}>
                                <div className="text-center">
                                    <span className="text-4xl font-bold">{strengthScore}</span>
                                    <span className="block text-xs uppercase opacity-70">/ 100</span>
                                </div>
                            </div>
                            <p className="mt-4 text-sm text-muted-foreground">
                                {strengthScore > 75 ? "Strong case. High likelihood of resolution." : strengthScore > 50 ? "Moderate case. Ensure all evidence is gathered." : "Weak case. Consider gathering more evidence."}
                            </p>
                        </div>
                    )}
                </motion.div>

                {/* Right Col: Kit */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="lg:col-span-2"
                >
                    {issue.complaint_kit ? (
                        <div className="bg-card/80 backdrop-blur-xl rounded-2xl border border-border shadow-xl overflow-hidden flex flex-col h-full min-h-[600px] relative">
                            {/* Content Glow */}
                            <div className="absolute top-[-20%] right-[-20%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[100px] pointer-events-none"></div>

                            {/* Phase 3: Vertical Timeline (Dynamic) */}
                            {activeTab === 'timeline' && issue.timeline_events && issue.timeline_events.length > 0 ? (
                                <div className="p-8 h-full overflow-y-auto">
                                    <div className="space-y-8 pl-4">
                                        {issue.timeline_events.map((event: any, i: number) => (
                                            <div key={i} className="relative pl-8 group">
                                                {/* Line */}
                                                {i !== issue.timeline_events.length - 1 && (
                                                    <div className="absolute left-[7px] top-6 bottom-[-32px] w-[2px] bg-border group-hover:bg-primary/50 transition-colors"></div>
                                                )}

                                                {/* Dot */}
                                                <div className="absolute left-0 top-1 w-4 h-4 rounded-full border-2 border-primary bg-background group-hover:scale-110 group-hover:bg-primary transition-all shadow-[0_0_10px_rgba(var(--primary),0.3)]"></div>

                                                {/* Content */}
                                                <div className="space-y-1">
                                                    <span className="text-xs text-muted-foreground font-mono">{new Date(event.date).toLocaleString()}</span>
                                                    <h4 className="text-base font-bold text-foreground group-hover:text-primary transition-colors">{event.title}</h4>
                                                    <p className="text-sm text-foreground/80 bg-muted/40 p-3 rounded-lg border border-border/50 group-hover:border-primary/20 transition-all shadow-sm">
                                                        {event.description}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : null}

                            <div className="border-b border-border bg-muted/20 flex p-2 gap-2 overflow-x-auto relative z-10">
                                {[
                                    { id: 'whatsapp', label: 'WhatsApp', icon: MessageSquare },
                                    { id: 'email', label: 'Email Draft', icon: Send },
                                    { id: 'checklist', label: 'Evidence', icon: Check },
                                    { id: 'timeline', label: 'AI Timeline', icon: Clock }, // Renamed to clarify distinction from Case Timeline
                                    { id: 'case_timeline', label: 'Case History', icon: FileText }
                                ].map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={clsx(
                                            "flex-1 px-4 py-3 text-sm font-bold uppercase tracking-wider rounded-lg flex items-center justify-center gap-2 transition-all whitespace-nowrap",
                                            activeTab === tab.id
                                                ? 'bg-primary/20 text-primary border border-primary/30 shadow-sm'
                                                : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'
                                        )}
                                    >
                                        <tab.icon className="w-4 h-4" />
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            <div className="p-8 flex-1 relative z-10 overflow-y-auto max-h-[700px]">
                                {activeTab === 'whatsapp' && (
                                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                                        <div className="bg-[#1F2C34] p-6 rounded-2xl rounded-tr-none text-base border border-white/5 text-gray-200 shadow-xl font-sans relative">
                                            {/* WhatsApp Bubble Triangle */}
                                            <div className="absolute top-0 right-[-10px] w-0 h-0 border-t-[15px] border-t-[#1F2C34] border-r-[15px] border-r-transparent"></div>
                                            <pre className="whitespace-pre-wrap font-sans">{issue.complaint_kit.whatsapp_message}</pre>
                                            <div className="mt-2 text-right text-xs text-gray-500">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                        </div>
                                        <div className="flex justify-end">
                                            <button
                                                onClick={() => copyToClipboard(issue.complaint_kit.whatsapp_message)}
                                                className="inline-flex items-center gap-2 text-sm font-bold text-primary-foreground bg-primary px-4 py-2 rounded-lg hover:opacity-90 transition-colors shadow-lg"
                                            >
                                                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                                                Copy Message
                                            </button>
                                        </div>
                                    </motion.div>
                                )}

                                {activeTab === 'email' && (
                                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                                        <div className="border border-border rounded-2xl p-8 shadow-inner bg-background/50">
                                            <div className="mb-6 grid gap-2">
                                                <div className="flex items-center gap-4">
                                                    <span className="text-muted-foreground uppercase text-xs font-bold w-16 text-right">Subject:</span>
                                                    <div className="font-medium text-foreground flex-1 border-b border-border pb-1">{issue.complaint_kit.email_subject}</div>
                                                </div>
                                            </div>
                                            <div className="whitespace-pre-wrap text-sm text-foreground/90 leading-7 font-mono">
                                                {issue.complaint_kit.email_body}
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap gap-4 justify-end">
                                            <button
                                                onClick={() => copyToClipboard(`${issue.complaint_kit.email_subject}\n\n${issue.complaint_kit.email_body}`)}
                                                className="inline-flex items-center gap-2 text-sm font-bold text-foreground bg-secondary px-5 py-3 rounded-xl hover:bg-secondary/80 border border-border transition-colors"
                                            >
                                                <Copy className="h-4 w-4" /> Copy Content
                                            </button>
                                            <button
                                                onClick={sendEmail}
                                                disabled={emailSending}
                                                className="inline-flex items-center gap-2 text-sm font-bold bg-primary text-primary-foreground px-6 py-3 rounded-xl hover:opacity-90 shadow-lg transition-all hover:-translate-y-0.5"
                                            >
                                                {emailSending ? <Loader2 className="animate-spin h-4 w-4" /> : <Send className="h-4 w-4" />}
                                                Send Actual Email
                                            </button>
                                        </div>
                                    </motion.div>
                                )}

                                {activeTab === 'checklist' && (
                                    <div className="space-y-8">
                                        {/* AI Checklist */}
                                        <div className="space-y-4">
                                            <h4 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">AI Recommended Evidence</h4>
                                            <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                                                {issue.complaint_kit.evidence_checklist.map((item: string, i: number) => (
                                                    <li key={i} className="flex items-start gap-4 p-4 rounded-xl hover:bg-muted/30 transition-colors border border-border/50 hover:border-primary/30 group">
                                                        <div className="mt-0.5 p-1 rounded bg-primary/20 border border-primary/50 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                                            <Check className="w-3 h-3" />
                                                        </div>
                                                        <span className="text-sm text-foreground/90 transition-colors">{item}</span>
                                                    </li>
                                                ))}
                                            </motion.ul>
                                        </div>

                                        {/* Upload Vault */}
                                        <div className="space-y-4 pt-6 border-t border-border">
                                            <div className="flex items-center justify-between">
                                                <h4 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Evidence Vault</h4>
                                                <label className="cursor-pointer inline-flex items-center gap-2 text-xs font-bold bg-primary/10 text-primary px-3 py-1.5 rounded-lg hover:bg-primary/20 transition-colors">
                                                    <input
                                                        type="file"
                                                        className="hidden"
                                                        onChange={async (e) => {
                                                            if (!e.target.files?.[0]) return;
                                                            const formData = new FormData();
                                                            formData.append('file', e.target.files[0]);
                                                            try {
                                                                await api.post(`/issues/${issue._id || issue.id}/evidence`, formData, {
                                                                    headers: { 'Content-Type': 'multipart/form-data' }
                                                                });
                                                                fetchIssue(); // Refresh to show new file
                                                            } catch (err) {
                                                                alert('Upload failed');
                                                            }
                                                        }}
                                                    />
                                                    <Upload className="w-3 h-3" /> Upload File
                                                </label>
                                            </div>

                                            {issue.evidence_files && issue.evidence_files.length > 0 ? (
                                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                                    {issue.evidence_files.map((file: any, i: number) => (
                                                        <a
                                                            key={i}
                                                            href={file.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="block group relative aspect-square bg-muted/30 rounded-xl border border-border overflow-hidden hover:border-primary/50 transition-all"
                                                        >
                                                            {file.type.startsWith('image/') ? (
                                                                <img src={file.url} alt={file.filename} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                                                            ) : (
                                                                <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground p-4 text-center">
                                                                    <FileText className="w-8 h-8 mb-2 opacity-50" />
                                                                    <span className="text-xs break-all line-clamp-2">{file.filename}</span>
                                                                </div>
                                                            )}
                                                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                                <span className="text-white text-xs font-bold uppercase tracking-wider">View</span>
                                                            </div>
                                                        </a>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="text-center py-8 border-2 border-dashed border-border rounded-xl bg-muted/10">
                                                    <p className="text-xs text-muted-foreground">No evidence uploaded yet.</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'timeline' && (
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-0 pl-4 border-l-2 border-border ml-4 py-2">
                                        <h4 className="font-bold mb-4 text-primary">AI Suggested Escalation</h4>
                                        {issue.complaint_kit.escalation_timeline.map((item: string, i: number) => (
                                            <div key={i} className="group relative pl-8 pb-8 last:pb-0">
                                                <div className="absolute left-[-9px] top-1 w-4 h-4 rounded-full bg-background border-2 border-primary group-hover:scale-125 transition-transform shadow-sm"></div>
                                                <p className="text-sm text-foreground/90 bg-muted/30 p-4 rounded-xl border border-border group-hover:border-primary/30 transition-colors shadow-sm">{item}</p>
                                            </div>
                                        ))}
                                    </motion.div>
                                )}

                                {/* Case History View */}
                                {activeTab === 'case_timeline' && (
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 h-full overflow-y-auto">
                                        {!issue.timeline_events || issue.timeline_events.length === 0 ? (
                                            <div className="text-center text-muted-foreground p-8">No history recorded yet.</div>
                                        ) : (
                                            <div className="space-y-8 pl-4">
                                                {issue.timeline_events.map((event: any, i: number) => (
                                                    <div key={i} className="relative pl-8 group">
                                                        {/* Line */}
                                                        {i !== issue.timeline_events.length - 1 && (
                                                            <div className="absolute left-[7px] top-6 bottom-[-32px] w-[2px] bg-border group-hover:bg-primary/50 transition-colors"></div>
                                                        )}

                                                        {/* Dot */}
                                                        <div className="absolute left-0 top-1 w-4 h-4 rounded-full border-2 border-primary bg-background group-hover:scale-110 group-hover:bg-primary transition-all shadow-[0_0_10px_rgba(var(--primary),0.3)]"></div>

                                                        {/* Content */}
                                                        <div className="space-y-1">
                                                            <span className="text-xs text-muted-foreground font-mono">{new Date(event.date).toLocaleString()}</span>
                                                            <h4 className="text-base font-bold text-foreground group-hover:text-primary transition-colors">{event.title}</h4>
                                                            <p className="text-sm text-foreground/80 bg-muted/40 p-3 rounded-lg border border-border/50 group-hover:border-primary/20 transition-all shadow-sm">
                                                                {event.description}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </motion.div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed border-border rounded-2xl p-12 bg-muted/10">
                            <AlertTriangle className="h-16 w-16 mb-4 opacity-20" />
                            <p className="font-bold text-lg text-muted-foreground">Analysis Pending</p>
                            <p className="text-sm">Click "Generate Complaint Kit" to analyze your case.</p>
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
}
