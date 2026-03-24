import { Menu, Activity } from 'lucide-react'
import { LanguageSelector } from '../LanguageSelector'

export const Header = ({ onMenuToggle }) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
      <div className="flex items-center gap-2 sm:gap-4">
        <button
          onClick={onMenuToggle}
          className="p-2 text-slate-500 hover:bg-surface-soft rounded-full transition-colors"
        >
          <Menu size={20} />
        </button>

        <div className="flex items-center gap-2.5 ml-1">
          <div className="bg-brand-accent p-1.5 rounded-lg text-white">
            <Activity size={18} />
          </div>
          <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-brand-primary">
            MediGuide <span className="text-brand-accent">AI</span>
          </h1>
        </div>
      </div>

      <LanguageSelector />
    </header>
  )
}


