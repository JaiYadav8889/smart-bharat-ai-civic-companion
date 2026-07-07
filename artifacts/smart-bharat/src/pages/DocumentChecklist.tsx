import React, { useRef, useState } from 'react';
import { Layout } from '@/components/Layout';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, CheckSquare, Clock, CreditCard, Building2, ChevronRight, AlertCircle, RefreshCw, Sparkles } from 'lucide-react';
import { useLanguage } from '@/lib/language-context';

const services = [
  { id: 'passport', name: 'Passport', icon: '🛂' },
  { id: 'dl', name: 'Driving Licence', icon: '🚗' },
  { id: 'aadhaar', name: 'Aadhaar Update', icon: '🆔' },
  { id: 'pan', name: 'PAN Card', icon: '💳' },
  { id: 'voter', name: 'Voter ID', icon: '🗳️' },
  { id: 'health', name: 'Health ID (ABHA)', icon: '🏥' },
  { id: 'ration', name: 'Ration Card', icon: '🏠' },
  { id: 'scholarship', name: 'Scholarship', icon: '🎓' },
];

interface ChecklistItem {
  id: string;
  label: string;
}
interface ChecklistGroup {
  name: string;
  items: ChecklistItem[];
}
interface ChecklistData {
  title: string;
  authority: string;
  time: string;
  fee: string;
  groups: ChecklistGroup[];
}

const API_BASE = '/api';

async function fetchChecklist(serviceId: string, serviceName: string, langCode: string): Promise<ChecklistData> {
  const res = await fetch(`${API_BASE}/documents`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ serviceId, serviceName, language: langCode }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
  return data as ChecklistData;
}

function addIds(data: ChecklistData, serviceId: string): ChecklistData {
  return {
    ...data,
    groups: data.groups.map((g, gi) => ({
      ...g,
      items: g.items.map((item, ii) => ({
        ...item,
        id: `${serviceId}-${gi}-${ii}`,
      })),
    })),
  };
}

