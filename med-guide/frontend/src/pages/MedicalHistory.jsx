import React, { useEffect, useState } from 'react'
import { 
  History, 
  Search, 
  Pill, 
  Camera, 
  Calendar, 
  Clock, 
  ChevronRight, 
  ArrowUpRight,
  Filter,
  MoreVertical,
  Download,
  Share2,
  CheckCircle2,
  Trash2,
  Mic
} from 'lucide-react'

const HISTORY_MOCK_DATA = [
  { 
    id: 1, 
    date: 'Mar 20, 2026', 
    time: '09:45 AM', 
    type: 'Search', 
    input: 'Amoxicillin 500mg', 
    status: 'Verified',
    result: { 
      name: 'Amoxicillin', 
      detail: 'Antibiotic (Penicillin group)', 
      summary: 'Used for bacterial infections like pneumonia and strep throat.' 
    } 
  },
  { 
    id: 2, 
    date: 'Mar 18, 2026', 
    time: '02:15 PM', 
    type: 'Scan', 
    input: 'Prescription_A24.jpg', 
    status: 'Verified',
    result: { 
      name: 'Lisinopril', 
      detail: 'ACE Inhibitor', 
      summary: 'Used to treat high blood pressure and prevent heart failure.' 
    } 
  },
  { 
    id: 3, 
    date: 'Mar 15, 2026', 
    time: '11:10 AM', 
    type: 'Search', 
    input: 'Ibuprofen', 
    status: 'Verified',
    result: { 
      name: 'Ibuprofen', 
      detail: 'NSAID (Pain Reliever)', 
      summary: 'Used for reducing fever and treating pain or inflammation.' 
    } 
  },
  { 
    id: 4, 
    date: 'Mar 12, 2026', 
    time: '08:00 AM', 
    type: 'Scan', 
    input: 'Bottle_Side_Label.png', 
    status: 'Verified',
    result: { 
      name: 'Metformin', 
      detail: 'Antidiabetic', 
      summary: 'Controls blood sugar levels in people with type 2 diabetes.' 
    } 
  },
  { 
    id: 5, 
    date: 'Mar 10, 2026', 
    time: '04:30 PM', 
    type: 'Search', 
    input: 'Atorvastatin', 
    status: 'Verified',
    result: { 
      name: 'Atorvastatin', 
      detail: 'Statin (Lipid-lowering)', 
      summary: 'Used to lower cholesterol and reduce the risk of heart disease.' 
    } 
  }
]

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'
const CLIENT_ID_KEY = 'medguide_client_id'

const getClientId = () => {
  try {
    let id = localStorage.getItem(CLIENT_ID_KEY)
    if (!id) {
      id = window.crypto?.randomUUID ? window.crypto.randomUUID() : `anon-${Date.now()}`
      localStorage.setItem(CLIENT_ID_KEY, id)
    }
    return id
  } catch {
    return 'anonymous'
  }
}

