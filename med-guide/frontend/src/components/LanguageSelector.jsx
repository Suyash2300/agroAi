import React, { useState, useRef, useEffect } from 'react'
import { Globe, ChevronDown } from 'lucide-react'

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'mr', label: 'मराठी (Marathi)' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'de', label: 'Deutsch (German)' },
  { code: 'ja', label: '日本語 (Japanese)' },
  { code: 'zh-CN', label: '中文 (Chinese)' }
]

export function LanguageSelector() {
  const [isOpen, setIsOpen] = useState(false)
  const [currentLang, setCurrentLang] = useState('en')
  const dropdownRef = useRef(null)

  useEffect(() => {
    const match = document.cookie.match(/googtrans=\/en\/([^;]+)/)
    if (match && match[1]) {
      setCurrentLang(match[1])
    }
    
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLanguageChange = (code) => {
    setCurrentLang(code)
    setIsOpen(false)
    
    // Set the cookie securely for both paths
    document.cookie = `googtrans=/en/${code}; path=/`
    document.cookie = `googtrans=/en/${code}; path=/; domain=${window.location.hostname}`
    
    // Hard reload is required for Google Translate to cleanly translate React Apps 
    // without causing Virtual DOM tracking crashes.
    window.location.reload()
  }

  const currentLabel = LANGUAGES.find(l => l.code === currentLang)?.label || 'English'

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all"
      >
        <Globe size={16} className="text-slate-500" />
        <span className="text-sm font-semibold text-slate-700 hidden sm:inline-block">{currentLabel}</span>
        <ChevronDown size={14} className={`text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-44 bg-white border border-slate-100 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.08)] py-2 z-[9999] overflow-hidden translate-y-1 animate-in fade-in slide-in-from-top-2 duration-200">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              className={`w-full text-left px-4 py-2.5 text-sm font-medium transition-colors hover:bg-brand-accent/5 hover:text-brand-accent ${
                currentLang === lang.code ? 'text-brand-accent bg-brand-accent/5' : 'text-slate-600'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
