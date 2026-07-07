import React, { useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { motion } from 'framer-motion';
import { Globe2, ShieldCheck, Sparkles, Zap, ArrowRight } from 'lucide-react';
import { Link } from 'wouter';

function Counter({ end, suffix = "", duration = 2 }: { end: number; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number | null = null;
    const animate = (time: number) => {
      if (!startTime) startTime = time;
      const progress = (time - startTime) / (duration * 1000);
      
      if (progress < 1) {
        setCount(Math.floor(end * progress));
        requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };
    requestAnimationFrame(animate);
  }, [end, duration]);

  return <>{count}{suffix}</>;
}

export default function About() {
  return (
    <Layout>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary to-blue-800 pt-20 pb-24 text-center px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>
        <div className="max-w-4xl mx-auto relative z-10">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-extrabold text-white mb-6"
          >
            About Smart Bharat
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl md:text-2xl text-blue-100 max-w-3xl mx-auto leading-relaxed"
          >
            Empowering every Indian citizen with technology, transparency, and trust.
          </motion.p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="text-sm font-bold text-accent uppercase tracking-widest mb-4">Our Mission</div>
          <h2 className="text-3xl md:text-5xl font-extrabold text-slate-900 leading-tight">
            "To make government services accessible to every Indian citizen, in their language, at their fingertips."
          </h2>
        </div>
      </section>

      {/* Pillars */}
      <section className="py-20 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white p-8 md:p-10 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
            >
              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
                <Globe2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4">Digital Inclusion</h3>
              <p className="text-slate-600 text-lg leading-relaxed">
                Bridging the gap between citizens and government services through technology. Available in 6 regional languages ensuring technology serves every Indian.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="bg-white p-8 md:p-10 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
            >
              <div className="w-14 h-14 bg-green-50 text-secondary rounded-2xl flex items-center justify-center mb-6">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4">Transparency</h3>
              <p className="text-slate-600 text-lg leading-relaxed">
                Real-time complaint tracking, status updates, and accountable governance. No more waiting in the dark wondering where your file is.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="bg-white p-8 md:p-10 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
            >
              <div className="w-14 h-14 bg-orange-50 text-accent rounded-2xl flex items-center justify-center mb-6">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4">AI for Citizens</h3>
              <p className="text-slate-600 text-lg leading-relaxed">
                Leveraging artificial intelligence to provide personalized scheme recommendations, automated document checklists, and 24/7 civic assistance.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="bg-white p-8 md:p-10 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
            >
              <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mb-6">
                <Zap className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4">Faster Services</h3>
              <p className="text-slate-600 text-lg leading-relaxed">
                Cutting through bureaucratic delays with smart automation and direct departmental routing, shrinking processing times from months to days.
              </p>
            </motion.div>

          </div>
        </div>
      </section>

      {/* Impact Numbers */}
      <section className="py-20 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-slate-800">
            <div>
              <div className="text-4xl md:text-5xl font-extrabold text-accent mb-2">
                <Counter end={1.2} suffix=" Cr+" />
              </div>
              <div className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Citizens Helped</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-extrabold text-accent mb-2">
                <Counter end={500} suffix="+" />
              </div>
              <div className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Schemes Indexed</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-extrabold text-accent mb-2">
                <Counter end={2.8} suffix=" L+" />
              </div>
              <div className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Complaints Resolved</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-extrabold text-accent mb-2">
                <Counter end={28} />
              </div>
              <div className="text-sm font-semibold text-slate-400 uppercase tracking-widest">States Covered</div>
            </div>
          </div>
        </div>
      </section>

      {/* Context / Team */}
      <section className="py-24 bg-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-6">Built with ❤️ for Bharat</h2>
          <p className="text-lg text-slate-600 leading-relaxed mb-12">
            Smart Bharat was conceived to demonstrate how modern web technologies and AI can transform the way citizens interact with their government. Our goal is to build public infrastructure that feels like a premium consumer product.
          </p>
          
          <div className="flex flex-wrap justify-center gap-4">
            {['React', 'Vite', 'Tailwind CSS', 'Framer Motion', 'AI Ready'].map(tech => (
              <span key={tech} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-full font-medium text-sm">
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary py-20 text-center px-4">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-8">Join the Digital India Revolution</h2>
        <Link 
          href="/ai-assistant"
          className="inline-flex items-center gap-2 px-8 py-4 bg-accent hover:bg-accent/90 text-white font-bold rounded-xl text-lg transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
        >
          Get Started <ArrowRight className="w-5 h-5" />
        </Link>
      </section>
    </Layout>
  );
}
