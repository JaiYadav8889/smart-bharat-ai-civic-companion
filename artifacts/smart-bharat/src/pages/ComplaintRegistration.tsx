import React, { useState } from 'react';
import { Layout } from '@/components/Layout';
import { motion } from 'framer-motion';
import { Link } from 'wouter';
import { UploadCloud, CheckCircle2, AlertCircle, FileText } from 'lucide-react';

export default function ComplaintRegistration() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [complaintId, setComplaintId] = useState('');
  const [selectedDept, setSelectedDept] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Mock API call
    setTimeout(() => {
      setComplaintId(`SB2026${Math.floor(1000 + Math.random() * 9000)}`);
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 1500);
  };

  if (isSubmitted) {
    return (
      <Layout>
        <div className="min-h-[calc(100vh-64px)] flex items-center justify-center py-12 px-4 bg-slate-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white p-8 md:p-12 rounded-3xl shadow-xl max-w-lg w-full text-center border border-slate-100"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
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
                  <div className="text-sm font-semibold text-slate-900">Expected Resolution: 5-10 working days</div>
                  <div className="text-xs text-slate-500 mt-1">You will receive SMS updates on your registered mobile number.</div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <Link href="/track" className="w-full inline-flex justify-center items-center py-4 px-6 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl transition-all shadow-sm">
                Track This Complaint
              </Link>
              <button 
                onClick={() => { setIsSubmitted(false); setComplaintId(''); }}
                className="w-full py-4 px-6 bg-transparent text-slate-600 font-bold hover:bg-slate-50 rounded-xl transition-all"
              >
                Register Another Complaint
              </button>
            </div>
          </motion.div>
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

          <form onSubmit={handleSubmit} className="p-6 md:p-10 space-y-8">
            
            {/* Section 1 */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2 mb-6">1. Citizen Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Full Name *</label>
                  <input required type="text" placeholder="As per Aadhaar" className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-primary focus:border-primary p-3" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Mobile Number *</label>
                  <div className="flex">
                    <span className="inline-flex items-center px-4 bg-slate-100 border border-r-0 border-slate-200 rounded-l-xl text-slate-500 font-medium text-sm">+91</span>
                    <input required type="tel" pattern="[0-9]{10}" placeholder="10-digit number" className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-r-xl focus:ring-primary focus:border-primary p-3" />
                  </div>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">Email Address (Optional)</label>
                  <input type="email" placeholder="Updates will be sent here" className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-primary focus:border-primary p-3" />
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
                  <select required disabled={!selectedDept} className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-primary focus:border-primary p-3 disabled:opacity-50">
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
                    {!['municipal','roads'].includes(selectedDept) && (
                      <option>General Issue</option>
                    )}
                  </select>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Subject *</label>
                  <input required type="text" placeholder="Brief title of the issue" className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-primary focus:border-primary p-3" />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Detailed Description *</label>
                  <textarea required rows={4} placeholder="Describe the issue in detail, including landmarks if applicable (min 50 characters)" className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-primary focus:border-primary p-3 resize-none"></textarea>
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
                    Registering Complaint...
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
