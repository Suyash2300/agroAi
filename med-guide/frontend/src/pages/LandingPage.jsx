import React from 'react';
import { Consultations } from './Consultations';
import { KnowledgeHub } from './KnowledgeHub';
import { Activity, ArrowRight, ShieldCheck, HeartPulse } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LanguageSelector } from '../components/LanguageSelector';

export const LandingPage = () => {
  const navigate = useNavigate();

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-surface-base font-sans overflow-x-hidden text-slate-800">
      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => scrollToSection('home')}>
          <div className="bg-brand-accent p-1.5 rounded-lg text-white">
            <Activity size={18} />
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-brand-primary">
            MediGuide <span className="text-brand-accent">AI</span>
          </h1>
        </div>
        <div className="hidden md:flex items-center gap-8 font-bold text-sm text-slate-500">
          <button onClick={() => scrollToSection('home')} className="hover:text-brand-accent transition-colors">Home</button>
          <button onClick={() => scrollToSection('about')} className="hover:text-brand-accent transition-colors">About</button>
          <button onClick={() => scrollToSection('consultation')} className="hover:text-brand-accent transition-colors">Consultation</button>
          <button onClick={() => scrollToSection('knowledge')} className="hover:text-brand-accent transition-colors">Knowledge Hub</button>
        </div>
        <div className="flex items-center gap-4">
          <LanguageSelector />
          <button onClick={() => navigate('/login')} className="text-sm font-bold text-brand-primary hover:text-brand-accent transition-colors ml-4">
            Admin Login
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="pt-32 pb-20 px-4 flex flex-col items-center justify-center min-h-[80vh] bg-gradient-to-b from-brand-accent/5 to-transparent text-center">
        <div className="max-w-4xl mx-auto space-y-8 relative">
          <div className="absolute top-[-20%] left-[-10%] w-72 h-72 bg-brand-accent/10 rounded-full blur-[80px]" />
          <div className="absolute top-[-10%] right-[-10%] w-72 h-72 bg-brand-primary/10 rounded-full blur-[80px]" />
          
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-accent/10 text-brand-accent text-xs font-bold border border-brand-accent/20">
            <span className="w-2 h-2 rounded-full bg-brand-accent animate-pulse" />
            AI-Powered Medical Assistance
          </div>
          
          <h2 className="text-5xl md:text-7xl font-black text-brand-primary tracking-tight leading-[1.1]">
            Your Smart Health <br/><span className="text-brand-accent">Companion</span>
          </h2>
          
          <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Instantly analyze symptoms, scan medicine packaging, and access a comprehensive library of medical knowledge completely powered by advanced AI.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
            <button onClick={() => scrollToSection('consultation')} className="px-8 py-4 w-full sm:w-auto bg-brand-primary text-white font-bold rounded-2xl shadow-xl shadow-brand-primary/20 hover:bg-brand-secondary transition-all flex items-center justify-center gap-2 group">
              Start Free Consultation
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button onClick={() => scrollToSection('knowledge')} className="px-8 py-4 w-full sm:w-auto border-2 border-slate-200 text-slate-600 font-bold rounded-2xl hover:border-brand-accent hover:bg-brand-accent/5 hover:text-brand-accent transition-all">
              Explore Knowledge Hub
            </button>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 px-4 bg-white relative">
        <div className="max-w-6xl mx-auto text-center space-y-16">
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-brand-accent uppercase tracking-widest">Why MediGuide?</h3>
            <h2 className="text-3xl md:text-4xl font-bold text-brand-primary">Intelligent Care Designed For You</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Activity, title: 'Instant Analysis', desc: 'Get immediate breakdown of your symptoms with recommended OTC advice.' },
              { icon: ShieldCheck, title: 'Secure & Private', desc: 'Your health data is completely anonymous and fully encrypted.' },
              { icon: HeartPulse, title: 'Reliable Guides', desc: 'Access clinician-reviewed articles for hundreds of medical conditions.' }
            ].map((ft, i) => (
              <div key={i} className="p-8 rounded-[2rem] bg-slate-50 border border-slate-100 hover:border-brand-accent/30 hover:shadow-xl hover:shadow-brand-accent/5 transition-all group">
                <div className="w-16 h-16 rounded-2xl bg-white shadow-md flex items-center justify-center text-brand-accent mx-auto mb-6 group-hover:scale-110 transition-transform">
                  <ft.icon size={28} />
                </div>
                <h4 className="text-xl font-bold text-brand-primary mb-3">{ft.title}</h4>
                <p className="text-slate-500 leading-relaxed text-sm">{ft.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Consultation Section */}
      <section id="consultation" className="py-16 md:py-24 bg-surface-base">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-4 mb-12 px-4">
            <h3 className="text-sm font-extrabold text-brand-accent uppercase tracking-widest">Try It Now</h3>
            <h2 className="text-3xl md:text-4xl font-bold text-brand-primary">AI Medical Consultation</h2>
          </div>
          <div className="shadow-2xl shadow-brand-primary/5 rounded-[2rem] overflow-hidden bg-white border border-slate-100">
            {/* Limit max height or let it flow naturally */}
            <Consultations />
          </div>
        </div>
      </section>

      {/* Knowledge Hub Section */}
      <section id="knowledge" className="py-16 md:py-24 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-4 mb-12 px-4">
            <h3 className="text-sm font-extrabold text-brand-accent uppercase tracking-widest">Library</h3>
            <h2 className="text-3xl md:text-4xl font-bold text-brand-primary">Knowledge Hub</h2>
          </div>
          <div className="shadow-2xl shadow-brand-primary/5 rounded-[2rem] overflow-hidden bg-slate-50 border border-slate-100">
            <KnowledgeHub />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-brand-primary text-white py-12 px-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-6 opacity-80">
          <Activity size={24} className="text-brand-accent" />
          <h2 className="text-2xl font-black tracking-tight">MediGuide <span className="text-brand-accent">AI</span></h2>
        </div>
        <p className="text-slate-400 text-sm max-w-md mx-auto">
          Empowering users with intelligent medical information. For informational purposes only. Do not replace professional medical advice.
        </p>
      </footer>
    </div>
  );
};
