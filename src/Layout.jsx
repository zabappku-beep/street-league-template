import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from './utils';
import { base44 } from '@/api/base44Client';
import { 
  LayoutDashboard, 
  BookOpen, 
  Calendar, 
  Users, 
  ClipboardCheck, 
  BarChart3,
  Menu,
  X,
  LogOut,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

const navItems = [
  { name: 'Dashboard', page: 'Dashboard', icon: LayoutDashboard },
  { name: 'Curriculum', page: 'Curriculum', icon: BookOpen },
  { name: 'Schedule', page: 'Schedule', icon: Calendar },
  { name: 'Participants', page: 'Participants', icon: Users },
  { name: 'Attendance', page: 'Attendance', icon: ClipboardCheck },
  { name: 'Reports', page: 'Reports', icon: BarChart3 },
];

export default function Layout({ children, currentPageName }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const handleLogout = () => {
    base44.auth.logout();
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <style>{`
        :root {
          --sl-gold: #C9A227;
          --sl-gold-light: #E5C65C;
          --sl-gold-dark: #9A7B1A;
          --sl-charcoal: #1A1A1A;
          --sl-charcoal-light: #2D2D2D;
        }
      `}</style>

      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[#1A1A1A] z-50 flex items-center justify-between px-4">
        <button onClick={() => setSidebarOpen(true)} className="text-white p-2">
          <Menu className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#C9A227] rounded flex items-center justify-center">
            <span className="text-[#1A1A1A] font-bold text-sm">SL</span>
          </div>
          <span className="text-white font-semibold tracking-wide">STREET LEAGUE</span>
        </div>
        <div className="w-10" />
      </header>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/60 z-50"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-72 bg-[#1A1A1A] z-50 transform transition-transform duration-300 ease-out
        lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="h-20 flex items-center px-6 border-b border-white/10">
            <button 
              onClick={() => setSidebarOpen(false)} 
              className="lg:hidden absolute right-4 top-6 text-white/60 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#C9A227] rounded-lg flex items-center justify-center relative">
                <div className="absolute -top-1 -left-1 w-3 h-3 border-l-2 border-t-2 border-[#C9A227]" />
                <span className="text-[#1A1A1A] font-bold">SL</span>
              </div>
              <div>
                <span className="text-white font-bold tracking-wider text-lg">STREET</span>
                <span className="text-[#C9A227] font-bold tracking-wider text-lg ml-1">LEAGUE</span>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 py-6 px-3 overflow-y-auto">
            <div className="space-y-1">
              {navItems.map((item) => {
                const isActive = currentPageName === item.page;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.page}
                    to={createPageUrl(item.page)}
                    onClick={() => setSidebarOpen(false)}
                    className={`
                      flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
                      ${isActive 
                        ? 'bg-[#C9A227] text-[#1A1A1A]' 
                        : 'text-white/70 hover:bg-white/5 hover:text-white'
                      }
                    `}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'text-[#1A1A1A]' : ''}`} />
                    <span className="font-medium">{item.name}</span>
                    {isActive && <ChevronRight className="w-4 h-4 ml-auto" />}
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* User Section */}
          {user && (
            <div className="p-4 border-t border-white/10">
              <div className="flex items-center gap-3 px-2 py-2">
                <Avatar className="w-10 h-10 bg-[#C9A227]/20 border border-[#C9A227]/30">
                  <AvatarFallback className="bg-transparent text-[#C9A227] font-semibold">
                    {user.full_name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm truncate">{user.full_name}</p>
                  <p className="text-white/50 text-xs truncate">{user.email}</p>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={handleLogout}
                  className="text-white/50 hover:text-white hover:bg-white/10"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-72 pt-16 lg:pt-0 min-h-screen">
        {children}
      </main>
    </div>
  );
}