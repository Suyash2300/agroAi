import React from 'react'
import { Plus } from 'lucide-react'

export const AnalysisCard = ({ analysis }) => {
  return (
    <div className="bg-white border border-slate-200 p-5 rounded-medical shadow-sm hover:shadow-md transition-all group">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-slate-100 overflow-hidden">
          <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${analysis.name}`} alt={analysis.name} />
        </div>
        <div>
          <h4 className="font-bold text-brand-primary text-sm">{analysis.name}</h4>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">{analysis.time}</p>
        </div>
      </div>
      
      <div className="bg-surface-soft rounded-xl p-3 mb-4">
        <p className="text-xs text-brand-secondary mb-1">Presented Symptom</p>
        <p className="font-bold text-sm text-brand-primary">{analysis.symptom}</p>
      </div>

      <div className="flex items-center justify-between">
        <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-tight ${
          analysis.level === 'safe' ? 'bg-medical-safe/10 text-medical-safe' :
          analysis.level === 'warn' ? 'bg-medical-warn/10 text-medical-warn' :
          'bg-medical-error/10 text-medical-error'
        }`}>
          {analysis.status}
        </span>
        <button className="text-slate-300 group-hover:text-brand-accent transition-colors">
          <Plus size={20} />
        </button>
      </div>
    </div>
  )
}
