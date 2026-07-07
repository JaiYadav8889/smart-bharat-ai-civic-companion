import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'wouter';
import { Menu, X, Globe, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage, LANGUAGES, type Language, getLangShortLabel } from '@/lib/language-context';

const NAV_LINKS = [
  { name: 'Home', path: '/' },
  { name: 'AI Assistant', path: '/ai-assistant' },
  { name: 'Government Schemes', path: '/schemes' },
  { name: 'Documents', path: '/documents' },
  { name: 'Complaints', path: '/complaints' },
  { name: 'Track Complaint', path: '/track' },
  { name: 'About', path: '/about' },
];

export function Navbar() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [langQuery, setLangQuery] = useState('');
  const { language, setLanguage } = useLanguage();
  const langSearchRef = useRef<HTMLInputElement>(null);
  const langContainerRef = useRef<HTMLDivElement>(null);

  // Close mobile menu on navigation
  useEffect(() => { setMobileMenuOpen(false); }, [location]);

  // Close language dropdown on outside click
  useEffect(() => {
    if (!langDropdownOpen) return;
    const handler = (e: MouseEvent) => {
      if (!langContainerRef.current?.contains(e.target as Node)) {
        setLangDropdownOpen(false);
        setLangQuery('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [langDropdownOpen]);

  const openLangDropdown = () => {
    setLangDropdownOpen(true);
    setLangQuery('');
    requestAnimationFrame(() => langSearchRef.current?.focus());
  };

  const closeLangDropdown = () => {
    setLangDropdownOpen(false);
    setLangQuery('');
  };

  const selectLanguage = (lang: Language) => {
    setLanguage(lang);
    closeLangDropdown();
  };

  const filteredLanguages = langQuery.trim()
    ? LANGUAGES.filter((l) => l.toLowerCase().includes(langQuery.toLowerCase()))
    : LANGUAGES;

  const shortLabel = getLangShortLabel(language);

  return (
    <nav
      className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-gray-200"
      aria-label="Main navigation"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* ── Logo ─────────────────────────────────────────────────── */}
          <Link href="/" className="flex items-center gap-1 shrink-0 group" aria-label="Smart Bharat — Home">
            <span className="text-xl font-bold tracking-tight text-primary transition-colors">Smart</span>
            <span className="text-xl font-bold tracking-tight text-accent transition-colors">Bharat</span>
            <span className="text-xl ml-1" aria-hidden>🇮🇳</span>
          </Link>

          {/* ── Desktop nav links ─────────────────────────────────────── */}
          <div className="hidden md:flex space-x-0.5 lg:space-x-1 items-center flex-1 justify-center px-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.name}
                href={link.path}
                aria-current={location === link.path ? 'page' : undefined}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors relative focus:outline-none focus:ring-2 focus:ring-primary/30 focus:ring-offset-1 ${
                  location === link.path
                    ? 'text-primary'
                    : 'text-foreground/70 hover:text-foreground hover:bg-gray-100/50'
                }`}
              >
                {link.name}
                {location === link.path && (
                  <motion.span
                    layoutId="navbar-underline"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    aria-hidden
                  />
                )}
              </Link>
            ))}
          </div>

          {/* ── Desktop right actions ─────────────────────────────────── */}
          <div className="hidden md:flex items-center gap-2 shrink-0">

            {/* Language picker */}
            <div ref={langContainerRef} className="relative">
              <button
                onClick={langDropdownOpen ? closeLangDropdown : openLangDropdown}
                aria-expanded={langDropdownOpen}
                aria-haspopup="listbox"
                aria-label={`Language: ${language}. Click to change`}
                className="flex items-center gap-2 text-sm font-medium text-foreground/80 hover:text-foreground px-3 py-2 rounded-md hover:bg-gray-100/50 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <Globe className="w-4 h-4" aria-hidden />
                <span>{shortLabel}</span>
              </button>

              <AnimatePresence>
                {langDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-56 rounded-xl bg-white shadow-xl border border-gray-200 z-50 overflow-hidden"
                    role="dialog"
                    aria-label="Select language"
                  >
                    {/* Search */}
                    <div className="p-2 border-b border-gray-100">
                      <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                        <Search className="w-3.5 h-3.5 text-gray-400 shrink-0" aria-hidden />
                        <input
                          ref={langSearchRef}
                          type="text"
                          value={langQuery}
                          onChange={(e) => setLangQuery(e.target.value)}
                          placeholder="Search language…"
                          aria-label="Search languages"
                          className="flex-1 bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
                          onKeyDown={(e) => {
                            if (e.key === 'Escape') closeLangDropdown();
                          }}
                        />
                      </div>
                    </div>

                    {/* Options */}
                    <ul role="listbox" aria-label="Languages" className="py-1 max-h-64 overflow-y-auto">
                      {filteredLanguages.length === 0 ? (
                        <li className="px-4 py-3 text-sm text-gray-400 text-center">No results</li>
                      ) : (
                        filteredLanguages.map((lang) => (
                          <li key={lang} role="option" aria-selected={language === lang}>
                            <button
                              onClick={() => selectLanguage(lang as Language)}
                              className={`block w-full text-left px-4 py-2.5 text-sm transition-colors focus:outline-none focus:bg-primary/10 ${
                                language === lang
                                  ? 'bg-primary/10 text-primary font-semibold'
                                  : 'text-gray-700 hover:bg-gray-50'
                              }`}
                            >
                              {lang}
                            </button>
                          </li>
                        ))
                      )}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              href="/ai-assistant"
              className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all hover:shadow hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2"
            >
              Get Started
            </Link>
          </div>

          {/* ── Mobile menu toggle ────────────────────────────────────── */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="flex items-center md:hidden p-2 rounded-md text-foreground/70 hover:text-foreground hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" aria-hidden />
            ) : (
              <Menu className="h-6 w-6" aria-hidden />
            )}
          </button>
        </div>
      </div>

      {/* ── Mobile drawer ────────────────────────────────────────────── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-gray-200 overflow-hidden bg-white"
            role="navigation"
            aria-label="Mobile menu"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.name}
                  href={link.path}
                  aria-current={location === link.path ? 'page' : undefined}
                  className={`block px-3 py-3 rounded-md text-base font-medium focus:outline-none focus:ring-2 focus:ring-primary/30 ${
                    location === link.path
                      ? 'bg-primary/10 text-primary'
                      : 'text-foreground hover:bg-gray-50'
                  }`}
                >
                  {link.name}
                </Link>
              ))}

              {/* Mobile language selector */}
              <div className="pt-4 mt-4 border-t border-gray-200">
                <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  Language
                </p>
                <div className="px-3 mb-3">
                  <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 border border-gray-200">
                    <Search className="w-3.5 h-3.5 text-gray-400 shrink-0" aria-hidden />
                    <input
                      type="text"
                      value={langQuery}
                      onChange={(e) => setLangQuery(e.target.value)}
                      placeholder="Search language…"
                      aria-label="Search languages"
                      className="flex-1 bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 px-3 max-h-48 overflow-y-auto">
                  {filteredLanguages.map((lang) => (
                    <button
                      key={lang}
                      onClick={() => { selectLanguage(lang as Language); setMobileMenuOpen(false); }}
                      aria-pressed={language === lang}
                      className={`text-left text-sm py-2 px-3 rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-primary/30 ${
                        language === lang
                          ? 'border-primary text-primary bg-primary/5 font-semibold'
                          : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>

                <div className="px-3 mt-4">
                  <Link
                    href="/ai-assistant"
                    className="flex w-full items-center justify-center px-4 py-3 text-base font-medium rounded-xl text-white bg-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    Get Started
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
