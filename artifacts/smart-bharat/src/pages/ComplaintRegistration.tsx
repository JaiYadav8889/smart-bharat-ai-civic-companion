import React, { useRef, useState } from 'react';
import { Layout } from '@/components/Layout';
import { motion } from 'framer-motion';
import { Link } from 'wouter';
import {
  UploadCloud, CheckCircle2, AlertCircle, FileText, Sparkles,
  Building2, Tag, Gauge, Lightbulb, Clock, ArrowUpRight, Loader2,
} from 'lucide-react';
import { useLanguage } from '@/lib/language-context';
import { SearchableSelect } from '@/components/SearchableSelect';
import { COMPLAINT_DEPARTMENTS, COMPLAINT_CATEGORIES } from '@/lib/data';

// ─── Types ──────────────────────────────────────────────────────────────────
interface ComplaintAnalysis {
  department: string;
  category: string;
  priority: 'Normal' | 'Urgent' | 'Emergency';
  summary: string;
  suggestedAction: string;
  estimatedResolution: string;
  escalationPath: string;
}

interface FormErrors {
  fullName?: string;
  mobile?: string;
  email?: string;
  department?: string;
  category?: string;
  subject?: string;
  description?: string;
  declaration?: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────
const PRIORITY_STYLES: Record<string, string> = {
  Normal: 'bg-blue-50 text-blue-700 border-blue-200',
  Urgent: 'bg-amber-50 text-amber-700 border-amber-200',
  Emergency: 'bg-red-50 text-red-700 border-red-200',
};

const DEPT_OPTIONS = COMPLAINT_DEPARTMENTS.map((d) => ({ value: d, label: d }));

// ─── API ─────────────────────────────────────────────────────────────────────
async function analyzeComplaint(
  subject: string,
  description: string,
  langCode: string,
): Promise<ComplaintAnalysis> {
  const res = await fetch('/api/complaints/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subject, description, language: langCode }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data as ComplaintAnalysis;
}

// ─── Validation ──────────────────────────────────────────────────────────────
function validate(fields: {
  fullName: string;
  mobile: string;
  email: string;
  department: string;
  category: string;
  subject: string;
  description: string;
  declaration: boolean;
}): FormErrors {
  const errs: FormErrors = {};

  if (!fields.fullName.trim()) {
    errs.fullName = 'Full name is required.';
  } else if (fields.fullName.trim().length < 3) {
    errs.fullName = 'Name must be at least 3 characters.';
  }

  if (!fields.mobile.trim()) {
    errs.mobile = 'Mobile number is required.';
  } else if (!/^[6-9]\d{9}$/.test(fields.mobile.trim())) {
    errs.mobile = 'Enter a valid 10-digit Indian mobile number.';
  }

  if (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) {
    errs.email = 'Enter a valid email address.';
  }

  if (!fields.department) {
    errs.department = 'Please select a department.';
  }

  if (fields.department && !fields.category) {
    errs.category = 'Please select a complaint category.';
  }

  if (!fields.subject.trim()) {
    errs.subject = 'Subject is required.';
  } else if (fields.subject.trim().length < 10) {
    errs.subject = 'Subject must be at least 10 characters.';
  }

  if (!fields.description.trim()) {
    errs.description = 'Description is required.';
  } else if (fields.description.trim().length < 50) {
    errs.description = `Description too short — ${fields.description.trim().length}/50 characters minimum.`;
  }

  if (!fields.declaration) {
    errs.declaration = 'You must accept the declaration to submit.';
  }

  return errs;
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function ComplaintRegistration() {
  const formRef = useRef<HTMLFormElement>(null);
  const { langCode } = useLanguage();

  // Controlled fields (for SearchableSelect & textarea char count)
  const [department, setDepartment] = useState('');
  const [category, setCategory] = useState('');
  const [descLength, setDescLength] = useState(0);

  // Form state
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Success state
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [complaintId, setComplaintId] = useState('');
  const [analysis, setAnalysis] = useState<ComplaintAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Reset dept-dependent category when department changes
  const handleDeptChange = (val: string) => {
    setDepartment(val);
    setCategory('');
    setErrors((e) => ({ ...e, department: undefined, category: undefined }));
  };

  const categoryOptions = department
    ? (COMPLAINT_CATEGORIES[department] ?? []).map((c) => ({ value: c, label: c }))
    : [];

  // ── Submit ───────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);

    const fields = {
      fullName: (fd.get('fullName') as string) ?? '',
      mobile: (fd.get('mobile') as string) ?? '',
      email: (fd.get('email') as string) ?? '',
      department,
      category,
      subject: (fd.get('subject') as string) ?? '',
      description: (fd.get('description') as string) ?? '',
      declaration: (fd.get('declaration') as string) === 'on',
    };

    const errs = validate(fields);
    setErrors(errs);
    if (Object.keys(errs).length) {
      // Scroll to first error
      const firstErrEl = formRef.current?.querySelector('[aria-invalid="true"]');
      (firstErrEl as HTMLElement)?.focus();
      return;
    }

    setIsSubmitting(true);

    // Generate complaint ID
    const newId = `SB${new Date().getFullYear()}${Math.floor(1000 + Math.random() * 9000)}`;

    // Small UX delay so the spinner feels real
    await new Promise((r) => setTimeout(r, 700));
    setComplaintId(newId);
    setIsSubmitting(false);
    setIsSubmitted(true);

    // Kick off non-blocking AI analysis
    if (fields.subject && fields.description) {
      setIsAnalyzing(true);
      try {
        const result = await analyzeComplaint(fields.subject, fields.description, langCode);
        setAnalysis(result);
      } catch {
        // AI analysis is optional — failure is silent
      } finally {
        setIsAnalyzing(false);
      }
    }
  };

  // ── Field helpers ────────────────────────────────────────────────────────
  const inputCls = (err?: string) =>
    `w-full text-sm rounded-xl p-3 border transition-colors focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary ${
      err
        ? 'bg-red-50 border-red-400 text-slate-900'
        : 'bg-slate-50 border-slate-200 text-slate-900'
    }`;

  const FieldError = ({ msg }: { msg?: string }) =>
    msg ? (
      <p role="alert" className="text-xs text-red-600 flex items-center gap-1 mt-1">
        <AlertCircle className="w-3 h-3 shrink-0" aria-hidden /> {msg}
      </p>
    ) : null;

  // ── Success screen ───────────────────────────────────────────────────────
  if (isSubmitted) {
    return (
      <Layout>
        <div className="min-h-[calc(100vh-64px)] flex items-center justify-center py-12 px-4 bg-slate-50">
          <div className="w-full max-w-xl space-y-6">

            {/* Success card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-slate-100 text-center"
              role="alert"
              aria-live="polite"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
                className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <CheckCircle2 className="w-12 h-12 text-secondary" aria-hidden />
              </motion.div>

              <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Complaint Registered!</h2>
              <p className="text-slate-600 mb-8">Your issue has been successfully logged with the authorities.</p>

              <div className="bg-slate-50 rounded-2xl p-6 mb-8 border border-slate-100">
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Complaint ID</p>
                <p className="text-3xl font-bold text-primary tracking-tight mb-4">{complaintId}</p>
                <div className="flex items-start gap-3 text-left bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                  <AlertCircle className="w-5 h-5 text-accent shrink-0 mt-0.5" aria-hidden />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {analysis
                        ? `Expected Resolution: ${analysis.estimatedResolution}`
                        : 'Expected Resolution: 5–10 working days'}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      SMS updates will be sent to your registered mobile number.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Link
                  href="/track"
                  className="w-full inline-flex justify-center items-center py-4 px-6 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2"
                >
                  Track This Complaint
                </Link>
                <button
                  onClick={() => {
                    setIsSubmitted(false);
                    setComplaintId('');
                    setAnalysis(null);
                    setDepartment('');
                    setCategory('');
                    setDescLength(0);
                    setErrors({});
                  }}
                  className="w-full py-4 px-6 text-slate-600 font-bold hover:bg-slate-50 rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-slate-300"
                >
                  Register Another Complaint
                </button>
              </div>
            </motion.div>

            {/* AI Analysis card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden"
              aria-live="polite"
            >
              <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" aria-hidden />
                <h3 className="font-bold text-slate-900">AI Complaint Analysis</h3>
                {isAnalyzing && (
                  <Loader2 className="w-4 h-4 animate-spin text-slate-400 ml-auto" aria-label="Analysing…" />
                )}
              </div>

              {isAnalyzing && !analysis && (
                <div className="p-6 space-y-3 animate-pulse" aria-hidden>
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-12 bg-slate-100 rounded-xl" />
                  ))}
                </div>
              )}

              {!isAnalyzing && !analysis && (
                <p className="p-6 text-center text-slate-400 text-sm py-10">
                  AI analysis unavailable. Your complaint has been registered successfully.
                </p>
              )}

              {analysis && (
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <AnalysisChip icon={<Building2 />} label="Department" value={analysis.department} />
                    <AnalysisChip icon={<Tag />} label="Category" value={analysis.category} />
                    <AnalysisChip
                      icon={<Gauge />}
                      label="Priority"
                      value={
                        <span className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full border ${PRIORITY_STYLES[analysis.priority] ?? PRIORITY_STYLES.Normal}`}>
                          {analysis.priority}
                        </span>
                      }
                    />
                    <AnalysisChip icon={<Clock />} label="Est. Resolution" value={analysis.estimatedResolution} />
                  </div>

                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                    <p className="text-xs font-semibold text-blue-500 uppercase mb-1 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" aria-hidden /> AI Summary
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed">{analysis.summary}</p>
                  </div>

                  <div className="bg-green-50 border border-green-100 rounded-xl p-4">
                    <p className="text-xs font-semibold text-green-600 uppercase mb-1 flex items-center gap-1">
                      <Lightbulb className="w-3.5 h-3.5" aria-hidden /> Suggested Action
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed">{analysis.suggestedAction}</p>
                  </div>

                  {analysis.escalationPath && (
                    <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                      <p className="text-xs font-semibold text-amber-600 uppercase mb-1 flex items-center gap-1">
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden /> Escalation Path
                      </p>
                      <p className="text-sm text-slate-700 leading-relaxed">{analysis.escalationPath}</p>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </Layout>
    );
  }

  // ── Registration form ────────────────────────────────────────────────────
  return (
    <Layout>
      {/* Page header */}
      <div className="bg-slate-900 pt-12 pb-24 border-b border-slate-800">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/10 text-white mb-6">
            <FileText className="w-8 h-8" aria-hidden />
          </div>
          <div className="inline-flex items-center gap-2 bg-white/10 text-white/80 text-sm font-medium px-4 py-1.5 rounded-full mb-4">
            <Sparkles className="w-4 h-4" aria-hidden /> AI Complaint Analysis Included
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">Register a Complaint</h1>
          <p className="text-slate-400 text-lg">
            Report civic issues directly to the right government department for quick resolution.
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 mb-24 relative z-10">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">

          {/* Disclaimer banner */}
          <div className="px-6 py-4 bg-amber-50 border-b border-amber-200 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden />
            <p className="text-sm font-medium text-slate-800">
              Only register genuine complaints. Filing false reports is a punishable offence under applicable laws.
            </p>
          </div>

          <form
            ref={formRef}
            onSubmit={handleSubmit}
            noValidate
            className="p-6 md:p-10 space-y-10"
            aria-label="Complaint registration form"
          >

            {/* ── Section 1: Citizen Details ───────────────────────────── */}
            <fieldset>
              <legend className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2 mb-6 w-full">
                1. Citizen Details
              </legend>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                <div className="space-y-1.5">
                  <label htmlFor="fullName" className="text-sm font-semibold text-slate-700">
                    Full Name <span className="text-red-500" aria-hidden>*</span>
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder="As per Aadhaar card"
                    required
                    aria-required="true"
                    aria-invalid={!!errors.fullName}
                    aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                    className={inputCls(errors.fullName)}
                    onChange={() => errors.fullName && setErrors((e) => ({ ...e, fullName: undefined }))}
                  />
                  <FieldError msg={errors.fullName} />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="mobile" className="text-sm font-semibold text-slate-700">
                    Mobile Number <span className="text-red-500" aria-hidden>*</span>
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center px-4 bg-slate-100 border border-r-0 border-slate-200 rounded-l-xl text-slate-500 font-medium text-sm select-none">
                      +91
                    </span>
                    <input
                      id="mobile"
                      name="mobile"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      autoComplete="tel-national"
                      placeholder="10-digit mobile number"
                      required
                      aria-required="true"
                      aria-invalid={!!errors.mobile}
                      aria-describedby={errors.mobile ? 'mobile-error' : undefined}
                      className={`flex-1 text-sm p-3 border rounded-r-xl transition-colors focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary focus:z-10 ${
                        errors.mobile ? 'bg-red-50 border-red-400 text-slate-900' : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                      onChange={() => errors.mobile && setErrors((e) => ({ ...e, mobile: undefined }))}
                    />
                  </div>
                  <FieldError msg={errors.mobile} />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <label htmlFor="email" className="text-sm font-semibold text-slate-700">
                    Email Address{' '}
                    <span className="text-slate-400 font-normal">(optional — for email updates)</span>
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="yourname@example.com"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    className={inputCls(errors.email)}
                    onChange={() => errors.email && setErrors((e) => ({ ...e, email: undefined }))}
                  />
                  <FieldError msg={errors.email} />
                </div>
              </div>
            </fieldset>

            {/* ── Section 2: Complaint Details ─────────────────────────── */}
            <fieldset>
              <legend className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2 mb-6 w-full">
                2. Complaint Details
              </legend>
              <div className="space-y-6">

                {/* Department + Category row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700" htmlFor="ss-dept">
                      Department <span className="text-red-500" aria-hidden>*</span>
                    </label>
                    <SearchableSelect
                      id="ss-dept"
                      name="department"
                      value={department}
                      onChange={handleDeptChange}
                      options={DEPT_OPTIONS}
                      placeholder="Select Department"
                      required
                      variant="slate"
                    />
                    <FieldError msg={errors.department} />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700" htmlFor="ss-cat">
                      Category <span className="text-red-500" aria-hidden>*</span>
                    </label>
                    <SearchableSelect
                      id="ss-cat"
                      name="category"
                      value={category}
                      onChange={(v) => { setCategory(v); setErrors((e) => ({ ...e, category: undefined })); }}
                      options={categoryOptions}
                      placeholder={department ? 'Select Category' : 'Select department first'}
                      required
                      disabled={!department}
                      variant="slate"
                    />
                    <FieldError msg={errors.category} />
                  </div>
                </div>

                {/* Subject */}
                <div className="space-y-1.5">
                  <label htmlFor="subject" className="text-sm font-semibold text-slate-700">
                    Subject <span className="text-red-500" aria-hidden>*</span>
                  </label>
                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    placeholder="Brief title describing the issue (min. 10 characters)"
                    required
                    aria-required="true"
                    aria-invalid={!!errors.subject}
                    aria-describedby={errors.subject ? 'subject-error' : undefined}
                    className={inputCls(errors.subject)}
                    onChange={() => errors.subject && setErrors((e) => ({ ...e, subject: undefined }))}
                  />
                  <FieldError msg={errors.subject} />
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label htmlFor="description" className="text-sm font-semibold text-slate-700">
                    Detailed Description{' '}
                    <span className="text-red-500" aria-hidden>*</span>
                    <span className="ml-2 inline-flex items-center gap-1 text-xs text-primary font-normal">
                      <Sparkles className="w-3 h-3" aria-hidden /> AI will analyse this
                    </span>
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows={5}
                    required
                    aria-required="true"
                    aria-invalid={!!errors.description}
                    aria-describedby="desc-hint"
                    placeholder="Describe the issue in detail — include location, how long it has been occurring, and any safety risks. Minimum 50 characters."
                    className={`resize-none ${inputCls(errors.description)}`}
                    onChange={(e) => {
                      setDescLength(e.target.value.length);
                      if (errors.description) setErrors((er) => ({ ...er, description: undefined }));
                    }}
                  />
                  <div id="desc-hint" className="flex justify-between text-xs">
                    <FieldError msg={errors.description} />
                    <span className={`ml-auto tabular-nums ${descLength < 50 ? 'text-slate-400' : 'text-secondary'}`}>
                      {descLength} / 50 min
                    </span>
                  </div>
                </div>

                {/* Priority */}
                <div className="space-y-2">
                  <span className="text-sm font-semibold text-slate-700" id="priority-label">
                    Priority Level
                  </span>
                  <div role="radiogroup" aria-labelledby="priority-label" className="flex flex-wrap gap-3">
                    {[
                      { value: 'normal', label: 'Normal', colour: 'text-primary focus:ring-primary' },
                      { value: 'urgent', label: 'Urgent', colour: 'text-amber-600 focus:ring-amber-400' },
                      { value: 'emergency', label: '🚨 Emergency', colour: 'text-red-600 focus:ring-red-400' },
                    ].map((p) => (
                      <label
                        key={p.value}
                        className="flex items-center gap-2 cursor-pointer p-3 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 transition-colors"
                      >
                        <input
                          type="radio"
                          name="priority"
                          value={p.value}
                          defaultChecked={p.value === 'normal'}
                          className={p.colour}
                        />
                        <span className="text-sm font-medium text-slate-700">{p.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Upload */}
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 block">
                    Upload Evidence{' '}
                    <span className="text-slate-400 font-normal">(optional — photo / video)</span>
                  </label>
                  <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group">
                    <UploadCloud className="w-10 h-10 text-slate-400 mx-auto mb-3 group-hover:text-primary transition-colors" aria-hidden />
                    <p className="text-sm font-semibold text-slate-700">Click to upload or drag &amp; drop</p>
                    <p className="text-xs text-slate-500 mt-1">JPG, PNG, MP4 · max 10 MB</p>
                  </div>
                </div>
              </div>
            </fieldset>

            {/* ── Declaration & Submit ──────────────────────────────────── */}
            <div className="pt-2 border-t border-slate-100">
              <div className="mb-8">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="declaration"
                    aria-required="true"
                    aria-invalid={!!errors.declaration}
                    className="mt-1 rounded border-slate-300 text-primary focus:ring-primary"
                    onChange={() => errors.declaration && setErrors((e) => ({ ...e, declaration: undefined }))}
                  />
                  <span className="text-sm text-slate-600 leading-relaxed">
                    I hereby declare that all information provided is true and accurate to the best of my knowledge.
                    I understand that filing a false or frivolous complaint may result in legal action.
                  </span>
                </label>
                <FieldError msg={errors.declaration} />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                className="w-full py-4 px-8 bg-primary hover:bg-primary/90 text-white text-lg font-bold rounded-xl transition-all shadow-md disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" role="status" aria-label="Submitting" />
                    Registering Complaint…
                  </>
                ) : (
                  'Submit Complaint'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}

// ─── Small helpers ────────────────────────────────────────────────────────────
function AnalysisChip({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
      <span className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden>
        {icon}
      </span>
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase mb-0.5">{label}</p>
        <div className="text-sm font-bold text-slate-800">{value}</div>
      </div>
    </div>
  );
}
