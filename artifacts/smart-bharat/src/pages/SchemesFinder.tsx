import React, { useRef, useState } from 'react';
import { Layout } from '@/components/Layout';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, ChevronDown, CheckCircle2, Bookmark, Share2,
  AlertCircle, RefreshCw, ExternalLink, Sparkles,
} from 'lucide-react';
import { useLanguage } from '@/lib/language-context';
import { SearchableSelect } from '@/components/SearchableSelect';
import {
  STATES_AND_UTS, GENDER_OPTIONS, OCCUPATIONS,
  INCOME_RANGES, SOCIAL_CATEGORIES,
} from '@/lib/data';

// ─── Types ──────────────────────────────────────────────────────────────────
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

// ─── API ─────────────────────────────────────────────────────────────────────
async function fetchSchemes(
  profile: Record<string, string>,
  langCode: string,
): Promise<AiScheme[]> {
  const res = await fetch('/api/schemes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...profile, language: langCode }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data.schemes ?? [];
}

// ─── Prepared option lists ───────────────────────────────────────────────────
const STATE_OPTIONS = STATES_AND_UTS.map((s) => ({
  value: s.value,
  label: s.type === 'ut' ? `${s.label} (UT)` : s.label,
}));

const OCCUPATION_OPTIONS = OCCUPATIONS.map((o) => ({ value: o, label: o }));
const INCOME_OPTIONS = INCOME_RANGES;
const CATEGORY_OPTIONS = SOCIAL_CATEGORIES;

// ─── Component ───────────────────────────────────────────────────────────────
export default function SchemesFinder() {
  const { langCode } = useLanguage();

  // Controlled form state for SearchableSelect fields
  const [state, setState] = useState('');
  const [occupation, setOccupation] = useState('');
  const [income, setIncome] = useState('');
  const [category, setCategory] = useState('');

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Results state
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [aiSchemes, setAiSchemes] = useState<AiScheme[]>([]);
  const [activeTab, setActiveTab] = useState('All');
  const [expandedSchemeId, setExpandedSchemeId] = useState<number | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  // Derive filter tabs from AI results (no duplicates)
  const categories = [...new Set(aiSchemes.map((s) => s.category))];
  const tabs = ['All', 'Central', 'State', ...categories];

  const filteredSchemes = aiSchemes.filter((scheme) => {
    if (activeTab === 'All') return true;
    if (activeTab === 'Central' || activeTab === 'State') return scheme.level === activeTab;
    return scheme.category === activeTab;
  });

  // ── Validation ──────────────────────────────────────────────────────────
  const validate = (age: string, gender: string) => {
    const errs: Record<string, string> = {};
    if (age) {
      const n = Number(age);
      if (!Number.isInteger(n) || n < 1 || n > 120)
        errs.age = 'Please enter a valid age between 1 and 120.';
    }
    return errs;
  };

  // ── Submit ──────────────────────────────────────────────────────────────
  const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const age = (fd.get('age') as string) ?? '';
    const gender = (fd.get('gender') as string) ?? '';

    const errs = validate(age, gender);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setIsSearching(true);
    setApiError(null);
    setActiveTab('All');

    const profile = {
      state: state || 'Not specified',
      age: age || 'Not specified',
      gender: gender || 'Not specified',
      occupation: occupation || 'Not specified',
      income: income || 'Not specified',
      category: category || 'Not specified',
    };

    try {
      const schemes = await fetchSchemes(profile, langCode);
      setAiSchemes(schemes);
      setHasSearched(true);
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : 'Failed to fetch schemes. Please try again.',
      );
      setHasSearched(true);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <Layout>
      {/* ── Page header ─────────────────────────────────────────────────── */}
      <div className="bg-primary pt-12 pb-24 border-b border-primary-foreground/10">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 text-white/90 text-sm font-medium px-4 py-1.5 rounded-full mb-4">
            <Sparkles className="w-4 h-4" aria-hidden /> AI-Powered · Personalised Recommendations
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">Find Schemes For You</h1>
          <p className="text-primary-foreground/80 text-lg">
            Answer a few questions to discover government schemes you're eligible for.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 mb-24 relative z-10">

        {/* ── Profile form ─────────────────────────────────────────────── */}
        <motion.div
          className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-8 mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <form onSubmit={handleSearch} noValidate className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

              {/* State / UT */}
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700" htmlFor="ss-state">
                  State / Union Territory
                </label>
                <SearchableSelect
                  id="ss-state"
                  name="state"
                  value={state}
                  onChange={setState}
                  options={STATE_OPTIONS}
                  placeholder="Select State or UT"
                />
              </div>

              {/* Age */}
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700" htmlFor="age">
                  Age <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <input
                  id="age"
                  name="age"
                  type="number"
                  min="1"
                  max="120"
                  placeholder="Enter your age"
                  className={`w-full bg-gray-50 border text-gray-900 text-sm rounded-xl focus:ring-2 focus:ring-primary/30 focus:border-primary focus:outline-none block p-3 transition-colors ${errors.age ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
                  aria-describedby={errors.age ? 'age-error' : undefined}
                  aria-invalid={!!errors.age}
                />
                {errors.age && (
                  <p id="age-error" role="alert" className="text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" aria-hidden /> {errors.age}
                  </p>
                )}
              </div>

              {/* Gender */}
              <div className="space-y-1.5">
                <span className="text-sm font-semibold text-gray-700" id="gender-label">
                  Gender
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="gender-label"
                  className="flex flex-wrap gap-3 p-3 bg-gray-50 rounded-xl border border-gray-200"
                >
                  {GENDER_OPTIONS.map((g) => (
                    <label
                      key={g.value}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="gender"
                        value={g.value}
                        defaultChecked={g.value === 'Male'}
                        className="text-primary focus:ring-primary"
                        aria-label={g.label}
                      />
                      <span className="text-sm text-gray-700">{g.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Occupation */}
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700" htmlFor="ss-occupation">
                  Occupation <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <SearchableSelect
                  id="ss-occupation"
                  name="occupation"
                  value={occupation}
                  onChange={setOccupation}
                  options={OCCUPATION_OPTIONS}
                  placeholder="Select Occupation"
                />
              </div>

              {/* Annual income */}
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700" htmlFor="ss-income">
                  Annual Family Income <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <SearchableSelect
                  id="ss-income"
                  name="income"
                  value={income}
                  onChange={setIncome}
                  options={INCOME_OPTIONS}
                  placeholder="Select Income Range"
                />
              </div>

              {/* Social category */}
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700" htmlFor="ss-category">
                  Social Category <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <SearchableSelect
                  id="ss-category"
                  name="category"
                  value={category}
                  onChange={setCategory}
                  options={CATEGORY_OPTIONS}
                  placeholder="Select Category"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-center">
              <button
                type="submit"
                disabled={isSearching}
                className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white font-bold py-4 px-10 rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2 min-w-[260px]"
                aria-busy={isSearching}
              >
                {isSearching ? (
                  <>
                    <span
                      className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"
                      role="status"
                      aria-label="Searching"
                    />
                    AI is finding your schemes…
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" aria-hidden />
                    Find Matching Schemes
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>

        {/* ── Results ──────────────────────────────────────────────────── */}
        {hasSearched && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            {/* Loading skeletons */}
            {isSearching && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" aria-busy="true" aria-label="Loading schemes">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-200 p-6 animate-pulse">
                    <div className="flex gap-2 mb-4">
                      <div className="h-5 w-24 bg-gray-200 rounded-md" />
                      <div className="h-5 w-16 bg-gray-100 rounded-md" />
                    </div>
                    <div className="h-6 w-3/4 bg-gray-200 rounded mb-2" />
                    <div className="h-4 w-full bg-gray-100 rounded mb-1" />
                    <div className="h-4 w-2/3 bg-gray-100 rounded" />
                  </div>
                ))}
              </div>
            )}

            {/* API error */}
            {!isSearching && apiError && (
              <div className="bg-white rounded-2xl border border-red-200 p-8 text-center" role="alert">
                <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" aria-hidden />
                <h3 className="text-lg font-bold text-gray-900 mb-2">Could Not Fetch Schemes</h3>
                <p className="text-gray-600 mb-6">{apiError}</p>
                <button
                  onClick={() => {
                    const btn = document.querySelector<HTMLButtonElement>('form button[type="submit"]');
                    btn?.click();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white font-medium rounded-xl hover:bg-primary/90 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden /> Try Again
                </button>
              </div>
            )}

            {/* Scheme results */}
            {!isSearching && !apiError && (
              <>
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3 flex-wrap">
                    Schemes Matching Your Profile
                    <span className="bg-green-100 text-green-800 text-sm font-bold px-3 py-1 rounded-full">
                      {filteredSchemes.length} found
                    </span>
                  </h2>

                  {/* Category tabs */}
                  <div className="flex overflow-x-auto gap-2 pb-1 md:pb-0" role="tablist" aria-label="Filter schemes by type">
                    {tabs.map((tab) => (
                      <button
                        key={tab}
                        role="tab"
                        aria-selected={activeTab === tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40 ${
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
                      <SchemeCard
                        key={scheme.id}
                        scheme={scheme}
                        idx={idx}
                        expanded={expandedSchemeId === scheme.id}
                        onToggle={() =>
                          setExpandedSchemeId(expandedSchemeId === scheme.id ? null : scheme.id)
                        }
                      />
                    ))}
                  </AnimatePresence>
                </div>

                {filteredSchemes.length === 0 && (
                  <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                      <Search className="w-8 h-8" aria-hidden />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">No schemes in this filter</h3>
                    <p className="text-gray-500 mt-1">Try selecting "All" or a different category tab.</p>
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

// ─── Scheme card (extracted to keep parent readable) ─────────────────────────
function SchemeCard({
  scheme,
  idx,
  expanded,
  onToggle,
}: {
  scheme: AiScheme;
  idx: number;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3, delay: idx * 0.04 }}
      className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="p-6">
        <div className="flex gap-2 mb-4 flex-wrap">
          <span className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-primary/10 text-primary">
            {scheme.level} Govt
          </span>
          <span className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-gray-100 text-gray-600">
            {scheme.category}
          </span>
        </div>

        <h3 className="text-xl font-bold text-gray-900 mb-2">{scheme.title}</h3>
        <p className="text-gray-600 text-sm mb-6 leading-relaxed">{scheme.description}</p>

        <div className="flex items-start gap-3 mb-6">
          <CheckCircle2 className="w-5 h-5 text-secondary shrink-0 mt-0.5" aria-hidden />
          <div>
            <span className="block text-xs font-semibold text-gray-500 uppercase">Key Benefit</span>
            <span className="text-sm text-gray-800 font-medium">{scheme.benefit}</span>
          </div>
        </div>

        {/* Expandable details */}
        <div className="border-t border-gray-100 pt-4 mt-4">
          <button
            onClick={onToggle}
            aria-expanded={expanded}
            className="flex items-center justify-between w-full text-sm font-semibold text-primary focus:outline-none focus:underline"
          >
            View Eligibility, Documents &amp; Steps
            <ChevronDown
              className={`w-5 h-5 transition-transform ${expanded ? 'rotate-180' : ''}`}
              aria-hidden
            />
          </button>

          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-4 space-y-4">
                  <div>
                    <span className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                      Eligibility Criteria
                    </span>
                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100">
                      {scheme.eligibility}
                    </p>
                  </div>
                  {scheme.docs.length > 0 && (
                    <div>
                      <span className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                        Required Documents
                      </span>
                      <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
                        {scheme.docs.map((doc, i) => (
                          <li key={i}>{doc}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {scheme.applicationProcess && (
                    <div>
                      <span className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                        How to Apply
                      </span>
                      <p className="text-sm text-gray-700 bg-blue-50 p-3 rounded-lg border border-blue-100 whitespace-pre-line">
                        {scheme.applicationProcess}
                      </p>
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
          <button
            aria-label="Bookmark this scheme"
            className="p-2 text-gray-500 hover:text-primary hover:bg-white rounded-lg border border-transparent hover:border-gray-200 transition-all focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <Bookmark className="w-5 h-5" aria-hidden />
          </button>
          <button
            aria-label="Share this scheme"
            className="p-2 text-gray-500 hover:text-primary hover:bg-white rounded-lg border border-transparent hover:border-gray-200 transition-all focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <Share2 className="w-5 h-5" aria-hidden />
          </button>
        </div>
        {scheme.applyUrl?.startsWith('https://') ? (
          <a
            href={scheme.applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-6 py-2 bg-secondary hover:bg-secondary/90 text-white font-medium rounded-lg transition-colors shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-secondary/40 focus:ring-offset-2"
          >
            Apply Now <ExternalLink className="w-3.5 h-3.5" aria-hidden />
          </a>
        ) : (
          <button className="px-6 py-2 bg-secondary hover:bg-secondary/90 text-white font-medium rounded-lg transition-colors shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-secondary/40 focus:ring-offset-2">
            Apply Now
          </button>
        )}
      </div>
    </motion.article>
  );
}
