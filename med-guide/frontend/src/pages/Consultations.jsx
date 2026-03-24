import React, { useState, useRef, useEffect } from 'react'
import {
  Camera,
  Send,
  Pill,
  Activity,
  Mic,
  StopCircle,
  Loader2,
  AlertTriangle,
  Info,
  ArrowLeftRight,
  ChevronRight,
  Stethoscope,
  ShieldCheck,
  HeartPulse,
  Leaf,
  ClipboardList,
  Search
} from 'lucide-react'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5001'
const CLIENT_ID_KEY = 'medguide_client_id'

const getClientId = () => {
  try {
    let id = localStorage.getItem(CLIENT_ID_KEY)
    if (!id) {
      id = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)
      localStorage.setItem(CLIENT_ID_KEY, id)
    }
    return id
  } catch {
    return 'anonymous'
  }
}

const fileToBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '')
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

// ─── MEDICINE RESULT CARD ────────────────────────────────────────────────────
const MedicineResult = ({ result, onClear }) => {
  const confidence = Math.round((result?.confidence ?? 0) * 100)
  const confColor =
    confidence >= 75 ? 'text-emerald-500' : confidence >= 40 ? 'text-amber-500' : 'text-red-400'

  return (
    <div className="space-y-4 sm:space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 sm:pb-6 border-b border-slate-100">
        <div>
          <h3 className="text-xl sm:text-2xl font-black text-brand-primary">{result.name}</h3>
          <span className="inline-block mt-1 px-2 py-0.5 bg-slate-100 text-slate-500 text-xs font-bold rounded-full">{result.type}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className={`text-2xl font-black ${confColor}`}>{confidence}%</div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">AI Confidence</div>
          </div>
          <button onClick={onClear} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-sm font-bold transition-colors">
            New Search
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InfoBlock icon={Info} label="Used For" text={result.usedFor} />
        <InfoBlock icon={Pill} label="Dosage Guide" text={result.dosage} />
      </div>

      <div className="mt-4">
        <InfoBlock icon={ClipboardList} label="Detailed Summary" text={result.detailedSummary} />
      </div>


      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <ListBlock icon={AlertTriangle} label="Side Effects" items={result.sideEffects} color="text-amber-500" />
        <ListBlock icon={ShieldCheck} label="Precautions" items={result.precautions} color="text-red-400" />
        <ListBlock icon={ArrowLeftRight} label="Alternatives" items={result.alternatives} color="text-brand-accent" />
      </div>

      <p className="text-[11px] text-slate-400 italic border-t border-slate-100 pt-4">
        ⚠ This is general information only. Consult a healthcare professional before taking any medication.
      </p>
    </div>
  )
}

