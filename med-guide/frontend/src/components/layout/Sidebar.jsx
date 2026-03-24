import React from 'react'
import {
  LayoutDashboard,
  MessageSquareHeart,
  Clock,
  ShieldCheck,
  Settings,
  User,
  X,
  LogOut
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'

const SidebarItem = ({ to, icon: Icon, label, isCollapsed, onClick }) => (
  <NavLink
    to={to}
    onClick={onClick}
    className={({ isActive }) => `
      w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 relative group
      ${isActive
        ? 'bg-brand-accent text-white shadow-lg shadow-brand-accent/30'
        : 'text-brand-secondary hover:bg-surface-soft'}
    `}
  >
    <div className={`flex items-center justify-center ${isCollapsed ? 'w-full' : ''}`}>
      <Icon size={20} />
    </div>

    {!isCollapsed && (
      <span className="font-semibold text-sm whitespace-nowrap overflow-hidden transition-all duration-300">
        {label}
      </span>
    )}

    {/* Tooltip for collapsed mode */}
    {isCollapsed && (
      <div className="absolute left-full ml-4 px-3 py-1.5 bg-brand-primary text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 z-[100] whitespace-nowrap shadow-xl">
        {label}
      </div>
    )}
  </NavLink>
)

export const Sidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const closeOnMobile = () => {
    if (window.innerWidth < 1024) onClose();
  }

  const handleSignOut = (e) => {
    e.preventDefault();
    localStorage.removeItem('token');
    navigate('/login');
    closeOnMobile();
  }

  return (
    <aside className={`
      fixed top-[65px] bottom-0 left-0 z-[45] bg-white border-r border-slate-200 p-3 flex flex-col transform transition-all duration-300 ease-in-out lg:translate-x-0
      ${isOpen ? 'w-64 translate-x-0' : 'w-20 -translate-x-full lg:translate-x-0'}
    `}>
      <div className="flex items-center justify-end mb-4 lg:hidden">
        <button
          onClick={onClose}
          className="p-2 text-slate-400 hover:bg-surface-soft rounded-lg"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 space-y-1.5 pt-4">
        <SidebarItem
          to="/admin"
          icon={LayoutDashboard}
          label="Dashboard"
          onClick={closeOnMobile}
          isCollapsed={!isOpen}
        />
      </nav>

      <div className="mt-auto pt-6 border-t border-slate-100 flex flex-col gap-1.5">
        <SidebarItem
          to="/dashboard/settings"
          icon={Settings}
          label="Settings"
          onClick={closeOnMobile}
          isCollapsed={!isOpen}
        />
        <SidebarItem
          to="/dashboard/profile"
          icon={User}
          label="My Profile"
          onClick={closeOnMobile}
          isCollapsed={!isOpen}
        />
        <SidebarItem
          to="/login"
          icon={LogOut}
          label="Sign Out"
          onClick={handleSignOut}
          isCollapsed={!isOpen}
        />
      </div>
    </aside>
  )
}
