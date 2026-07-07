import React from 'react';
import { Link } from 'wouter';

export function Footer() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-slate-900 text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          
          {/* Brand Col */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-1 inline-block">
              <span className="text-2xl font-bold tracking-tight text-white">Smart</span>
              <span className="text-2xl font-bold tracking-tight text-accent">Bharat</span>
              <span className="text-2xl ml-1">🇮🇳</span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              Your AI-Powered Civic Companion. Access government services, discover schemes, report issues, and receive multilingual assistance—all in one place.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold tracking-wider text-slate-300 uppercase mb-4">Quick Links</h3>
            <ul className="space-y-3">
              <li><Link href="/" className="text-slate-400 hover:text-white transition-colors text-sm">Home</Link></li>
              <li><Link href="/ai-assistant" className="text-slate-400 hover:text-white transition-colors text-sm">AI Assistant</Link></li>
              <li><Link href="/schemes" className="text-slate-400 hover:text-white transition-colors text-sm">Government Schemes</Link></li>
              <li><Link href="/documents" className="text-slate-400 hover:text-white transition-colors text-sm">Documents</Link></li>
              <li><Link href="/complaints" className="text-slate-400 hover:text-white transition-colors text-sm">Complaints</Link></li>
              <li><Link href="/track" className="text-slate-400 hover:text-white transition-colors text-sm">Track Complaint</Link></li>
              <li><Link href="/about" className="text-slate-400 hover:text-white transition-colors text-sm">About</Link></li>
            </ul>
          </div>

          {/* Legal / Contact */}
          <div>
            <h3 className="text-sm font-semibold tracking-wider text-slate-300 uppercase mb-4">Legal & Contact</h3>
            <ul className="space-y-3">
              <li><a href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Privacy Policy</a></li>
              <li><a href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Terms of Service</a></li>
              <li><a href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Accessibility Statement</a></li>
              <li><a href="#" className="text-slate-400 hover:text-white transition-colors text-sm">GitHub Repository</a></li>
              <li><a href="mailto:contact@smartbharat.example" className="text-slate-400 hover:text-white transition-colors text-sm">Contact Support</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 text-center">
          <p className="text-slate-500 text-sm">
            &copy; {currentYear} Smart Bharat. Built for Bharat, by Bharat. 🇮🇳
          </p>
        </div>
      </div>
    </footer>
  );
}