function ChecklistSkeleton() {
  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden animate-pulse">
      <div className="bg-slate-900 p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-white/20 rounded-lg" />
          <div className="h-7 w-48 bg-white/20 rounded" />
        </div>
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <div key={i} className="h-16 bg-white/10 rounded-xl" />)}
        </div>
      </div>
      <div className="p-8 space-y-6">
        {[1, 2, 3].map(g => (
          <div key={g}>
            <div className="h-3 w-32 bg-slate-200 rounded mb-4" />
            <div className="space-y-3">
              {[1, 2].map(i => <div key={i} className="h-14 bg-slate-100 rounded-xl" />)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DocumentChecklist() {
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  // Cache key = `${serviceId}::${langCode}` — stale on language change
  const [aiData, setAiData] = useState<Record<string, ChecklistData>>({});
  const [loadingService, setLoadingService] = useState<string | null>(null);
  const [serviceErrors, setServiceErrors] = useState<Record<string, string>>({});
  const { langCode } = useLanguage();
  // Race-condition guard: each call gets a unique id; only the latest one commits.
  const requestIdRef = useRef(0);

  const cacheKey = (serviceId: string) => `${serviceId}::${langCode}`;

  const toggleItem = (id: string) => {
    const next = new Set(checkedItems);
    if (next.has(id)) next.delete(id); else next.add(id);
    setCheckedItems(next);
  };

  const selectService = async (serviceId: string) => {
    setSelectedService(serviceId);
    setCheckedItems(new Set());

    const key = cacheKey(serviceId);

    // Serve from cache if available for this service+language combination
    if (aiData[key]) return;

    // Assign a unique ID to this request so a slower previous request
    // cannot overwrite the result of a newer one.
    const myRequestId = ++requestIdRef.current;

    setLoadingService(serviceId);
    setServiceErrors(prev => { const n = { ...prev }; delete n[key]; return n; });

    const service = services.find(s => s.id === serviceId);
    try {
      const raw = await fetchChecklist(serviceId, service?.name ?? serviceId, langCode);
      // Only commit if this is still the latest request
      if (requestIdRef.current !== myRequestId) return;
      const processed = addIds(raw, serviceId);
      setAiData(prev => ({ ...prev, [key]: processed }));
    } catch (err) {
      if (requestIdRef.current !== myRequestId) return;
      setServiceErrors(prev => ({
        ...prev,
        [key]: err instanceof Error ? err.message : 'Failed to load checklist.',
      }));
    } finally {
      if (requestIdRef.current === myRequestId) setLoadingService(null);
    }
  };

  const retryService = (serviceId: string) => {
    // Remove cache entry for this service+language then refetch
    const key = cacheKey(serviceId);
    setAiData(prev => { const n = { ...prev }; delete n[key]; return n; });
    selectService(serviceId);
  };

  const getProgress = (serviceId: string) => {
    const data = aiData[serviceId];
    if (!data) return { checked: 0, total: 0, percent: 0 };
    let total = 0; let checked = 0;
    data.groups.forEach(g => g.items.forEach(i => { total++; if (checkedItems.has(i.id)) checked++; }));
    return { checked, total, percent: total === 0 ? 0 : Math.round((checked / total) * 100) };
  };

  const activeData = selectedService ? aiData[cacheKey(selectedService)] ?? null : null;
  const isLoading = selectedService !== null && loadingService === selectedService;
  const activeError = selectedService ? serviceErrors[cacheKey(selectedService)] : undefined;
  const progress = selectedService ? getProgress(selectedService) : { checked: 0, total: 0, percent: 0 };

  return (
    <Layout>
      <div className="bg-slate-50 py-12 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-6">
            <CheckSquare className="w-8 h-8" />
          </div>
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-sm font-medium px-4 py-1.5 rounded-full mb-4">
            <Sparkles className="w-4 h-4" /> AI-Generated · Always Accurate
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-slate-900 mb-4">Document Checklist Generator</h1>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto">Select a government service to get a complete, AI-generated list of required documents before you apply.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col lg:flex-row gap-12">

        {/* Left: Service Selector */}
        <div className="w-full lg:w-1/3 shrink-0">
          <h3 className="text-lg font-bold text-slate-900 mb-6 px-1">Choose Service</h3>
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
            {services.map((service) => (
              <button
                key={service.id}
                onClick={() => selectService(service.id)}
                disabled={loadingService !== null}
                className={`flex items-center p-4 rounded-xl text-left transition-all border ${
                  selectedService === service.id
                    ? 'bg-primary text-white border-primary shadow-md transform scale-[1.02]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-primary/30 hover:bg-slate-50'
                } disabled:opacity-60 disabled:cursor-not-allowed`}
              >
                <span className="text-2xl mr-4">{service.icon}</span>
                <span className="font-semibold text-sm md:text-base flex-1">{service.name}</span>
                {selectedService === service.id && loadingService === service.id && (
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                )}
                {selectedService === service.id && loadingService !== service.id && (
                  <ChevronRight className="w-5 h-5 opacity-70" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Checklist View */}
        <div className="w-full lg:w-2/3">
          <AnimatePresence mode="wait">
            {!selectedService ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center text-center p-12 bg-white rounded-3xl border border-dashed border-slate-300 min-h-[400px]"
              >
                <FileTextPlaceholder />
                <h3 className="text-xl font-bold text-slate-700 mt-6 mb-2">No Service Selected</h3>
                <p className="text-slate-500">Choose a service from the left to generate your document checklist.</p>
              </motion.div>
            ) : isLoading ? (
              <motion.div key={`loading-${selectedService}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="flex items-center gap-2 text-sm text-primary font-medium mb-4">
                  <Sparkles className="w-4 h-4 animate-pulse" />
                  AI is generating your personalised checklist…
                </div>
                <ChecklistSkeleton />
              </motion.div>
            ) : activeError ? (
              <motion.div
                key={`error-${selectedService}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center text-center p-12 bg-white rounded-3xl border border-red-200 min-h-[400px]"
              >
                <AlertCircle className="w-12 h-12 text-red-400 mb-4" />
                <h3 className="text-lg font-bold text-slate-900 mb-2">Could Not Load Checklist</h3>
                <p className="text-slate-500 mb-6 max-w-sm">{activeError}</p>
                <button
                  onClick={() => retryService(selectedService)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white font-medium rounded-xl hover:bg-primary/90 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" /> Try Again
                </button>
              </motion.div>
            ) : activeData ? (
              <motion.div
                key={selectedService}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden"
              >
                {/* Header info */}
                <div className="bg-slate-900 p-8 text-white">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="text-4xl">{services.find(s => s.id === selectedService)?.icon}</span>
                    <h2 className="text-2xl font-bold">{activeData.title}</h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-start gap-3 bg-white/10 rounded-xl p-4">
                      <Building2 className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs text-slate-400 font-medium uppercase mb-1">Authority</div>
                        <div className="text-sm font-semibold">{activeData.authority}</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 bg-white/10 rounded-xl p-4">
                      <Clock className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs text-slate-400 font-medium uppercase mb-1">Processing Time</div>
                        <div className="text-sm font-semibold">{activeData.time}</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 bg-white/10 rounded-xl p-4">
                      <CreditCard className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs text-slate-400 font-medium uppercase mb-1">Expected Fee</div>
                        <div className="text-sm font-semibold">{activeData.fee}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="px-8 py-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between sticky top-16 z-10">
                  <div className="font-semibold text-slate-700 text-sm">
                    Readiness: <span className={progress.percent === 100 ? 'text-secondary' : 'text-primary'}>{progress.percent}%</span>
                  </div>
                  <div className="text-sm text-slate-500 font-medium">
                    {progress.checked} of {progress.total} Documents Ready
                  </div>
                </div>
                <div className="h-1.5 w-full bg-slate-100">
                  <motion.div
                    className={`h-full ${progress.percent === 100 ? 'bg-secondary' : 'bg-primary'}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${progress.percent}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>

                {/* List items */}
                <div className="p-8 space-y-8">
                  {activeData.groups.map((group, gIdx) => (
                    <div key={gIdx}>
                      <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">{group.name}</h4>
                      <div className="space-y-3">
                        {group.items.map((item) => {
                          const isChecked = checkedItems.has(item.id);
                          return (
                            <label
                              key={item.id}
                              className={`flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                                isChecked
                                  ? 'bg-secondary/5 border-secondary/30'
                                  : 'bg-white border-slate-100 hover:border-slate-200'
                              }`}
                            >
                              <div className="relative flex items-start justify-center h-6 shrink-0 mt-0.5">
                                <input
                                  type="checkbox"
                                  className="peer sr-only"
                                  checked={isChecked}
                                  onChange={() => toggleItem(item.id)}
                                />
                                <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${
                                  isChecked ? 'bg-secondary border-secondary' : 'border-slate-300 peer-hover:border-slate-400'
                                }`}>
                                  {isChecked && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
                                </div>
                              </div>
                              <span className={`text-base font-medium transition-colors pt-0.5 ${isChecked ? 'text-slate-900 line-through decoration-slate-300 decoration-2' : 'text-slate-700'}`}>
                                {item.label}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-8 bg-slate-50 border-t border-slate-100 text-center">
                  <div className="text-xs text-slate-400 flex items-center justify-center gap-1 mb-4">
                    <Sparkles className="w-3 h-3" /> Generated by Sahayak AI · Verify with official sources
                  </div>
                  <button
                    disabled={progress.percent < 100}
                    className="px-8 py-3 bg-primary text-white font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 transition-all shadow-sm"
                  >
                    Proceed to Application
                  </button>
                  {progress.percent < 100 && (
                    <p className="text-sm text-slate-500 mt-3 font-medium">Gather all required documents to proceed</p>
                  )}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
}

function FileTextPlaceholder() {
  return (
    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-slate-300">
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
      <polyline points="14 2 14 8 20 8"></polyline>
      <line x1="16" y1="13" x2="8" y2="13"></line>
      <line x1="16" y1="17" x2="8" y2="17"></line>
      <line x1="10" y1="9" x2="8" y2="9"></line>
    </svg>
  );
}
