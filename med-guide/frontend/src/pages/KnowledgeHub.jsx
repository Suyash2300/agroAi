import React, { useState } from 'react'
import {
  Search,
  HeartPulse,
  Stethoscope,
  Flame,
  Leaf,
  Clock,
  ExternalLink,
  ChevronRight,
  BookOpen
} from 'lucide-react'

const CATEGORIES = [
  { id: 'all', label: 'All Resources', icon: BookOpen },
  { id: 'common', label: 'Common Ailments', icon: Stethoscope },
  { id: 'first-aid', label: 'First Aid', icon: Flame },
  { id: 'chronic', label: 'Chronic Care', icon: HeartPulse },
  { id: 'wellness', label: 'Wellness Tips', icon: Leaf },
]

const RESOURCES = [
  {
    id: 1,
    title: 'Managing Seasonal Allergies',
    category: 'common',
    summary: 'Effective strategies to reduce symptoms during peak pollen seasons.',
    readTime: '4 min',
    level: 'General',
    color: 'text-cyan-500 bg-cyan-50',
    content: {
      overview: 'Allergic rhinitis, commonly known as seasonal allergies or hay fever, occurs when your immune system overreacts to an outdoor allergen, such as pollen.',
      symptoms: ['Sneezing', 'Runny or stuffy nose', 'Watery and itchy eyes', 'Itchy sinuses or ear canals'],
      prevention: [
        'Check local pollen forecasts and stay indoors when they are high.',
        'Keep windows and doors closed during spring and summer.',
        'Shower and change clothes after being outside.',
        'Use an air purifier with a HEPA filter.'
      ],
      treatment: 'Over-the-counter antihistamines (like Loratadine), nasal corticosteroids, and decongestants are commonly used. Consult a doctor for severe cases.'
    }
  },
  {
    id: 2,
    title: 'Basic CPR Guide',
    category: 'first-aid',
    summary: 'Essential life-saving steps for cardiac emergencies.',
    readTime: '6 min',
    level: 'Urgent',
    color: 'text-rose-500 bg-rose-50',
    content: {
      overview: 'Cardiopulmonary Resuscitation (CPR) is an emergency procedure that can help save a person’s life if their breathing or heart stops.',
      symptoms: ['Unresponsiveness', 'No breathing or only gasping', 'No pulse'],
      prevention: [
        'Ensure the scene is safe before approaching.',
        'Check for responsiveness and call emergency services immediately.',
        'Place the person on their back on a firm, flat surface.'
      ],
      treatment: 'Perform 30 chest compressions (at least 2 inches deep) followed by 2 rescue breaths. Repeat at a rate of 100-120 compressions per minute until help arrives.'
    }
  },
  {
    id: 3,
    title: 'Diabetes Management 101',
    category: 'chronic',
    summary: 'A comprehensive guide to blood sugar monitoring and diet.',
    readTime: '10 min',
    level: 'Clinical',
    color: 'text-indigo-500 bg-indigo-50',
    content: {
      overview: 'Living with diabetes requires a dedicated management plan to keep blood sugar levels within a target range, reducing the risk of complications.',
      symptoms: ['Frequent urination', 'Increased thirst', 'Unexplained weight loss', 'Extreme fatigue'],
      prevention: [
        'Maintain a balanced diet rich in fiber and lean proteins.',
        'Engage in at least 150 minutes of moderate-intensity exercise per week.',
        'Regularly monitor blood glucose levels as prescribed.'
      ],
      treatment: 'Treatment varies by type but may include insulin therapy, oral medications (like Metformin), and strict lifestyle modifications.'
    }
  },
  {
    id: 4,
    title: 'Sleep Hygiene Best Practices',
    category: 'wellness',
    summary: 'Improve your mental clarity with a better sleep routine.',
    readTime: '5 min',
    level: 'General',
    color: 'text-emerald-500 bg-emerald-50',
    content: {
      overview: 'Sleep hygiene refers to a series of healthy sleep habits that can improve your ability to fall asleep and stay asleep throughout the night.',
      symptoms: ['Difficulty falling asleep', 'Frequent nighttime awakenings', 'Daytime sleepiness', 'Poor concentration'],
      prevention: [
        'Stick to a consistent sleep schedule, even on weekends.',
        'Make your bedroom dark, quiet, and cool.',
        'Avoid caffeine and heavy meals close to bedtime.',
        'Limit blue light exposure from screens 1 hour before sleep.'
      ],
      treatment: 'Consistently following these routines usually resolves most non-medical sleep issues. Consult a sleep specialist if insomnia persists.'
    }
  },
  {
    id: 5,
    title: 'Hypertension Management',
    category: 'chronic',
    summary: 'A complete guide to managing high blood pressure and reducing heart risk.',
    readTime: '8 min',
    level: 'Clinical',
    color: 'text-indigo-500 bg-indigo-50',
    content: {
      overview: 'Hypertension (High Blood Pressure) is a condition where the force of the blood against your artery walls is high enough that it may eventually cause heart disease.',
      symptoms: ['Severe headaches', 'Shortness of breath', 'Nosebleeds', 'Chest pain', 'Vision changes'],
      prevention: [
        'Reduce sodium (salt) intake in your diet.',
        'Adopt the DASH diet (rich in fruits, veggies, and lean protein).',
        'Maintain a healthy weight and exercise regularly.',
        'Limit alcohol and quit smoking.'
      ],
      treatment: 'Treatment usually involves lifestyle changes and antihypertensive medications like ACE inhibitors or Beta-blockers. Consistent monitoring is key.'
    }
  },
  {
    id: 6,
    title: 'Food Poisoning Recovery',
    category: 'common',
    summary: 'What to eat, what to avoid, and when to seek emergency help.',
    readTime: '5 min',
    level: 'General',
    color: 'text-cyan-500 bg-cyan-50',
    content: {
      overview: 'Foodborne illness results from eating contaminated, spoiled, or toxic food. Most cases of food poisoning resolve within 24–48 hours.',
      symptoms: ['Abdominal cramps', 'Diarrhea', 'Vomiting', 'Fever', 'Loss of appetite'],
      prevention: [
        'Wash hands, utensils, and food surfaces frequently.',
        'Cook foods to a safe temperature using a thermometer.',
        'Refrigerate or freeze perishable foods promptly.',
        'Defrost food safely in the refrigerator.'
      ],
      treatment: 'The main goal is hydration. Sip electrolytes and water. Gradually reintroduce bland foods (BRAT diet: Bananas, Rice, Applesauce, Toast).'
    }
  },
  {
    id: 7,
    title: 'Emergency: Choking Signs',
    category: 'first-aid',
    summary: 'Step-by-step instructions for when someone is choking.',
    readTime: '3 min',
    level: 'Urgent',
    color: 'text-rose-500 bg-rose-50',
    content: {
      overview: 'Choking occurs when a foreign object lodges in the throat or windpipe, blocking the flow of air. Quick action is vital.',
      symptoms: ['Inability to speak or breathe', 'Weak, ineffective cough', 'Clutching the throat (universal sign)', 'Skin turning blue'],
      prevention: [
        'Cut food into small pieces and chew thoroughly.',
        'Avoid talking or laughing while eating.',
        'Keep small objects out of reach of children.'
      ],
      treatment: 'Stand behind the person, wrap your arms around their waist. Make a fist and place it above the navel. Perform quick, upward thrusts (Heimlich Maneuver) until the object is expelled.'
    }
  },
  {
    id: 8,
    title: 'Stress Relief Protocols',
    category: 'wellness',
    summary: 'Evidence-based techniques to lower cortisol and improve focus.',
    readTime: '5 min',
    level: 'General',
    color: 'text-emerald-500 bg-emerald-50',
    content: {
      overview: 'Chronic stress can lead to long-term health issues; managing it effectively improves both mental and physical resilience.',
      symptoms: ['Irritability', 'Muscle tension', 'Headaches', 'High heart rate', 'Anxiety'],
      prevention: [
        'Practice deep breathing (Box Breathing: 4s inhale, 4s hold, 4s exhale, 4s hold).',
        'Incorporate mindfulness or daily meditation.',
        'Limit excessive caffeine and screen time.',
        'Prioritize daily physical activity.'
      ],
      treatment: 'Behavioral strategies and regular wellness checks are effective. Seek professional therapy (CBT) for persistent, overwhelming stress.'
    }
  },
  {
    id: 9,
    title: 'Modern Wound Care',
    category: 'first-aid',
    summary: 'how to properly clean, treat, and bandage minor cuts and scrapes.',
    readTime: '4 min',
    level: 'Urgent',
    color: 'text-rose-500 bg-rose-50',
    content: {
      overview: 'Primary wound care prevents infection and speeds up the body’s natural healing process.',
      symptoms: ['Bleeding', 'Redness around the cut', 'Localized pain', 'Swelling'],
      prevention: [
        'Wash hands before touching any open wound.',
        'Stop bleeding by applying gentle pressure.',
        'Rinse the wound with clean water to remove debris.'
      ],
      treatment: 'Apply a thin layer of antibiotic ointment and cover with a sterile bandage. Monitor for signs of infection like pus or worsening redness.'
    }
  }
]

