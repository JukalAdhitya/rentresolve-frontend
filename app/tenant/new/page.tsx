"use client";

import { useForm } from 'react-hook-form';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Loader2, Upload, FileText, CheckCircle } from 'lucide-react';

export default function NewIssuePage() {
    const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm();
    const [loading, setLoading] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);
    const [agreementText, setAgreementText] = useState<string | null>(null);
    const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "done" | "error">("idle");
    const router = useRouter();

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadStatus("uploading");
        setAnalyzing(true);

        const formData = new FormData();
        formData.append("file", file);

        try {
            const res = await api.post('/analyze/agreement', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setAgreementText(res.data.extracted_text);
            setValue("agreement_context", res.data.extracted_text); // For form submission if needed by backend
            setUploadStatus("done");
        } catch (err) {
            console.error(err);
            setUploadStatus("error");
            alert("Failed to analyze agreement.");
        } finally {
            setAnalyzing(false);
        }
    };

    const onSubmit = async (data: any) => {
        setLoading(true);
        try {
            await api.post('/issues/', {
                ...data,
                amount: data.amount ? parseFloat(data.amount) : null,
                agreement_content: agreementText // Include analyzed text
            });
            router.push('/tenant/dashboard');
        } catch (err) {
            console.error(err);
            alert('Failed to create issue');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
                <h2 className="text-3xl font-bold tracking-tight text-foreground drop-shadow-sm">Report a New Issue</h2>
                <p className="text-muted-foreground mt-2">Provide details to generate your professional complaint kit.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 bg-card/50 backdrop-blur-xl p-8 rounded-2xl border border-input shadow-2xl relative overflow-hidden">
                {/* Decorative border gradient */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-secondary to-primary opacity-50"></div>

                <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-6">
                    <div className="sm:col-span-4">
                        <label className="block text-sm font-medium leading-6 text-foreground/80 mb-2">Landlord Email <span className="text-destructive">*</span></label>
                        <input
                            {...register("landlord_email", { required: "Landlord email is required" })}
                            type="email"
                            placeholder="landlord@example.com"
                            className="block w-full rounded-lg border border-input bg-background/50 py-2.5 text-foreground ring-offset-background focus:ring-2 focus:ring-primary focus:border-transparent sm:text-sm px-4 transition-all hover:bg-background/80"
                        />
                        {errors.landlord_email && <p className="text-destructive text-xs mt-1">{String(errors.landlord_email.message)}</p>}
                        <p className="mt-2 text-xs text-muted-foreground">The issue will be visible only to this landlord.</p>
                    </div>

                    <div className="sm:col-span-6">
                        <label className="block text-sm font-medium leading-6 text-foreground/80 mb-2">Issue Title <span className="text-destructive">*</span></label>
                        <input
                            {...register("title", { required: "Title is required" })}
                            type="text"
                            placeholder="e.g. Broken AC, Deposit not returned"
                            className="block w-full rounded-lg border border-input bg-background/50 py-2.5 text-foreground ring-offset-background focus:ring-2 focus:ring-primary focus:border-transparent sm:text-sm px-4 transition-all hover:bg-background/80"
                        />
                        {errors.title && <p className="text-destructive text-xs mt-1">{String(errors.title.message)}</p>}
                    </div>

                    <div className="sm:col-span-3">
                        <label className="block text-sm font-medium leading-6 text-foreground/80 mb-2">Issue Type</label>
                        <select
                            {...register("issue_type", { required: true })}
                            className="block w-full rounded-lg border border-input bg-background/50 py-2.5 text-foreground ring-offset-background focus:ring-2 focus:ring-primary focus:border-transparent sm:text-sm px-3 transition-all [&>option]:bg-background [&>option]:text-foreground"
                        >
                            <option value="maintenance">Maintenance</option>
                            <option value="deposit">Deposit Return</option>
                            <option value="rent_dispute">Rent Dispute</option>
                            <option value="harassment">Harassment</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    <div className="sm:col-span-3">
                        <label className="block text-sm font-medium leading-6 text-foreground/80 mb-2">Tone</label>
                        <select
                            {...register("tone")}
                            className="block w-full rounded-lg border border-input bg-background/50 py-2.5 text-foreground ring-offset-background focus:ring-2 focus:ring-primary focus:border-transparent sm:text-sm px-3 transition-all [&>option]:bg-background [&>option]:text-foreground"
                        >
                            <option value="polite">Polite</option>
                            <option value="firm">Firm</option>
                            <option value="final_warning">Final Warning</option>
                        </select>
                    </div>

                    <div className="sm:col-span-3">
                        <label className="block text-sm font-medium leading-6 text-foreground/80 mb-2">Location</label>
                        <input
                            {...register("location", { required: true })}
                            type="text"
                            className="block w-full rounded-lg border border-input bg-background/50 py-2.5 text-foreground ring-offset-background focus:ring-2 focus:ring-primary focus:border-transparent sm:text-sm px-4 transition-all hover:bg-background/80"
                        />
                    </div>

                    <div className="sm:col-span-3">
                        <label className="block text-sm font-medium leading-6 text-foreground/80 mb-2">Amount (if applicable)</label>
                        <div className="relative rounded-md shadow-sm">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <span className="text-muted-foreground sm:text-sm">₹</span>
                            </div>
                            <input
                                {...register("amount")}
                                type="number"
                                placeholder="0.00"
                                className="block w-full rounded-lg border border-input bg-background/50 py-2.5 pl-8 text-foreground ring-offset-background focus:ring-2 focus:ring-primary focus:border-transparent sm:text-sm px-4 transition-all hover:bg-background/80"
                            />
                        </div>
                    </div>

                    <div className="sm:col-span-3">
                        <label className="block text-sm font-medium leading-6 text-foreground/80 mb-2">Date of Incident</label>
                        <input
                            {...register("date_incident")}
                            type="date"
                            className="block w-full rounded-lg border border-input bg-background/50 py-2.5 text-foreground ring-offset-background focus:ring-2 focus:ring-primary focus:border-transparent sm:text-sm px-4 transition-all hover:bg-background/80 dark:[color-scheme:dark]"
                        />
                    </div>

                    <div className="col-span-full">
                        <label className="block text-sm font-medium leading-6 text-foreground/80 mb-2">Description <span className="text-muted-foreground text-xs font-normal">(Optional)</span></label>
                        <textarea
                            {...register("description")}
                            rows={4}
                            className="block w-full rounded-lg border border-input bg-background/50 py-2.5 text-foreground ring-offset-background focus:ring-2 focus:ring-primary focus:border-transparent sm:text-sm px-4 transition-all hover:bg-background/80"
                            placeholder="Describe what happened..."
                        />
                    </div>
                </div>

                <div className="bg-primary/10 p-6 rounded-xl border border-primary/20 backdrop-blur-sm">
                    <h3 className="text-sm font-bold text-primary mb-2 flex items-center gap-2 uppercase tracking-wide">
                        <FileText className="h-4 w-4" />
                        Upload Lease Agreement (Optional)
                    </h3>
                    <p className="text-xs text-muted-foreground mb-4">
                        Upload your lease agreement (PDF/Doc) so our AI can check for relevant clauses to strengthen your complaint.
                    </p>

                    <div className="flex items-center gap-4">
                        <label className="relative cursor-pointer rounded-lg bg-background/40 border border-input font-semibold text-primary hover:text-foreground transition-all hover:bg-primary/20 group overflow-hidden">
                            <div className="absolute inset-0 bg-primary/10 translate-y-full group-hover:translate-y-0 transition-transform"></div>
                            <span className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium relative z-10">
                                <Upload className="h-4 w-4" />
                                {uploadStatus === 'uploading' ? 'Analyzing...' : 'Choose File'}
                            </span>
                            <input type="file" className="sr-only" onChange={handleFileUpload} accept=".pdf,.txt,.doc,.docx" />
                        </label>

                        {uploadStatus === 'done' && (
                            <span className="text-xs text-green-500 flex items-center gap-1 font-bold animate-pulse">
                                <CheckCircle className="h-4 w-4" />
                                Analysis Complete
                            </span>
                        )}
                        {uploadStatus === 'error' && <span className="text-xs text-destructive font-bold">Upload Failed</span>}
                    </div>

                    {agreementText && (
                        <div className="mt-4 p-3 bg-background/40 rounded border border-border">
                            <p className="text-xs text-muted-foreground font-mono">
                                <span className="font-bold text-primary">Extracted Context:</span> {agreementText.slice(0, 100)}...
                            </p>
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-end gap-x-4 pt-4 border-t border-border">
                    <button type="button" onClick={() => router.back()} className="text-sm font-semibold leading-6 text-muted-foreground hover:text-foreground transition-colors">Cancel</button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground uppercase tracking-wider hover:opacity-90 shadow-lg shadow-primary/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
                    >
                        {loading ? <Loader2 className="animate-spin h-5 w-5" /> : 'Create & Generate Kit'}
                    </button>
                </div>
            </form>
        </div>
    );
}
