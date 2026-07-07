import React, { useState, useRef, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Paperclip, Loader2 } from 'lucide-react';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
}

const suggestedQuestions = [
  "I lost my Aadhaar card",
  "Schemes for students",
  "How to apply for passport?",
  "Report a pothole",
  "PM Kisan eligibility",
  "Ration card documents",
  "PAN card application",
  "Voter ID registration"
];

function getMockResponse(question: string): string {
  const q = question.toLowerCase();
  
  if (q.includes('aadhaar') || q.includes('lost')) {
    return `To replace your lost Aadhaar card, follow these steps:

1. **Visit UIDAI website** (uidai.gov.in) or the mAadhaar app
2. **Click 'Order Aadhaar Reprint'**
3. Enter your 12-digit Aadhaar number or VID
4. Verify with OTP on registered mobile
5. Pay ₹50 (including GST) online
6. Receive printed Aadhaar in 5-7 working days

📍 Alternatively, visit your nearest Aadhaar Seva Kendra.
📞 Helpline: 1947`;
  }
  
  if (q.includes('scheme') || q.includes('student')) {
    return `Here are government schemes available for students:

🎓 **National Scholarship Portal** — Merit-based scholarships from ₹5,000 to ₹50,000/year
📚 **PM Vidya Lakshmi** — Education loans up to ₹6.5 lakh without collateral
🏫 **Eklavya Schools** — Free quality education for tribal students
💻 **PM e-VIDYA** — Free online education resources
🎯 **INSPIRE Scholarship** — ₹5,000/month for science students

Would you like details on eligibility for any specific scheme?`;
  }
  
  if (q.includes('passport')) {
    return `Here's how to apply for a new passport:

📋 **Step-by-Step Process:**
1. Register at **passportindia.gov.in**
2. Fill the online application form (Form 1)
3. Book an appointment at nearest Passport Seva Kendra
4. Pay fees: ₹1,500 (Normal) or ₹3,500 (Tatkaal)
5. Visit PSK with original documents
6. Biometric collection + photo
7. Police verification
8. Passport delivered in 7-15 days (Normal) or 1-3 days (Tatkaal)

📄 **Required Documents:**
• Proof of Address
• Proof of Date of Birth
• Aadhaar Card
• Passport size photos`;
  }
  
  if (q.includes('pothole') || q.includes('road') || q.includes('complaint')) {
    return `To report a pothole or road issue:

🔧 **Method 1: Smart Bharat App**
• Go to Complaints section
• Select 'Road & Infrastructure' department
• Upload a photo and location
• Get complaint ID instantly

📱 **Method 2: CPGRAMS**
• Visit pgportal.gov.in
• Lodge complaint under PWD/Municipal Corporation

📞 **Method 3: Helplines**
• NHAI: 1033
• Local Municipal: 1916

⏱️ Resolution time: Usually 7-15 working days

Would you like me to register your complaint right now?`;
  }
  
  return `I understand you're asking about "${question}". Let me help you with that.

I can assist you with:
• 🏛️ Government schemes and eligibility
• 📄 Document requirements for any service
• 🗳️ Voter ID, Aadhaar, PAN, Passport services
• 🚧 Registering and tracking civic complaints
• 💰 Subsidies, loans, and financial assistance

Could you provide more details about what you need help with? I'm here to guide you step by step.`;
}

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: "Namaste! 🙏 I am Sahayak, your AI-powered civic companion. I can help you with government schemes, documents, complaints, and more. How can I assist you today?"
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = (text: string) => {
    if (!text.trim()) return;

    const userMsgId = Date.now().toString();
    setMessages(prev => [...prev, { id: userMsgId, sender: 'user', text: text.trim() }]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const responseText = getMockResponse(text.trim());
      setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'ai', text: responseText }]);
      setIsTyping(false);
    }, 1500);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  };

  return (
    <Layout>
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex gap-6 h-[calc(100vh-64px)]">
        
        {/* Left Sidebar (Desktop) */}
        <div className="hidden lg:flex flex-col w-80 shrink-0 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50/50">
            <button 
              onClick={() => setMessages([messages[0]])}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-primary text-white font-medium rounded-xl hover:bg-primary/90 transition-colors"
            >
              <Bot className="w-5 h-5" />
              New Conversation
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Suggested Queries</h3>
            <div className="space-y-2">
              {suggestedQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(q)}
                  className="block w-full text-left px-4 py-3 rounded-xl text-sm text-gray-700 bg-gray-50 hover:bg-gray-100 transition-colors border border-transparent hover:border-gray-200"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col bg-gray-50 rounded-2xl shadow-sm border border-gray-200 overflow-hidden relative">
          
          {/* Header */}
          <div className="px-6 py-4 bg-white border-b border-gray-200 flex items-center justify-between z-10 shrink-0">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                  <Bot className="w-6 h-6" />
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  Sahayak AI <span className="text-xl">🤖</span>
                </h2>
                <p className="text-xs font-medium text-gray-500">Your 24/7 Civic Companion</p>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.2 }}
                  className={`flex items-end gap-3 max-w-[85%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                >
                  {/* Avatar */}
                  <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-sm
                    ${msg.sender === 'user' ? 'bg-gray-200 text-gray-600' : 'bg-primary text-white'}`}
                  >
                    {msg.sender === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                  </div>
                  
                  {/* Bubble */}
                  <div className={`px-5 py-3.5 rounded-2xl shadow-sm whitespace-pre-wrap text-[15px] leading-relaxed
                    ${msg.sender === 'user' 
                      ? 'bg-primary text-white rounded-br-none' 
                      : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
                    }`}
                  >
                    {/* Render markdown-like bold text manually for mock response simplicity */}
                    {msg.text.split('\n').map((line, i) => {
                      if (line.includes('**')) {
                        const parts = line.split('**');
                        return (
                          <span key={i} className="block">
                            {parts.map((part, j) => (j % 2 === 1 ? <strong key={j}>{part}</strong> : part))}
                          </span>
                        );
                      }
                      return <span key={i} className="block">{line}</span>;
                    })}
                  </div>
                </motion.div>
              ))}
              
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-end gap-3 max-w-[85%]"
                >
                  <div className="shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shadow-sm">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="px-5 py-4 bg-white border border-gray-100 rounded-2xl rounded-bl-none shadow-sm flex gap-1.5 items-center">
                    <motion.div className="w-2 h-2 bg-gray-400 rounded-full" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} />
                    <motion.div className="w-2 h-2 bg-gray-400 rounded-full" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} />
                    <motion.div className="w-2 h-2 bg-gray-400 rounded-full" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-gray-200">
            <div className="flex gap-3">
              {/* Mobile suggested queries scroll (hidden on desktop) */}
              <div className="lg:hidden flex gap-2 overflow-x-auto pb-3 mb-2 -mx-4 px-4 scrollbar-hide">
                {suggestedQuestions.slice(0,4).map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(q)}
                    className="shrink-0 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium rounded-full whitespace-nowrap transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-end gap-2 bg-gray-50 p-2 rounded-2xl border border-gray-200 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all">
              <button type="button" className="p-3 text-gray-400 hover:text-gray-600 rounded-xl transition-colors">
                <Paperclip className="w-5 h-5" />
              </button>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask Sahayak..."
                className="flex-1 max-h-32 min-h-[44px] bg-transparent border-none resize-none focus:ring-0 py-3 px-2 text-gray-700 text-base"
                rows={1}
              />
              <button 
                onClick={() => handleSend(input)}
                disabled={!input.trim() || isTyping}
                className="p-3 bg-primary text-white rounded-xl hover:bg-primary/90 disabled:opacity-50 disabled:hover:bg-primary transition-colors shadow-sm"
              >
                {isTyping ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </button>
            </div>
            <p className="text-center text-[11px] text-gray-400 mt-3 font-medium">
              Sahayak can make mistakes. Consider verifying important information.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
