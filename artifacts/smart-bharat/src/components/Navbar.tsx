import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { Menu, X, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const languages = ['English', 'हिंदी (Hindi)', 'ਪੰਜਾਬੀ (Punjabi)', 'मराठी (Marathi)', 'தமிழ் (Tamil)', 'বাংলা (Bengali)'];

export function Navbar() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState('English');

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'AI Assistant', path: '/ai-assistant' },
    { name: 'Government Schemes', path: '/schemes' },
    { name: 'Documents', path: '/documents' },
    { name: 'Complaints', path: '/complaints' },
    { name: 'Track Complaint', path: '/track' },
    { name: 'About', path: '/about' },
  ];

  // Close mobile menu when location changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-1 shrink-0 group">
            <span className="text-xl font-bold tracking-tight text-primary transition-colors group-hover:text-primary/90">Smart</span>
            <span className="text-xl font-bold tracking-tight text-accent transition-colors group-hover:text-accent/90">Bharat</span>
            <span className="text-xl ml-1">🇮🇳</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex space-x-1 lg:space-x-4 items-center flex-1 justify-center px-4">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.path}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors relative ${
                  location === link.path
                    ? 'text-primary'
                    : 'text-foreground/70 hover:text-foreground hover:bg-gray-100/50'
                }`}
              >
                {link.name}
                {location === link.path && (
                  <motion.div
                    layoutId="navbar-underline"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
                    initial={false}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </Link>
            ))}
          </div>

          {/* Right Actions */}
          <div className="hidden md:flex items-center space-x-4 shrink-0">
            <div className="relative">
              <button
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-2 text-sm font-medium text-foreground/80 hover:text-foreground px-3 py-2 rounded-md hover:bg-gray-100/50 transition-colors"
              >
                <Globe className="w-4 h-4" />
                <span>{currentLang}</span>
              </button>
              
              <AnimatePresence>
                {langDropdownOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setLangDropdownOpen(false)} 
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-48 rounded-xl bg-white shadow-lg border border-gray-200 z-50 overflow-hidden"
                    >
                      <div className="py-1">
                        {languages.map((lang) => (
                          <button
                            key={lang}
                            onClick={() => {
                              setCurrentLang(lang);
                              setLangDropdownOpen(false);
                            }}
                            className={`block w-full text-left px-4 py-2 text-sm ${
                              currentLang === lang 
                                ? 'bg-primary/10 text-primary font-medium' 
                                : 'text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            {lang}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
            
            <Link 
              href="/ai-assistant"
              className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all hover:shadow hover:-translate-y-0.5 active:translate-y-0"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-foreground/70 hover:text-foreground hover:bg-gray-100 transition-colors"
            >
              <span className="sr-only">Open main menu</span>
              {mobileMenuOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-gray-200 overflow-hidden bg-white"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.path}
                  className={`block px-3 py-3 rounded-md text-base font-medium ${
                    location === link.path
                      ? 'bg-primary/10 text-primary'
                      : 'text-foreground hover:bg-gray-50'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <div className="pt-4 mt-4 border-t border-gray-200">
                <div className="mb-4">
                  <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Language</p>
                  <div className="grid grid-cols-2 gap-2 px-3">
                    {languages.map(lang => (
                      <button
                        key={lang}
                        onClick={() => setCurrentLang(lang)}
                        className={`text-left text-sm py-2 px-3 rounded-md border ${
                          currentLang === lang ? 'border-primary text-primary bg-primary/5' : 'border-gray-200 text-gray-600'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="px-3">
                  <Link
                    href="/ai-assistant"
                    className="flex w-full items-center justify-center px-4 py-3 text-base font-medium rounded-xl text-white bg-primary"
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
