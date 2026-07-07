import React, { useRef, useState } from 'react';
import { Layout } from '@/components/Layout';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, CheckCircle2, Bookmark, Share2, AlertCircle, RefreshCw, ExternalLink, Sparkles } from 'lucide-react';
import { useLanguage } from '@/lib/language-context';

interface AiScheme {
  id: number;
  title: string;
  level: string;
  category: string;
  description: string;
  benefit: string;
  eligibility: string;
  docs: string[];
  applicationProcess?: string;
  applyUrl?: string;
}

const API_BASE = '/api';

async function fetchSchemes(profile: Record<string, string>, langCode: string): Promise<AiScheme[]> {
  const res = await fetch(`${API_BASE}/schemes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...profile, language: langCode }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
  return data.schemes ?? [];
}

export default function SchemesFinder() {
  const formRef = useRef<HTMLFormElement>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [aiSchemes, setAiSchemes] = useState<AiScheme[]>([]);
  const [activeTab, setActiveTab] = useState('All');
  const [expandedSchemeId, setExpandedSchemeId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { langCode } = useLanguage();

  // Derive tabs dynamically from AI results
  const categories = [...new Set(aiSchemes.map(s => s.category))];
  const tabs = ['All', 'Central', 'State', ...categories];

  const filteredSchemes = aiSchemes.filter(scheme => {
    if (activeTab === 'All') return true;
    if (activeTab === 'Central' || activeTab === 'State') return scheme.level === activeTab;
    return scheme.category === activeTab;
  });

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formRef.current) return;

    const data = new FormData(formRef.current);
    const profile = {
      state: (data.get('state') as string) || 'Not specified',
      age: (data.get('age') as string) || 'Not specified',
      gender: (data.get('gender') as string) || 'Not specified',
      occupation: (data.get('occupation') as string) || 'Not specified',
      income: (data.get('income') as string) || 'Not specified',
      category: (data.get('category') as string) || 'Not specified',
    };

    setIsSearching(true);
    setError(null);
    setActiveTab('All');

    try {
      const schemes = await fetchSchemes(profile, langCode);
      setAiSchemes(schemes);
      setHasSearched(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch schemes. Please try again.');
      setHasSearched(true);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <Layout>
      <div className="bg-primary pt-12 pb-24 border-b border-primary-foreground/10">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 text-white/90 text-sm font-medium px-4 py-1.5 rounded-full mb-4">
            <Sparkles className="w-4 h-4" /> AI-Powered · Personalised Recommendations
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">Find Schemes For You</h1>
          <p className="text-primary-foreground/80 text-lg">Answer a few questions to discover government schemes you're eligible for.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 mb-24 relative z-10">

        {/* Filter Form Card */}
        <motion.div
          className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-8 mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <form ref={formRef} onSubmit={handleSearch} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">State / UT</label>
                <select name="state" className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl focus:ring-primary focus:border-primary block p-3 transition-colors">
                  <option value="">Select State</option>
                  <option>Andhra Pradesh</option>
                  <option>Delhi</option>
                  <option>Gujarat</option>
                  <option>Karnataka</option>
                  <option>Kerala</option>
                  <option>Madhya Pradesh</option>
                  <option>Maharashtra</option>
                  <option>Punjab</option>
                  <option>Rajasthan</option>
                  <option>Tamil Nadu</option>
                  <option>Telangana</option>
                  <option>Uttar Pradesh</option>
                  <option>West Bengal</option>
                  <option>Others</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Age</label>
                <input name="age" type="number" min="1" max="120" placeholder="Enter your age" className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl focus:ring-primary focus:border-primary block p-3 transition-colors" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Gender</label>
                <div className="flex gap-4 p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="gender" value="Male" className="text-primary focus:ring-primary" defaultChecked />
                    <span className="text-sm text-gray-700">Male</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="gender" value="Female" className="text-primary focus:ring-primary" />
                    <span className="text-sm text-gray-700">Female</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="gender" value="Other" className="text-primary focus:ring-primary" />
                    <span className="text-sm text-gray-700">Other</span>
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Occupation</label>
                <select name="occupation" className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl focus:ring-primary focus:border-primary block p-3 transition-colors">
                  <option value="">Select Occupation</option>
                  <option>Student</option>
                  <option>Farmer</option>
                  <option>Business Owner</option>
                  <option>Salaried Employee</option>
                  <option>Daily Wage Worker</option>
                  <option>Self-Employed</option>
                  <option>Homemaker</option>
                  <option>Unemployed</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Annual Family Income</label>
                <select name="income" className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl focus:ring-primary focus:border-primary block p-3 transition-colors">
                  <option value="">Select Income Range</option>
                  <option value="Below 1 Lakh">Below ₹1 Lakh</option>
                  <option value="1 to 3 Lakhs">₹1 – 3 Lakhs</option>
                  <option value="3 to 6 Lakhs">₹3 – 6 Lakhs</option>
                  <option value="6 to 10 Lakhs">₹6 – 10 Lakhs</option>
                  <option value="Above 10 Lakhs">Above ₹10 Lakhs</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Social Category</label>
                <select name="category" className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl focus:ring-primary focus:border-primary block p-3 transition-colors">
                  <option value="">Select Category</option>
                  <option>General</option>
                  <option>OBC</option>
                  <option>SC</option>
                  <option>ST</option>
                  <option>EWS</option>
                </select>
              </div>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={isSearching}
                className="w-full md:w-auto md:min-w-[300px] mx-auto flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white font-bold py-4 px-8 rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSearching ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    AI is finding your schemes…
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    Find Matching Schemes
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>

        {/* Results Section */}
        {hasSearched && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            {/* Loading skeleton */}
            {isSearching && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-200 p-6 animate-pulse">
                    <div className="flex gap-2 mb-4"><div className="h-5 w-24 bg-gray-200 rounded-md" /><div className="h-5 w-16 bg-gray-100 rounded-md" /></div>
                    <div className="h-6 w-3/4 bg-gray-200 rounded mb-2" />
                    <div className="h-4 w-full bg-gray-100 rounded mb-1" />
                    <div className="h-4 w-2/3 bg-gray-100 rounded" />
                  </div>
                ))}
              </div>
            )}

            {/* Error state */}
            {!isSearching && error && (
              <div className="bg-white rounded-2xl border border-red-200 p-8 text-center">
                <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-gray-900 mb-2">Could Not Fetch Schemes</h3>
                <p className="text-gray-600 mb-6">{error}</p>
                <button onClick={() => formRef.current?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))} className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white font-medium rounded-xl hover:bg-primary/90 transition-colors">
                  <RefreshCw className="w-4 h-4" /> Try Again
                </button>
              </div>
            )}

            {/* Results */}
            {!isSearching && !error && (
              <>
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                      Schemes Matching Your Profile
                      <span className="bg-green-100 text-green-800 text-sm font-bold px-3 py-1 rounded-full">
                        {filteredSchemes.length} found
                      </span>
                    </h2>
                  </div>

                  {/* Tabs */}
                  <div className="flex overflow-x-auto hide-scrollbar gap-2 pb-2 md:pb-0">
                    {tabs.map(tab => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                          activeTab === tab
                            ? 'bg-gray-900 text-white'
                            : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <AnimatePresence>
                    {filteredSchemes.map((scheme, idx) => (
                      <motion.div
                        key={scheme.id}
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.3, delay: idx * 0.05 }}
                        className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                      >
                        <div className="p-6">
                          <div className="flex gap-2 mb-4">
                            <span className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-primary/10 text-primary">
                              {scheme.level} Govt
                            </span>
                            <span className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-gray-100 text-gray-600">
                              {scheme.category}
                            </span>
                          </div>

                          <h3 className="text-xl font-bold text-gray-900 mb-2">{scheme.title}</h3>
                          <p className="text-gray-600 text-sm mb-6 leading-relaxed">{scheme.description}</p>

                          <div className="space-y-3 mb-6">
                            <div className="flex items-start gap-3">
                              <CheckCircle2 className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                              <div>
                                <span className="block text-xs font-semibold text-gray-500 uppercase">Key Benefit</span>
                                <span className="text-sm text-gray-800 font-medium">{scheme.benefit}</span>
                              </div>
                            </div>
                          </div>

                          {/* Expandable Details */}
                          <div className="border-t border-gray-100 pt-4 mt-4">
                            <button
                              onClick={() => setExpandedSchemeId(expandedSchemeId === scheme.id ? null : scheme.id)}
                              className="flex items-center justify-between w-full text-sm font-semibold text-primary"
                            >
                              View Eligibility, Documents & Steps
                              <ChevronDown className={`w-5 h-5 transition-transform ${expandedSchemeId === scheme.id ? 'rotate-180' : ''}`} />
                            </button>

                            <AnimatePresence>
                              {expandedSchemeId === scheme.id && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  className="overflow-hidden"
                                >
                                  <div className="pt-4 space-y-4">
                                    <div>
                                      <span className="block text-xs font-semibold text-gray-500 uppercase mb-1">Eligibility Criteria</span>
                                      <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100">{scheme.eligibility}</p>
                                    </div>
                                    <div>
                                      <span className="block text-xs font-semibold text-gray-500 uppercase mb-1">Required Documents</span>
                                      <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
                                        {scheme.docs.map((doc, i) => <li key={i}>{doc}</li>)}
                                      </ul>
                                    </div>
                                    {scheme.applicationProcess && (
                                      <div>
                                        <span className="block text-xs font-semibold text-gray-500 uppercase mb-1">How to Apply</span>
                                        <p className="text-sm text-gray-700 bg-blue-50 p-3 rounded-lg border border-blue-100 whitespace-pre-line">{scheme.applicationProcess}</p>
                                      </div>
                                    )}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>

                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-4">
                          <div className="flex gap-2">
                            <button className="p-2 text-gray-500 hover:text-primary hover:bg-white rounded-lg border border-transparent hover:border-gray-200 transition-all">
                              <Bookmark className="w-5 h-5" />
                            </button>
                            <button className="p-2 text-gray-500 hover:text-primary hover:bg-white rounded-lg border border-transparent hover:border-gray-200 transition-all">
                              <Share2 className="w-5 h-5" />
                            </button>
                          </div>
                          {scheme.applyUrl && scheme.applyUrl.startsWith('https://') ? (
                            <a
                              href={scheme.applyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-6 py-2 bg-secondary hover:bg-secondary/90 text-white font-medium rounded-lg transition-colors shadow-sm text-sm"
                            >
                              Apply Now <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          ) : (
                            <button className="px-6 py-2 bg-secondary hover:bg-secondary/90 text-white font-medium rounded-lg transition-colors shadow-sm text-sm">
                              Apply Now
                            </button>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {filteredSchemes.length === 0 && (
                  <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                      <Search className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">No schemes found</h3>
                    <p className="text-gray-500">Try adjusting your filters or search criteria.</p>
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
