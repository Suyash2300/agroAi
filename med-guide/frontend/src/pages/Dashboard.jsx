import React, { useEffect, useState } from 'react'
import {
  Activity,
  Calendar,
  Clock,
  Search,
  Users,
  AlertCircle
} from 'lucide-react'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5001'

export const Dashboard = () => {
  const [data, setData] = useState({
    totalConsultations: 0,
    timeSavedHours: 0,
    mostSearched: [],
    modeCounts: { search: 0, voice: 0, scan: 0 },
    recentActivity: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/admin/analytics`)
      .then(res => res.json())
      .then(d => {
        setData(d)
        setLoading(false)
      })
      .catch(err => {
        console.error('Failed to fetch analytics', err)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 mt-20">
        <Activity className="animate-pulse text-brand-accent/50" size={48} />
      </div>
    )
  }

  return (
    <section className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8">
      {/* Welcome Area */}
      <div className="bg-brand-primary rounded-[2rem] p-6 sm:p-8 text-white relative overflow-hidden flex flex-col justify-center">
        <div className="relative z-10">
          <h2 className="text-2xl sm:text-3xl font-black mb-2 tracking-tight">System Analytics</h2>
          <p className="text-slate-300 max-w-md mb-4 text-sm sm:base">
            MediGuide AI has processed {data.totalConsultations} total consultations, saving an estimated {data.timeSavedHours} hours of clinical triage time.
          </p>
        </div>
        <div className="absolute top-[-50%] right-[-10%] w-64 h-64 sm:w-96 sm:h-96 bg-brand-accent/10 rounded-full blur-[80px] sm:blur-[100px]"></div>
        <Activity className="absolute bottom-[-20%] right-0 text-white/5 opacity-20 sm:opacity-100" size={160} sm:size={240} strokeWidth={1} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Stats */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 flex flex-col shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-lg text-brand-primary">Platform Usage</h3>
            <Users className="text-slate-400" size={18} />
          </div>
          <div className="space-y-4 flex-1">
            <StatRow label="Total Consultations" value={data.totalConsultations} color="text-brand-primary" icon={Search} />
            <StatRow label="Hours Saved" value={`${data.timeSavedHours} hrs`} color="text-brand-accent" icon={Clock} />
            <StatRow label="Text Searches" value={data.modeCounts.search} color="text-slate-500" />
            <StatRow label="Voice Analyzed" value={data.modeCounts.voice} color="text-slate-500" />
            <StatRow label="Images Scanned" value={data.modeCounts.scan} color="text-slate-500" />
          </div>
        </div>

        {/* Most Searched */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-lg text-brand-primary">Most Searched Conditions & Medicines</h3>
            <Activity className="text-slate-400" size={18} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data.mostSearched.length > 0 ? data.mostSearched.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors border border-slate-100/50">
                <span className="font-bold text-slate-700 capitalize text-sm">{item.name}</span>
                <span className="px-2 py-1 bg-white text-xs font-bold text-brand-accent rounded-lg shadow-sm border border-slate-100">
                  {item.count} queries
                </span>
              </div>
            )) : (
              <div className="p-4 text-slate-400 text-sm flex items-center gap-2">
                <AlertCircle size={16} /> No search data available yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
        <h3 className="font-bold text-lg text-brand-primary mb-6">Recent Consultations log</h3>
        <div className="space-y-3">
          {data.recentActivity.length > 0 ? data.recentActivity.map((activity, idx) => (
            <div key={idx} className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-brand-accent/20 transition-all bg-surface-base">
              <div className="w-10 h-10 rounded-xl bg-brand-primary/5 text-brand-primary flex items-center justify-center font-bold text-xs uppercase">
                {activity.mode.substring(0, 3)}
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-sm text-slate-800 capitalize truncate max-w-[200px] sm:max-w-xs">{activity.name || 'Anonymous Search'}</h4>
                <p className="text-xs text-slate-400">{activity.date}</p>
              </div>
              <span className="text-[10px] font-black tracking-widest uppercase px-2 py-1 bg-white border border-slate-200 rounded-md text-brand-accent">
                {activity.mode}
              </span>
            </div>
          )) : (
            <div className="p-4 text-slate-400 text-sm flex items-center gap-2">
              <AlertCircle size={16} /> No recent activity found.
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

const StatRow = ({ label, value, color, icon: Icon }) => (
  <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100/50">
    <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
      {Icon && <Icon size={14} className="opacity-70" />}
      {label}
    </div>
    <span className={`text-sm font-black tracking-tight ${color}`}>{value}</span>
  </div>
)
