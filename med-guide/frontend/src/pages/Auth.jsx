import React, { useState } from 'react'
import { 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  Activity, 
  ShieldCheck,
  Eye,
  EyeOff
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5001'
console.log('>>> [FRONTEND] API_BASE_URL:', API_BASE_URL);

export const Auth = () => {
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    console.log('>>> [FRONTEND] Login submitted for URL:', `${API_BASE_URL}/api/login`);
    setIsLoading(true)
    setError('')
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      })
      
      const data = await response.json()
      
      if (data.success) {
        localStorage.setItem('token', data.token)
        navigate('/admin')
      } else {
        setError(data.error || 'Login failed')
      }
    } catch (err) {
      setError('Connection error. Is the server running?')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-surface-base flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-brand-accent/5 rounded-full blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-brand-primary/5 rounded-full blur-[100px]" />

      <div className="max-w-3xl w-full bg-white rounded-[2rem] shadow-2xl shadow-brand-primary/5 overflow-hidden flex flex-col md:flex-row relative z-10 border border-slate-100/50">
        {/* Left Side: Brand */}
        <div className="md:w-[45%] bg-brand-primary p-12 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-16">
              <div className="bg-brand-accent p-2 rounded-xl">
                <Activity size={22} className="text-white" />
              </div>
              <h1 className="text-2xl font-black tracking-tight">MediGuide <span className="text-brand-accent">AI</span></h1>
            </div>

            <div className="space-y-8">
              <div className="space-y-3">
                <h2 className="text-3xl font-extrabold leading-tight">Admin Dashboard Access</h2>
                <p className="text-indigo-100/70 text-sm leading-relaxed">Enter your administrative password to access the medical companion dashboard.</p>
              </div>
              <div className="space-y-5">
                <FeatureItem 
                  icon={ShieldCheck} 
                  title="Secure Access" 
                  desc="Protected by administrative encryption." 
                />
                <FeatureItem 
                  icon={Activity} 
                  title="Full Control" 
                  desc="Manage consultations and health records." 
                />
              </div>
            </div>
          </div>
          
          {/* Decorative circles */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-accent/10 rounded-full -mr-32 -mt-32 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full -ml-24 -mb-24 blur-2xl" />
        </div>

        {/* Right Side: Form */}
        <div className="md:w-[55%] p-10 sm:p-14 flex flex-col justify-center">
          <div className="max-w-sm mx-auto md:mx-0 w-full">
            <div className="mb-10 text-center md:text-left">
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Welcome Back</h3>
              <p className="text-slate-500 text-sm">Please enter your credentials to continue</p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-xs font-semibold rounded-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Admin Password</label>
                </div>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-brand-accent transition-colors duration-200">
                    <Lock size={18} />
                  </div>
                  <input 
                    type={showPassword ? 'text' : 'password'} 
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-4 pl-12 pr-12 text-sm focus:bg-white focus:ring-4 focus:ring-brand-accent/5 focus:border-brand-accent outline-none transition-all duration-200 placeholder:text-slate-300"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-brand-primary text-white font-bold py-4 rounded-2xl hover:bg-brand-secondary transition-all flex items-center justify-center gap-3 group text-sm shadow-xl shadow-brand-primary/20 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Sign In to Dashboard
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-12 text-center pt-8 border-t border-slate-100">
              <p className="text-[11px] text-slate-400 font-medium">
                Protected Session • Authorized Personal Only
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const FeatureItem = ({ icon: Icon, title, desc }) => (
  <div className="flex gap-4">
    <div className="p-2 bg-white/10 rounded-lg text-brand-accent flex-shrink-0">
      <Icon size={18} />
    </div>
    <div className="space-y-0.5">
      <h4 className="font-bold text-sm tracking-tight">{title}</h4>
      <p className="text-[11px] text-slate-400 leading-tight">{desc}</p>
    </div>
  </div>
)