export const MedicalHistory = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [history, setHistory] = useState(HISTORY_MOCK_DATA)

  useEffect(() => {
    const run = async () => {
      try {
        const resp = await fetch(
          `${API_BASE_URL}/api/history?clientId=${encodeURIComponent(getClientId())}`,
        )
        if (!resp.ok) return
        const data = await resp.json()
        if (data?.items) setHistory(data.items)
      } catch {
        // Keep fallback mock data if backend isn't running.
      }
    }
    run()
  }, [])

  const handleClearHistory = async () => {
    if (!window.confirm("Are you sure you want to clear your entire medical history?")) {
      return
    }
    try {
      const clientId = getClientId()
      const url = `${API_BASE_URL}/api/history?clientId=${encodeURIComponent(clientId)}`
      console.log('Attempting to clear history at:', url)
      
      const resp = await fetch(url, {
        method: 'DELETE'
      })
      
      if (resp.ok) {
        setHistory([])
        console.log('History successfully cleared')
      } else {
        const errData = await resp.json().catch(() => ({}))
        console.error('Failed to clear history backend error:', errData)
        alert(`Failed to clear history: ${errData.error || 'Server error'}`)
      }
    } catch (err) {
      console.error('Failed to clear history network/fetch error:', err)
      alert(`Connection error: Could not reach the server at ${API_BASE_URL}`)
    }
  }

  const handleDeleteIndividual = async (id) => {
    if (!window.confirm("Are you sure you want to delete this report?")) {
      return
    }
    try {
      const clientId = getClientId()
      const url = `${API_BASE_URL}/api/history?clientId=${encodeURIComponent(clientId)}&id=${id}`
      
      const resp = await fetch(url, {
        method: 'DELETE'
      })
      
      if (resp.ok) {
        setHistory(prev => prev.filter(item => item.id !== id))
      } else {
        const errData = await resp.json().catch(() => ({}))
        alert(`Failed to delete record: ${errData.error || 'Server error'}`)
      }
    } catch (err) {
      alert(`Connection error: Could not reach the server at ${API_BASE_URL}`)
    }
  }

  const filteredHistory = history.filter(item => {
    const matchesSearch = item.input.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.result.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = filterType === 'all' || item.type.toLowerCase() === filterType.toLowerCase()
    return matchesSearch && matchesType
  })

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6 sm:space-y-8">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-brand-accent mb-1">
            <History size={18} />
            <span className="text-[10px] font-extrabold uppercase tracking-widest">User Logs</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-primary">Medical History</h2>
          <p className="text-sm text-slate-500">Track and review all your previous AI scans and medicine searches.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
             <button 
               onClick={() => setFilterType('all')}
               className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${filterType === 'all' ? 'bg-brand-primary text-white' : 'text-slate-500 hover:bg-slate-50'}`}
             >
               All
             </button>
             <button 
               onClick={() => setFilterType('search')}
               className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${filterType === 'search' ? 'bg-brand-primary text-white' : 'text-slate-500 hover:bg-slate-50'}`}
             >
               Searches
             </button>
             <button 
               onClick={() => setFilterType('scan')}
               className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${filterType === 'scan' ? 'bg-brand-primary text-white' : 'text-slate-500 hover:bg-slate-50'}`}
             >
               Scans
             </button>
             <button 
               onClick={() => setFilterType('voice')}
               className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${filterType === 'voice' ? 'bg-brand-primary text-white' : 'text-slate-500 hover:bg-slate-50'}`}
             >
               Voice
             </button>
          </div>
          <button 
            onClick={handleClearHistory}
            className="flex items-center justify-center gap-2 px-4 py-2 h-[42px] bg-red-50 text-red-500 hover:bg-red-100 rounded-xl text-xs font-bold transition-colors border border-red-100"
            title="Clear History"
          >
            <Trash2 size={16} /> <span className="sm:hidden lg:inline">Clear History</span>
          </button>
        </div>
      </div>

      {/* Global Search/Filter bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search within history..."
            className="w-full bg-slate-50 border-none rounded-xl py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-brand-accent transition-all"
          />
        </div>
        <button className="flex items-center justify-center gap-2 px-6 py-2.5 bg-brand-primary text-white rounded-xl text-sm font-bold hover:bg-brand-secondary transition-colors">
          <Filter size={16} /> Filter Results
        </button>
      </div>

      {/* History List */}
      <div className="space-y-4">
        {filteredHistory.length > 0 ? (
          filteredHistory.map((item) => (
            <div 
              key={item.id} 
              className="bg-white border border-slate-100 rounded-medical p-4 sm:p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group relative overflow-hidden"
            >
              <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                {/* Type Icon */}
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110 ${item.type === 'Scan' ? 'bg-indigo-50 text-indigo-500' : item.type === 'Voice' ? 'bg-red-50 text-red-500' : 'bg-brand-accent/10 text-brand-accent'}`}>
                  {item.type === 'Scan' ? <Camera size={24} /> : item.type === 'Voice' ? <Mic size={24} /> : <Pill size={24} />}
                </div>

                {/* Info Container */}
                <div className="flex-1 min-w-0 space-y-2 sm:space-y-0 sm:flex sm:items-center sm:gap-6">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-brand-primary truncate">{item.input}</h3>
                      <span className="flex items-center gap-1 text-[10px] font-extrabold text-medical-safe px-2 py-0.5 bg-medical-safe/10 rounded-full uppercase tracking-widest">
                        <CheckCircle2 size={10} /> {item.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 font-bold uppercase tracking-wide">
                      <span className="flex items-center gap-1.5"><Calendar size={12} /> {item.date}</span>
                      <span className="flex items-center gap-1.5"><Clock size={12} /> {item.time}</span>
                      <span className="px-2 py-0.5 bg-slate-100 rounded-lg text-slate-500">{item.type} Mode</span>
                    </div>
                  </div>

                  {/* AI Prediction Preview */}
                  <div className="hidden lg:block w-64 p-3 bg-surface-soft rounded-xl border border-slate-100">
                    <p className="text-[10px] text-brand-accent font-extrabold uppercase tracking-widest mb-1">AI Classification</p>
                    <p className="text-xs font-bold text-brand-primary truncate">{item.result.name}</p>
                    <p className="text-[10px] text-slate-500 truncate">{item.result.detail}</p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 sm:ml-auto">
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDeleteIndividual(item.id); }}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Report"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button className="text-slate-300 hover:text-slate-500">
                     <MoreVertical size={16} />
                   </button>
                </div>
              </div>

              {/* Mobile-only summary preview */}
              <div className="mt-4 pt-4 border-t border-slate-50 lg:hidden">
                 <p className="text-[11px] text-slate-500 leading-relaxed italic">
                   "{item.result.summary}"
                 </p>
              </div>
            </div>
          ))
        ) : (
          <div className="py-20 text-center space-y-4 bg-white rounded-3xl border border-dashed border-slate-200">
            <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto text-slate-300">
              <History size={32} />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-slate-400">No medical history found</h3>
              <p className="text-sm text-slate-400">Try adjusting your filters or start a new scan.</p>
            </div>
            <button 
              onClick={() => {setSearchQuery(''); setFilterType('all');}}
              className="px-6 py-2 bg-brand-accent text-white font-bold rounded-xl hover:bg-brand-accent-hover transition-all"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>

      {/* Stats section at footer */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
        <div className="p-5 bg-white border border-slate-100 rounded-2xl flex items-center gap-4">
          <div className="w-10 h-10 bg-brand-accent/10 text-brand-accent flex items-center justify-center rounded-xl">
             <History size={20} />
          </div>
          <div>
            <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Total Reports</p>
            <p className="text-xl font-bold text-brand-primary">{history.length}</p>
          </div>
        </div>
        <div className="p-5 bg-white border border-slate-100 rounded-2xl flex items-center gap-4">
          <div className="w-10 h-10 bg-medical-safe/10 text-medical-safe flex items-center justify-center rounded-xl">
             <CheckCircle2 size={20} />
          </div>
          <div>
            <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Verified Scans</p>
            <p className="text-xl font-bold text-brand-primary">
              {history.filter((it) => it.type === 'Scan' && it.status === 'Verified').length}
            </p>
          </div>
        </div>
        <div className="p-5 bg-white border border-slate-100 rounded-2xl flex items-center gap-4">
          <div className="w-10 h-10 bg-indigo-50 text-indigo-500 flex items-center justify-center rounded-xl">
             <Camera size={20} />
          </div>
          <div>
            <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Image Uploads</p>
            <p className="text-xl font-bold text-brand-primary">
              {history.filter((it) => it.type === 'Scan').length}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