const GuideView = ({ guide, onBack }) => {
  return (
    <div className="fixed inset-0 z-[60] bg-white overflow-y-auto animate-in slide-in-from-right duration-300 pointer-events-auto">
      {/* Article Header */}
      <div className="sticky top-0 bg-white/90 backdrop-blur-md border-b border-slate-100 z-10 px-4 sm:px-8 py-3 sm:py-4 flex items-center justify-between">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-brand-accent font-bold transition-colors text-sm sm:text-base">
          <ChevronRight className="rotate-180" size={18} sm:size={20} /> <span className="hidden xs:inline">Back to Hub</span><span className="xs:hidden">Back</span>
        </button>
        <div className="flex items-center gap-4">
          <span className={`px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-[9px] sm:text-[11px] font-extrabold uppercase tracking-widest ${guide.color}`}>
            {guide.level}
          </span>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-16 space-y-8 sm:space-y-12">
        <header className="space-y-4 sm:space-y-6">
          <div className="flex items-center gap-3 text-slate-400 font-bold text-xs sm:text-sm">
            <BookOpen size={16} sm:size={18} /> {guide.category.toUpperCase()} • {guide.readTime}
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-brand-primary leading-tight">
            {guide.title}
          </h1>
          <p className="text-lg sm:text-xl text-slate-500 italic leading-relaxed">
            "{guide.summary}"
          </p>
        </header>

        <section className="space-y-4 sm:space-y-6">
          <div className="flex items-center gap-3 text-brand-primary font-bold text-base sm:text-lg">
            <div className="w-1 h-5 sm:w-1.5 sm:h-6 bg-brand-accent rounded-full" />
            Clinical Overview
          </div>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            {guide.content.overview}
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10">
          <section className="space-y-3 sm:space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-brand-primary flex items-center gap-2">
              <Stethoscope size={18} sm:size={20} className="text-brand-accent" /> Key Symptoms
            </h3>
            <ul className="space-y-2 sm:space-y-3">
              {guide.content.symptoms.map((s, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-600 font-medium text-sm sm:text-base">
                  <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-accent flex-shrink-0" />
                  {s}
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-3 sm:space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-brand-primary flex items-center gap-2">
              <Flame size={18} sm:size={20} className="text-rose-500" /> Immediate Care
            </h3>
            <ul className="space-y-2 sm:space-y-3">
              {guide.content.prevention.map((p, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-600 font-medium p-3 bg-slate-50 rounded-xl border border-slate-100 italic text-sm sm:text-base">
                  {p}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="p-6 sm:p-8 bg-brand-primary rounded-2xl sm:rounded-3xl text-white space-y-3 sm:space-y-4 shadow-2xl shadow-brand-primary/20">
          <h3 className="text-lg sm:text-xl font-bold flex items-center gap-2">
            <HeartPulse size={20} sm:size={24} className="text-brand-accent" /> Modern Treatment Approach
          </h3>
          <p className="text-white/80 leading-relaxed text-sm sm:text-base">
            {guide.content.treatment}
          </p>
        </section>

        <footer className="pt-8 sm:pt-10 border-t border-slate-100 flex flex-col items-center gap-4 text-center">
          <p className="text-slate-400 text-[10px] sm:text-xs max-w-lg italic">
            This guide was generated by MediGuide AI and reviewed for clinical accuracy. This does not replace professional medical advice from your physician.
          </p>
          <button onClick={onBack} className="w-full sm:w-auto px-8 py-3 bg-slate-100 text-brand-primary font-bold rounded-xl hover:bg-slate-200 transition-colors mt-4">
            Finish Reading
          </button>
        </footer>
      </div>
    </div>
  )
}

export const KnowledgeHub = () => {
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedGuide, setSelectedGuide] = useState(null)

  const filteredResources = RESOURCES.filter(res => {
    const matchesCategory = activeCategory === 'all' || res.category === activeCategory
    const matchesSearch = res.title.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  if (selectedGuide) {
    return <GuideView guide={selectedGuide} onBack={() => setSelectedGuide(null)} />
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8 sm:space-y-10">
      {/* Search Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6 pb-6 border-b border-slate-100">
        <div className="space-y-1 sm:space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-primary">Knowledge Hub</h2>
          <p className="text-xs sm:text-sm text-slate-500">Verified medical resources and health guides.</p>
        </div>

        <div className="relative w-full lg:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for conditions, tips..."
            className="w-full bg-white border border-slate-200 rounded-2xl py-2.5 sm:py-3 pl-10 pr-4 text-sm focus:ring-2 focus:ring-brand-accent shadow-sm shadow-slate-200/40 outline-none transition-all"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-2 lg:gap-3">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon
          const isActive = activeCategory === cat.id
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all ${isActive
                ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20 scale-105'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-brand-accent hover:text-brand-accent'
                }`}
            >
              <Icon size={14} sm:size={16} />
              {cat.label}
            </button>
          )
        })}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
        {filteredResources.map((res) => (
          <div key={res.id} className="bg-white border border-slate-100 rounded-medical-lg p-5 sm:p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <span className={`px-3 py-1 rounded-full text-[9px] sm:text-[10px] font-extrabold uppercase tracking-widest ${res.color}`}>
                {res.level}
              </span>
              <div className="flex items-center gap-1.5 text-slate-400 text-[10px] sm:text-[11px] font-medium">
                <Clock size={12} /> {res.readTime}
              </div>
            </div>

            <h3 className="text-lg sm:text-xl font-bold text-brand-primary mb-2 sm:mb-3 group-hover:text-brand-accent transition-colors">
              {res.title}
            </h3>
            <p className="text-slate-500 text-xs sm:text-sm leading-relaxed mb-6 sm:mb-8">
              {res.summary}
            </p>

            <div className="flex items-center justify-between pt-4 sm:pt-6 border-t border-slate-50">
              <button
                onClick={() => setSelectedGuide(res)}
                className="text-brand-accent text-xs sm:text-sm font-bold flex items-center gap-1.5 hover:underline"
              >
                Read Guide <ChevronRight size={14} sm:size={16} />
              </button>
              <div className="p-2 bg-slate-50 rounded-lg text-slate-300 group-hover:text-brand-accent group-hover:bg-brand-accent/5 transition-all">
                <ExternalLink size={16} sm:size={18} />
              </div>
            </div>
          </div>
        ))}

        {filteredResources.length === 0 && (
          <div className="col-span-full py-12 sm:py-20 text-center space-y-4">
            <div className="bg-slate-50 w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center mx-auto text-slate-300">
              <Search size={24} sm:size={32} />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-400">No resources found</h3>
            <button onClick={() => { setSearchQuery(''); setActiveCategory('all'); }} className="text-brand-accent font-bold hover:underline">
              Clear all filters
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
