import React from 'react';
import { Layout } from '@/components/Layout';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { Bot, Search, FileText, Activity, CheckSquare, Globe, ArrowRight } from 'lucide-react';

export default function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } }
  };

  const features = [
    {
      icon: <Bot className="w-6 h-6 text-primary" />,
      title: "AI Civic Assistant",
      description: "Ask anything about government services in your language. Get instant, accurate answers powered by AI.",
      link: "/ai-assistant"
    },
    {
      icon: <Search className="w-6 h-6 text-accent" />,
      title: "Government Scheme Finder",
      description: "Discover 500+ central and state schemes you're eligible for based on your profile.",
      link: "/schemes"
    },
    {
      icon: <FileText className="w-6 h-6 text-secondary" />,
      title: "Complaint Registration",
      description: "Report civic issues like potholes, water supply, electricity directly to the right department.",
      link: "/complaints"
    },
    {
      icon: <Activity className="w-6 h-6 text-blue-500" />,
      title: "Complaint Tracking",
      description: "Track the status of your complaints in real-time with a visual timeline.",
      link: "/track"
    },
    {
      icon: <CheckSquare className="w-6 h-6 text-purple-500" />,
      title: "Document Checklist Generator",
      description: "Never miss a document. Get a complete checklist for any government service.",
      link: "/documents"
    },
    {
      icon: <Globe className="w-6 h-6 text-rose-500" />,
      title: "Multilingual Support",
      description: "Available in 6 languages including Hindi, Tamil, Bengali, Marathi, and Punjabi.",
      link: "/about"
    }
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden bg-primary">
        {/* CSS Pattern Overlay */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-primary/50"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <motion.div 
              className="flex-1 text-center lg:text-left"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-white tracking-tight mb-6 leading-tight">
                Your AI-Powered <br className="hidden lg:block"/>
                <span className="text-accent">Civic Companion</span>
              </h1>
              <p className="text-lg md:text-xl text-white/80 mb-10 max-w-2xl mx-auto lg:mx-0">
                Access government services, discover schemes, report issues, generate document checklists, and receive multilingual assistance—all in one place.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link 
                  href="/schemes" 
                  className="inline-flex justify-center items-center px-8 py-4 text-base font-bold rounded-full bg-accent text-white hover:bg-accent/90 shadow-lg hover:shadow-xl transition-all"
                >
                  Get Started
                </Link>
                <Link 
                  href="/ai-assistant" 
                  className="inline-flex justify-center items-center px-8 py-4 text-base font-bold rounded-full bg-transparent border-2 border-white text-white hover:bg-white hover:text-primary shadow-lg transition-all"
                >
                  Try AI Assistant
                </Link>
              </div>
            </motion.div>
            
            <motion.div 
              className="flex-1 hidden md:flex justify-center"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              {/* Abstract Illustration Placeholder */}
              <div className="relative w-full max-w-lg aspect-square">
                <div className="absolute inset-0 bg-gradient-to-tr from-accent/20 to-white/10 rounded-full blur-3xl"></div>
                <svg className="w-full h-full drop-shadow-2xl" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                  <path fill="#FF9933" d="M45,-76.3C57.3,-68.8,65.6,-53.4,72.7,-38.6C79.8,-23.8,85.8,-9.5,83.9,4C82,17.5,72.3,30.3,62.3,41.2C52.4,52.2,42.2,61.4,29.9,67.6C17.6,73.8,3.2,77,-11.1,76.5C-25.5,75.9,-39.8,71.5,-51.5,63.1C-63.2,54.7,-72.3,42.3,-78.3,28.2C-84.3,14.1,-87.3,-1.6,-83.4,-15.5C-79.6,-29.3,-68.9,-41.3,-56.3,-50C-43.6,-58.6,-29.2,-64,-14.8,-69.5C-0.3,-75,14.1,-80.7,32.7,-83.8Z" transform="translate(100 100) scale(0.9)" />
                  <path fill="white" opacity="0.9" d="M37.9,-60.7C52.4,-51.3,69.5,-45,76.5,-32.8C83.5,-20.5,80.3,-2.3,73.5,13.2C66.7,28.7,56.3,41.5,43.2,49.2C30.2,56.8,15.1,59.3,1.3,57.1C-12.4,55,-24.9,48.2,-38.7,40.4C-52.4,32.5,-67.4,23.6,-73.4,10.6C-79.5,-2.5,-76.6,-19.7,-67.4,-32.3C-58.1,-44.9,-42.6,-53.1,-28.9,-62C-15.1,-70.8,-3,-80.4,8.8,-79.1C20.6,-77.8,31,-65.7,37.9,-60.7Z" transform="translate(100 100) scale(0.8)" />
                  <circle cx="100" cy="100" r="30" fill="#0B5ED7" />
                  <circle cx="70" cy="80" r="10" fill="#16A34A" />
                  <circle cx="130" cy="120" r="8" fill="#FF9933" />
                  <circle cx="125" cy="70" r="12" fill="#16A34A" />
                  <circle cx="60" cy="130" r="15" fill="#FF9933" />
                  <path stroke="white" strokeWidth="2" strokeDasharray="4 4" fill="none" d="M70,80 Q100,60 125,70 T130,120 T60,130 Z" />
                </svg>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-gray-200 text-center">
            <motion.div 
              className="py-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <div className="text-4xl font-extrabold text-primary mb-2">12M+</div>
              <div className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Citizens Served</div>
            </motion.div>
            <motion.div 
              className="py-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <div className="text-4xl font-extrabold text-secondary mb-2">500+</div>
              <div className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Government Schemes</div>
            </motion.div>
            <motion.div 
              className="py-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <div className="text-4xl font-extrabold text-accent mb-2">36</div>
              <div className="text-sm font-semibold text-gray-500 uppercase tracking-wide">States & UTs</div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Everything a Citizen Needs</h2>
            <p className="text-lg text-gray-600">Smart Bharat unifies multiple government touchpoints into a single, seamless, intelligent platform.</p>
          </div>

          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
          >
            {features.map((feature, idx) => (
              <motion.div 
                key={idx} 
                variants={itemVariants}
                className="group relative bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-14 h-14 rounded-xl bg-gray-50 flex items-center justify-center mb-6 group-hover:bg-primary/5 transition-colors">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 mb-6 leading-relaxed min-h-[4rem]">{feature.description}</p>
                <Link 
                  href={feature.link}
                  className="inline-flex items-center text-primary font-medium group-hover:text-primary/80"
                >
                  Explore <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">How Smart Bharat Works</h2>
            <p className="text-lg text-gray-600">A simpler way to interact with your government.</p>
          </div>

          <div className="relative">
            {/* Connecting Line (desktop only) */}
            <div className="hidden md:block absolute top-12 left-[10%] right-[10%] h-0.5 bg-gray-200"></div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {[
                { step: "1", title: "Choose a Service", desc: "Select schemes, documents, or complaints." },
                { step: "2", title: "Fill Your Details", desc: "Provide basic information securely." },
                { step: "3", title: "Get Instant Help", desc: "AI assists you with accurate answers." },
                { step: "4", title: "Track Progress", desc: "Real-time updates on your phone." }
              ].map((item, idx) => (
                <motion.div 
                  key={idx}
                  className="relative z-10 text-center"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.15 }}
                >
                  <div className="w-24 h-24 mx-auto bg-white rounded-full border-4 border-gray-50 shadow-md flex items-center justify-center mb-6">
                    <span className="text-3xl font-extrabold text-primary">{item.step}</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-gray-600">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="bg-gradient-to-r from-accent to-orange-400 py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Ready to experience smarter governance?</h2>
          <p className="text-white/90 text-lg mb-8">Join millions of citizens already using Smart Bharat to simplify their lives.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/schemes" 
              className="px-8 py-4 text-base font-bold rounded-full bg-white text-accent hover:bg-gray-50 shadow-lg transition-all"
            >
              Find Schemes For Me
            </Link>
            <Link 
              href="/complaints" 
              className="px-8 py-4 text-base font-bold rounded-full bg-transparent border-2 border-white text-white hover:bg-white hover:text-accent shadow-lg transition-all"
            >
              Report an Issue
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
