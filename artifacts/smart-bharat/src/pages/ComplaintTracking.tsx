import React, { useState } from 'react';
import { Layout } from '@/components/Layout';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Calendar, Clock, AlertCircle, FileText, CheckCircle2, Navigation2 } from 'lucide-react';

export default function ComplaintTracking() {
  const [searchId, setSearchId] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<'found' | 'not-found' | 'idle'>('idle');

  const DEMO_ID = 'SB20264812';

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchId.trim()) return;
    
    setIsSearching(true);
    setResult('idle');
    
    setTimeout(() => {
      setIsSearching(false);
      if (searchId.toUpperCase() === DEMO_ID) {
        setResult('found');
      } else {
        setResult('not-found');
      }
    }, 1000);
  };

  return (
    <Layout>
      <div className="bg-slate-50 py-12 border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-6">
            <Navigation2 className="w-8 h-8" />
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-slate-900 mb-4">Track Your Complaint</h1>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto mb-10">Enter your complaint reference ID to get real-time status updates.</p>
          
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto relative">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="text" 
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  placeholder="Enter Complaint ID (e.g. SB2026XXXX)" 
                  className="w-full pl-12 pr-4 py-4 bg-white border border-slate-300 text-slate-900 text-lg rounded-2xl focus:ring-2 focus:ring-primary focus:border-primary shadow-sm transition-all"
                  required
                />
              </div>
              <button 
                type="submit"
                disabled={isSearching}
                className="py-4 px-8 bg-primary hover:bg-primary/90 text-white font-bold rounded-2xl shadow-sm transition-all disabled:opacity-70 whitespace-nowrap"
              >
                {isSearching ? 'Searching...' : 'Track Now'}
              </button>
            </div>
            
            {result === 'idle' && (
              <div className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-500">
                <span>Try demo ID: <strong>{DEMO_ID}</strong></span>
                <button 
                  type="button" 
                  onClick={() => setSearchId(DEMO_ID)}
                  className="px-3 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-full font-medium transition-colors"
                >
                  Click to fill
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <AnimatePresence mode="wait">
          
          {result === 'not-found' && (
            <motion.div 
              key="error"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-center py-16 bg-white rounded-3xl border border-slate-200 shadow-sm"
            >
              <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Complaint Not Found</h3>
              <p className="text-slate-600 mb-6">We couldn't find any record matching ID "{searchId}". Please check the ID and try again.</p>
              <button onClick={() => setSearchId(DEMO_ID)} className="text-primary font-semibold hover:underline">
                Try demo ID: {DEMO_ID}
              </button>
            </motion.div>
          )}

          {result === 'found' && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* Summary Card */}
              <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8">
                  <div>
                    <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Complaint ID</div>
                    <h2 className="text-3xl font-extrabold text-slate-900 mb-2">{DEMO_ID}</h2>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-amber-100 text-amber-800">
                      ● In Progress
                    </span>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 min-w-[200px]">
                    <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Priority Level</div>
                    <div className="font-bold text-slate-700">Normal</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-slate-100">
                  <div className="flex gap-3">
                    <FileText className="w-5 h-5 text-slate-400 shrink-0" />
                    <div>
                      <div className="text-sm font-medium text-slate-500">Category</div>
                      <div className="font-semibold text-slate-900">Pothole on Main Road</div>
                      <div className="text-sm text-slate-600 mt-1">Roads & Infrastructure Dept.</div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <MapPin className="w-5 h-5 text-slate-400 shrink-0" />
                    <div>
                      <div className="text-sm font-medium text-slate-500">Location</div>
                      <div className="font-semibold text-slate-900">Sector 15, Chandigarh</div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Calendar className="w-5 h-5 text-slate-400 shrink-0" />
                    <div>
                      <div className="text-sm font-medium text-slate-500">Filed On</div>
                      <div className="font-semibold text-slate-900">12 Jan 2026</div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Clock className="w-5 h-5 text-slate-400 shrink-0" />
                    <div>
                      <div className="text-sm font-medium text-slate-500">Last Updated</div>
                      <div className="font-semibold text-slate-900">15 Jan 2026</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Timeline Card */}
              <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200">
                <h3 className="text-xl font-bold text-slate-900 mb-8 flex items-center gap-2">
                  <ActivityTimelineIcon /> Resolution Timeline
                </h3>
                
                <div className="relative pl-4 md:pl-8">
                  {/* Vertical Line */}
                  <div className="absolute left-[27px] md:left-[43px] top-4 bottom-4 w-0.5 bg-slate-200"></div>

                  <div className="space-y-8">
                    {/* Step 1: Resolved */}
                    <div className="relative">
                      <div className="absolute -left-[28px] md:-left-[44px] bg-white p-1 rounded-full">
                        <CheckCircle2 className="w-6 h-6 text-secondary fill-secondary/20" />
                      </div>
                      <div className="pl-6">
                        <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-4 mb-1">
                          <h4 className="font-bold text-slate-900">Complaint Submitted</h4>
                          <span className="text-sm font-medium text-slate-500">Jan 12, 2026 • 10:30 AM</span>
                        </div>
                        <p className="text-slate-600 mb-2">Complaint received and reference ID generated.</p>
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-100 text-xs font-semibold text-slate-600">
                          <span className="w-2 h-2 rounded-full bg-slate-400"></span> System Generated
                        </div>
                      </div>
                    </div>

                    {/* Step 2: Assinged */}
                    <div className="relative">
                      <div className="absolute -left-[28px] md:-left-[44px] bg-white p-1 rounded-full">
                        <CheckCircle2 className="w-6 h-6 text-secondary fill-secondary/20" />
                      </div>
                      <div className="pl-6">
                        <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-4 mb-1">
                          <h4 className="font-bold text-slate-900">Complaint Assigned</h4>
                          <span className="text-sm font-medium text-slate-500">Jan 13, 2026 • 2:15 PM</span>
                        </div>
                        <p className="text-slate-600 mb-2">Complaint assigned to Roads Department, Chandigarh division.</p>
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-100 text-xs font-semibold text-slate-600">
                          <span className="w-2 h-2 rounded-full bg-primary"></span> Rajesh Kumar (Division Officer)
                        </div>
                      </div>
                    </div>

                    {/* Step 3: In Progress (Current) */}
                    <div className="relative">
                      <div className="absolute -left-[28px] md:-left-[44px] bg-white p-1 rounded-full">
                        <div className="w-6 h-6 rounded-full border-4 border-amber-500 bg-white" />
                      </div>
                      <div className="pl-6">
                        <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-4 mb-1">
                          <h4 className="font-bold text-slate-900">In Progress</h4>
                          <span className="text-sm font-medium text-slate-500">Jan 15, 2026 • 9:00 AM</span>
                        </div>
                        <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 mb-2 text-amber-900">
                          <p className="font-medium">Field inspection completed. Repair work scheduled for Jan 18.</p>
                        </div>
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-100 text-xs font-semibold text-slate-600">
                          <span className="w-2 h-2 rounded-full bg-primary"></span> Mohan Singh (Field Inspector)
                        </div>
                      </div>
                    </div>

                    {/* Step 4: Pending */}
                    <div className="relative opacity-50">
                      <div className="absolute -left-[28px] md:-left-[44px] bg-white p-1 rounded-full">
                        <div className="w-6 h-6 rounded-full border-4 border-slate-300 bg-white" />
                      </div>
                      <div className="pl-6">
                        <h4 className="font-bold text-slate-500 mb-1">Resolved</h4>
                        <p className="text-slate-500">Resolution expected by: Jan 20, 2026</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6 bg-slate-900 text-white rounded-3xl shadow-lg">
                <div className="text-center sm:text-left">
                  <p className="font-semibold text-lg">Taking too long?</p>
                  <p className="text-slate-400 text-sm">You can escalate this issue after Jan 20, 2026.</p>
                </div>
                <button disabled className="px-6 py-3 bg-white/10 text-white font-bold rounded-xl cursor-not-allowed border border-white/20">
                  Escalate Complaint
                </button>
              </div>

            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </Layout>
  );
}

function ActivityTimelineIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
    </svg>
  );
}
