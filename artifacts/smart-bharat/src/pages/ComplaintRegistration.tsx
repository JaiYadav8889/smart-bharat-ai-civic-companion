import React, { useRef, useState } from 'react';
import { Layout } from '@/components/Layout';
import { motion } from 'framer-motion';
import { Link } from 'wouter';
import { UploadCloud, CheckCircle2, AlertCircle, FileText, Sparkles, Building2, Tag, Gauge, Lightbulb, Clock, ArrowUpRight, Loader2 } from 'lucide-react';
import { useLanguage } from '@/lib/language-context';

interface ComplaintAnalysis {
  department: string;
  category: string;
  priority: 'Normal' | 'Urgent' | 'Emergency';
  summary: string;
  suggestedAction: string;
  estimatedResolution: string;
  escalationPath: string;
}

const API_BASE = '/api';

async function analyzeComplaint(subject: string, description: string, langCode: string): Promise<ComplaintAnalysis> {
  const res = await fetch(`${API_BASE}/complaints/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subject, description, language: langCode }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
  return data as ComplaintAnalysis;
}

const PRIORITY_STYLES: Record<string, string> = {
  Normal: 'bg-blue-50 text-blue-700 border-blue-200',
  Urgent: 'bg-amber-50 text-amber-700 border-amber-200',
  Emergency: 'bg-red-50 text-red-700 border-red-200',
};

export default function ComplaintRegistration() {
  const formRef = useRef<HTMLFormElement>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [complaintId, setComplaintId] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [analysis, setAnalysis] = useState<ComplaintAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { langCode } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formRef.current) return;

    const formData = new FormData(formRef.current);
    const subject = (formData.get('subject') as string) ?? '';
    const description = (formData.get('description') as string) ?? '';

    setIsSubmitting(true);

    // Generate complaint ID immediately
    const newId = `SB2026${Math.floor(1000 + Math.random() * 9000)}`;

    // Simulate brief registration delay, then show success
    await new Promise(r => setTimeout(r, 800));
    setComplaintId(newId);
    setIsSubmitting(false);
    setIsSubmitted(true);

    // Kick off AI analysis in the background (non-blocking)
    if (subject && description) {
      setIsAnalyzing(true);
      try {
        const result = await analyzeComplaint(subject, description, langCode);
        setAnalysis(result);
      } catch {
        // AI analysis is optional — don't surface errors to user
      } finally {
        setIsAnalyzing(false);
      }
    }
  };

  if (isSubmitted) {
    return (
      <Layout>
        <div className="min-h-[calc(100vh-64px)] flex items-center justify-center py-12 px-4 bg-slate-50">
          <div className="w-full max-w-xl space-y-6">
            {/* Success card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white p-8 md:p-10 rounded-3xl shadow-xl max-w-lg w-full text-center border border-slate-100 mx-auto"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
                className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <CheckCircle2 className="w-12 h-12 text-secondary" />
              </motion.div>

              <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Complaint Registered!</h2>
              <p className="text-slate-600 mb-8">Your issue has been successfully logged with the authorities.</p>

              <div className="bg-slate-50 rounded-2xl p-6 mb-8 border border-slate-100">
                <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Complaint ID</div>
                <div className="text-3xl font-bold text-primary tracking-tight mb-4">{complaintId}</div>

                <div className="flex items-start gap-3 text-left bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                  <AlertCircle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {analysis ? `Expected Resolution: ${analysis.estimatedResolution}` : 'Expected Resolution: 5-10 working days'}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">You will receive SMS updates on your registered mobile number.</div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Link href="/track" className="w-full inline-flex justify-center items-center py-4 px-6 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl transition-all shadow-sm">
                  Track This Complaint
                </Link>
                <button
                  onClick={() => { setIsSubmitted(false); setComplaintId(''); setAnalysis(null); setSelectedDept(''); }}
                  className="w-full py-4 px-6 bg-transparent text-slate-600 font-bold hover:bg-slate-50 rounded-xl transition-all"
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
            >
              <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-slate-900">AI Complaint Analysis</h3>
                {isAnalyzing && <Loader2 className="w-4 h-4 animate-spin text-slate-400 ml-auto" />}
              </div>

              {isAnalyzing && !analysis && (
                <div className="p-6 space-y-3 animate-pulse">
                  {[1, 2, 3].map(i => <div key={i} className="h-12 bg-slate-100 rounded-xl" />)}
                </div>
              )}

              {!isAnalyzing && !analysis && (
                <div className="p-6 text-center text-slate-400 text-sm py-10">
                  AI analysis unavailable. Your complaint has been registered successfully.
                </div>
              )}

              {analysis && (
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <Building2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-semibold text-slate-400 uppercase mb-0.5">Department</div>
                        <div className="text-sm font-bold text-slate-800">{analysis.department}</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <Tag className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-semibold text-slate-400 uppercase mb-0.5">Category</div>
                        <div className="text-sm font-bold text-slate-800">{analysis.category}</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <Gauge className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-semibold text-slate-400 uppercase mb-0.5">Priority</div>
                        <span className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full border mt-0.5 ${PRIORITY_STYLES[analysis.priority] ?? PRIORITY_STYLES.Normal}`}>
                          {analysis.priority}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <Clock className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-semibold text-slate-400 uppercase mb-0.5">Est. Resolution</div>
                        <div className="text-sm font-bold text-slate-800">{analysis.estimatedResolution}</div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                    <div className="text-xs font-semibold text-blue-500 uppercase mb-1 flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> AI Summary</div>
                    <p className="text-sm text-slate-700 leading-relaxed">{analysis.summary}</p>
                  </div>

                  <div className="bg-green-50 border border-green-100 rounded-xl p-4">
                    <div className="text-xs font-semibold text-green-600 uppercase mb-1 flex items-center gap-1"><Lightbulb className="w-3.5 h-3.5" /> Suggested Action</div>
                    <p className="text-sm text-slate-700 leading-relaxed">{analysis.suggestedAction}</p>
                  </div>

                  {analysis.escalationPath && (
                    <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                      <div className="text-xs font-semibold text-amber-600 uppercase mb-1 flex items-center gap-1"><ArrowUpRight className="w-3.5 h-3.5" /> Escalation Path</div>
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

  return (
    <Layout>
      <div className="bg-slate-900 pt-12 pb-24 border-b border-slate-800">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/10 text-white mb-6">
            <FileText className="w-8 h-8" />
          </div>
          <div className="inline-flex items-center gap-2 bg-white/10 text-white/80 text-sm font-medium px-4 py-1.5 rounded-full mb-4">
            <Sparkles className="w-4 h-4" /> AI Complaint Analysis Included
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">Register a Complaint</h1>
          <p className="text-slate-400 text-lg">Report civic issues directly to the right government department for quick resolution.</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 mb-24 relative z-10">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">

          <div className="px-6 py-4 bg-accent/10 border-b border-accent/20 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
            <p className="text-sm font-medium text-slate-800">
              Only register genuine complaints. Submitting false reports may result in account suspension.
            </p>
          </div>

          <form ref={formRef} onSubmit={handleSubmit} className="p-6 md:p-10 space-y-8">

            {/* Section 1 */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2 mb-6">1. Citizen Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Full Name *</label>
                  <input required type="text" name="fullName" placeholder="As per Aadhaar" className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-primary focus:border-primary p-3" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Mobile Number *</label>
                  <div className="flex">
                    <span className="inline-flex items-center px-4 bg-slate-100 border border-r-0 border-slate-200 rounded-l-xl text-slate-500 font-medium text-sm">+91</span>
                    <input required type="tel" name="mobile" pattern="[0-9]{10}" placeholder="10-digit number" className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-r-xl focus:ring-primary focus:border-primary p-3" />
                  </div>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">Email Address (Optional)</label>
                  <input type="email" name="email" placeholder="Updates will be sent here" className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-primary focus:border-primary p-3" />
                </div>
              </div>
            </div>

            {/* Section 2 */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2 mb-6">2. Complaint Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Department *</label>
                  <select
                    required
                    name="department"
                    value={selectedDept}
                    onChange={(e) => setSelectedDept(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-primary focus:border-primary p-3"
                  >
                    <option value="">Select Department</option>
                    <option value="municipal">Municipal Corporation</option>
                    <option value="roads">Roads & Infrastructure</option>
                    <option value="water">Water Supply</option>
                    <option value="power">Electricity Board</option>
                    <option value="police">Police & Safety</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Category *</label>
                  <select required name="category" disabled={!selectedDept} className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-primary focus:border-primary p-3 disabled:opacity-50">
                    <option value="">Select Category</option>
                    {selectedDept === 'municipal' && (
                      <>
                        <option>Garbage Collection</option>
                        <option>Street Lights</option>
                        <option>Drainage Issue</option>
                      </>
                    )}
                    {selectedDept === 'roads' && (
                      <>
                        <option>Pothole Repair</option>
                        <option>Broken Pavement</option>
                        <option>Traffic Signal</option>
                      </>
                    )}
                    {!['municipal', 'roads'].includes(selectedDept) && selectedDept && (
                      <option>General Issue</option>
                    )}
                  </select>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Subject *</label>
                  <input required type="text" name="subject" placeholder="Brief title of the issue" className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-primary focus:border-primary p-3" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Detailed Description *
                    <span className="ml-2 inline-flex items-center gap-1 text-xs text-primary font-normal">
                      <Sparkles className="w-3 h-3" /> AI will analyse this
                    </span>
                  </label>
                  <textarea required name="description" rows={4} placeholder="Describe the issue in detail, including landmarks if applicable (min 50 characters)" className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-primary focus:border-primary p-3 resize-none"></textarea>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-semibold text-slate-700 block">Priority Level</label>
                  <div className="flex flex-wrap gap-4">
                    <label className="flex items-center gap-2 cursor-pointer p-3 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 transition-colors">
                      <input type="radio" name="priority" value="normal" className="text-primary focus:ring-primary" defaultChecked />
                      <span className="text-sm font-medium text-slate-700">Normal</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer p-3 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 transition-colors">
                      <input type="radio" name="priority" value="urgent" className="text-accent focus:ring-accent" />
                      <span className="text-sm font-medium text-slate-700">Urgent</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer p-3 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 transition-colors">
                      <input type="radio" name="priority" value="emergency" className="text-red-600 focus:ring-red-600" />
                      <span className="text-sm font-medium text-red-700">Emergency</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 block">Upload Evidence (Photo/Video)</label>
                  <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group">
                    <UploadCloud className="w-10 h-10 text-slate-400 mx-auto mb-3 group-hover:text-primary transition-colors" />
                    <p className="text-sm font-semibold text-slate-700">Click to upload or drag & drop</p>
                    <p className="text-xs text-slate-500 mt-1">JPG, PNG, MP4 up to 10MB</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Declaration & Submit */}
            <div className="pt-6 border-t border-slate-100">
              <label className="flex items-start gap-3 mb-8 cursor-pointer">
                <input required type="checkbox" className="mt-1 rounded text-primary focus:ring-primary border-slate-300" />
                <span className="text-sm text-slate-600 leading-relaxed">
                  I hereby declare that the information provided is true to the best of my knowledge. I understand that false claims may lead to legal action under applicable laws.
                </span>
              </label>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 px-8 bg-primary hover:bg-primary/90 text-white text-lg font-bold rounded-xl transition-all shadow-md disabled:opacity-70 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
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