// ─── DISEASE RESULT CARD ─────────────────────────────────────────────────────
const DiseaseResult = ({ result, onClear }) => {
  const [activeIndex, setActiveIndex] = useState(0)
  const resultsList = Array.isArray(result) ? result : [result]
  const currentResult = resultsList[activeIndex] || resultsList[0]

  const confidence = Math.round((currentResult?.confidence ?? 0) * 100)
  const confColor =
    confidence >= 75 ? 'text-emerald-500' : confidence >= 40 ? 'text-amber-500' : 'text-red-400'

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-xl sm:text-2xl font-black text-brand-primary">{currentResult.name}</h3>
          <span className="inline-block mt-1 px-2 py-0.5 bg-brand-accent/10 text-brand-accent text-xs font-bold rounded-full">{currentResult.category}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className={`text-2xl font-black ${confColor}`}>{confidence}%</div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">AI Confidence</div>
          </div>
          <button onClick={onClear} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-sm font-bold transition-colors">
            New Search
          </button>
        </div>
      </div>

      {/* Multiple Results Tabs */}
      {resultsList.length > 1 && (
        <div className="flex flex-wrap gap-2 pt-1 pb-2">
          {resultsList.map((res, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 border ${
                activeIndex === i 
                  ? 'bg-brand-primary text-white border-brand-primary shadow-sm' 
                  : 'bg-white border-slate-200 text-slate-600 hover:border-brand-accent hover:text-brand-accent'
              }`}
            >
              {res.name}
            </button>
          ))}
        </div>
      )}

      {/* Overview */}
      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
        <div className="flex items-center gap-2 mb-2 text-brand-primary font-bold text-sm"><Info size={15} /> Overview</div>
        <p className="text-slate-600 text-sm leading-relaxed">{currentResult.overview}</p>
      </div>

      {/* Recommended Medicines */}
      <div className="p-5 bg-brand-primary rounded-2xl text-white space-y-4">
        <div className="flex items-center gap-2 font-bold text-base">
          <HeartPulse size={18} className="text-brand-accent" /> Recommended Medicines
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(currentResult.recommendedMedicines || []).map((med, i) => (
            <div key={i} className="flex items-start gap-3 bg-white/10 rounded-xl p-3">
              <div className="w-8 h-8 rounded-lg bg-brand-accent/20 flex items-center justify-center text-brand-accent flex-shrink-0">
                <Pill size={16} />
              </div>
              <div>
                <div className="font-bold text-sm">{med.name}</div>
                <div className="text-white/60 text-xs mt-0.5">{med.role}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ListBlock icon={AlertTriangle} label="Common Symptoms" items={currentResult.symptoms} color="text-amber-500" />
        <ListBlock icon={Stethoscope} label="Causes & Risk Factors" items={currentResult.causes} color="text-red-400" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ListBlock icon={Leaf} label="Lifestyle & Self-Care" items={currentResult.lifestyleTips} color="text-emerald-500" />
        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl space-y-2">
          <div className="flex items-center gap-2 text-red-500 font-bold text-sm"><ShieldCheck size={15} /> When To See A Doctor</div>
          <p className="text-red-600 text-sm leading-relaxed">{currentResult.whenToSeeDoctor}</p>
        </div>
      </div>

      <p className="text-[11px] text-slate-400 italic border-t border-slate-100 pt-4">
        ⚠ This is general educational information only. Always consult a licensed physician for diagnosis and treatment.
      </p>
    </div>
  )
}

// ─── SHARED SUB-COMPONENTS ───────────────────────────────────────────────────
const InfoBlock = ({ icon: Icon, label, text }) => (
  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
    <div className="flex items-center gap-2 mb-2 text-brand-primary font-bold text-sm"><Icon size={15} /> {label}</div>
    <p className="text-slate-600 text-sm leading-relaxed">{text}</p>
  </div>
)

const ListBlock = ({ icon: Icon, label, items, color }) => (
  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
    <div className={`flex items-center gap-2 mb-3 font-bold text-sm ${color}`}><Icon size={15} /> {label}</div>
    <ul className="space-y-2">
      {(items || []).map((item, i) => (
        <li key={i} className="flex items-start gap-2 text-slate-600 text-sm">
          <ChevronRight size={14} className={`mt-0.5 flex-shrink-0 ${color}`} />
          {item}
        </li>
      ))}
    </ul>
  </div>
)

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export const Consultations = () => {
  const [tab, setTab] = useState('medicine') // 'medicine' | 'disease'
  const [query, setQuery] = useState('')
  const queryRef = useRef('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const fileInputRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const timerRef = useRef(null)
  const [history, setHistory] = useState([])

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      const resp = await fetch(`${API_BASE_URL}/api/history?clientId=${getClientId()}`)
      const data = await resp.json()
      if (data.items) setHistory(data.items.slice(0, 6))
    } catch (err) {
      console.error('Failed to fetch history:', err)
    }
  }

  const handleTabChange = (newTab) => {
    setTab(newTab)
    setResult(null)
    setError(null)
    setQuery('')
    queryRef.current = ''
  }

  // ── Voice Recording ───────────────────────────────────────────────────────
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const chunks = []
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data) }
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' })
        const file = new File([blob], 'recording.webm', { type: 'audio/webm' })
        const currentQuery = queryRef.current || 'Voice Message'
        triggerMedicineAnalysis({ mode: 'voice', inputText: currentQuery, file })
        stream.getTracks().forEach(track => track.stop())
      }
      mediaRecorder.start()
      setIsRecording(true)
      setRecordingTime(0)
      
      let seconds = 0
      timerRef.current = setInterval(() => {
        seconds++
        setRecordingTime(seconds)
        if (seconds >= 10) stopRecording()
      }, 1000)
    } catch {
      alert('Could not access microphone. Please check permissions.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      clearInterval(timerRef.current)
    }
  }

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (file) triggerMedicineAnalysis({ mode: 'scan', inputText: file.name, file })
  }

  // ── Medicine Analysis ─────────────────────────────────────────────────────
  const triggerMedicineAnalysis = async ({ mode, inputText, file }) => {
    setIsAnalyzing(true)
    setResult(null)
    setError(null)
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 60000)
    try {
      const clientId = getClientId()
      const payload = { clientId, mode, input: inputText || '' }
      if (file) {
        const base64 = await fileToBase64(file)
        const isAudio = file.type.startsWith('audio/') || file.name.endsWith('.webm')
        if (isAudio) {
          payload.audio = { base64, mimeType: file.type || 'audio/webm', fileName: file.name }
        } else {
          payload.image = { base64, mimeType: file.type || 'image/png', fileName: file.name }
        }
        payload.fileName = file.name
      }
      const resp = await fetch(`${API_BASE_URL}/api/consultations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      })
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}))
        throw new Error(err?.details || err?.error || `Request failed: ${resp.status}`)
      }
      const data = await resp.json()
      if (data.result?.name?.toLowerCase() === 'unknown' || data.result?.name?.toLowerCase() === 'error' || data.result?.confidence === 0) {
        throw new Error("We couldn't identify any valid medical information from your input. Please provide a clearer image or a valid medicine name.")
      }
      setResult({ type: 'medicine', data: data.result })
    } catch (err) {
      const msg = String(err?.message || 'Could not analyze. Try again.')
      setError(msg)
    } finally {
      clearTimeout(timeout)
      setIsAnalyzing(false)
      fetchHistory()
    }
  }

  // ── Disease Analysis ──────────────────────────────────────────────────────
  const triggerDiseaseAnalysis = async () => {
    if (!query.trim()) return
    setIsAnalyzing(true)
    setResult(null)
    setError(null)
    try {
      const resp = await fetch(`${API_BASE_URL}/api/disease`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: query.trim() }),
      })
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}))
        throw new Error(err?.details || err?.error || `Request failed: ${resp.status}`)
      }
      const data = await resp.json()
      const resultsArray = Array.isArray(data.result) ? data.result : [data.result]
      
      if (resultsArray.every(r => r.name?.toLowerCase() === 'unknown' || r.name?.toLowerCase() === 'error' || r.confidence === 0)) {
        throw new Error("We couldn't identify any valid disease from your input. Please provide a valid disease name or condition.")
      }
      setResult({ type: 'disease', data: resultsArray })
    } catch (err) {
      setError(String(err?.message || 'Could not analyze. Please try again.'))
    } finally {
      setIsAnalyzing(false)
      fetchHistory()
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (isRecording) {
      stopRecording()
      return
    }
    if (!query.trim()) return
    if (tab === 'medicine') triggerMedicineAnalysis({ mode: 'search', inputText: query.trim() })
    else triggerDiseaseAnalysis()
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto min-h-full flex flex-col gap-6">
      {/* Header + Tab Switcher */}
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-primary">AI Medical Consultant</h2>
          <p className="text-sm text-slate-500 mt-1">Search by medicine name or explore any disease in depth.</p>
        </div>

        <div className="flex items-center bg-slate-100 p-1 rounded-2xl w-full sm:w-auto sm:inline-flex gap-1">
          <TabBtn active={tab === 'medicine'} icon={Pill} label="Medicine Search" onClick={() => handleTabChange('medicine')} />
          <TabBtn active={tab === 'disease'} icon={Stethoscope} label="Disease Search" onClick={() => handleTabChange('disease')} />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1">
        {!result && !isAnalyzing && (
          <div className="space-y-6">
            {tab === 'medicine' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 pt-2">
                {/* Scan Card */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="group p-8 sm:p-10 bg-white border-2 border-dashed border-slate-200 rounded-[1.5rem] hover:border-brand-accent hover:bg-brand-accent/[0.02] transition-all flex flex-col items-center gap-4 text-center"
                >
                  <div className="p-4 bg-brand-accent/10 rounded-full text-brand-accent group-hover:scale-110 transition-transform">
                    <Camera size={28} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-brand-primary">Scan Medicine</h3>
                    <p className="text-sm text-slate-400">Upload a photo of the packaging</p>
                  </div>
                </button>

                {/* Text/Voice Search */}
                <div className="p-8 bg-brand-primary rounded-[1.5rem] text-white flex flex-col justify-center gap-5">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/10 rounded-lg"><Pill size={22} className="text-brand-accent" /></div>
                    <h3 className="font-bold text-lg">Search Medicine</h3>
                  </div>
                  <SearchForm
                    value={query}
                    onChange={(v) => { setQuery(v); queryRef.current = v }}
                    onSubmit={handleSubmit}
                    placeholder="e.g. Paracetamol 500mg, Amoxicillin…"
                    isRecording={isRecording}
                    recordingTime={recordingTime}
                    formatTime={formatTime}
                    onRecordToggle={isRecording ? stopRecording : startRecording}
                    showMic={true}
                  />
                </div>
                <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" />
              </div>
            ) : (
              /* Disease Search - full-width card */
              <div className="p-8 bg-brand-primary rounded-[1.5rem] text-white flex flex-col gap-5 max-w-2xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/10 rounded-lg"><Stethoscope size={22} className="text-brand-accent" /></div>
                  <div>
                    <h3 className="font-bold text-lg">Disease Information</h3>
                    <p className="text-white/50 text-sm">Get in-depth info including causes, symptoms, and treatments.</p>
                  </div>
                </div>
                <SearchForm
                  value={query}
                  onChange={(v) => { setQuery(v); queryRef.current = v }}
                  onSubmit={handleSubmit}
                  placeholder="e.g. Diabetes, Hypertension, Dengue…"
                  isRecording={false}
                  showMic={false}
                />
              </div>
            )}
            
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                <AlertTriangle size={20} className="flex-shrink-0 mt-0.5" />
                <p className="text-sm font-medium leading-relaxed">{error}</p>
              </div>
            )}

            {history.length > 0 && (
              <div className="pt-6 border-t border-slate-100">
                <h3 className="text-lg font-bold text-brand-primary flex items-center gap-2 mb-4">
                  <ClipboardList size={20} className="text-slate-400" /> Recent Searches
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {history.map(item => {
                    const TypeIcon = item.type === 'Scan' ? Camera : item.type === 'Voice' ? Mic : Search;
                    
                    return (
                      <div 
                        key={item.id} 
                        className="group relative p-5 bg-white border border-slate-100 rounded-2xl hover:border-brand-accent hover:shadow-[0_8px_30px_rgb(6,182,212,0.12)] transition-all duration-300 cursor-pointer overflow-hidden"
                        onClick={() => {
                          setQuery(item.input)
                          setTab(item.type === 'Scan' || item.type === 'Voice' ? 'medicine' : 'disease') // Fallback guessing, UI responds nicely anyway
                          if(window.scrollTo) window.scrollTo({top: 0, behavior: 'smooth'})
                        }}
                      >
                        {/* Soft Hover Glow overlay */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-accent/5 rounded-full blur-2xl -mr-10 -mt-10 transition-transform group-hover:scale-110" />
                        
                        <div className="flex items-start gap-3 relative z-10 w-full">
                          <div className="p-2.5 bg-slate-50 text-slate-400 rounded-xl group-hover:bg-brand-accent group-hover:text-white transition-colors duration-300 flex-shrink-0">
                            <TypeIcon size={18} />
                          </div>
                          
                          <div className="flex-1 min-w-0 pt-0.5">
                            <div className="font-bold text-slate-700 truncate group-hover:text-brand-primary transition-colors text-sm">
                              {item.input}
                            </div>
                            <div className="flex items-center gap-2 mt-2 font-medium">
                              <span className="text-[10px] uppercase tracking-wider text-brand-accent bg-brand-accent/10 px-2 py-0.5 rounded-md">
                                {item.type}
                              </span>
                              <span className="text-xs text-slate-400">
                                {item.date} • {item.time}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {isAnalyzing && (
          <div className="py-20 flex flex-col items-center justify-center gap-6 animate-in fade-in duration-500">
            <div className="relative">
              <Loader2 size={56} className="text-brand-accent animate-spin" />
              {tab === 'medicine'
                ? <Pill className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-brand-primary" size={22} />
                : <Stethoscope className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-brand-primary" size={22} />}
            </div>
            <div className="text-center">
              <h3 className="text-lg font-bold text-brand-primary">
                {tab === 'medicine' ? 'Analyzing Medicine…' : 'Researching Disease…'}
              </h3>
              <p className="text-sm text-slate-400 mt-1">AI is gathering information</p>
            </div>
          </div>
        )}

        {result && !isAnalyzing && (
          result.type === 'medicine'
            ? <MedicineResult result={result.data} onClear={() => setResult(null)} />
            : <DiseaseResult result={result.data} onClear={() => setResult(null)} />
        )}
      </div>
    </div>
  )
}

const TabBtn = ({ active, icon: Icon, label, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
      active ? 'bg-white text-brand-primary shadow-sm shadow-slate-200' : 'text-slate-500 hover:text-brand-primary'
    }`}
  >
    <Icon size={16} />
    <span className="hidden sm:inline">{label}</span>
    <span className="sm:hidden">{label.split(' ')[0]}</span>
  </button>
)

const SearchForm = ({ value, onChange, onSubmit, placeholder, isRecording, recordingTime, formatTime, onRecordToggle, showMic }) => (
  <form onSubmit={onSubmit} className="relative">
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={isRecording}
      className="w-full bg-white/10 border border-white/20 rounded-xl py-3 px-12 text-sm placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-brand-accent"
    />
    {showMic && (
      <button
        type="button"
        onClick={onRecordToggle}
        className={`absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-colors ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-white/10 hover:bg-white/20'}`}
      >
        {isRecording ? <StopCircle size={16} /> : <Mic size={16} />}
      </button>
    )}
    <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-brand-accent rounded-lg">
      <Send size={16} />
    </button>
    {isRecording && (
      <div className="absolute -top-8 left-0 text-xs font-bold text-brand-accent flex items-center gap-2">
        <span className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
        Recording: {formatTime(recordingTime)}
      </div>
    )}
  </form>
)
