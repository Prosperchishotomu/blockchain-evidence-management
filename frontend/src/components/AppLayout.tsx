import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Briefcase, 
  FileUp, 
  ShieldCheck, 
  History, 
  UserSquare2, 
  LogOut,
  FileBox,
  FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  
  const navItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/' },
    { name: 'Cases', icon: <Briefcase size={20} />, path: '/cases' },
    { name: 'Evidence Vault', icon: <FileBox size={20} />, path: '/evidence' },
    { name: 'Forensic Reports', icon: <FileText size={20} />, path: '/reports' },
    { name: 'Upload Evidence', icon: <FileUp size={20} />, path: '/upload' },
    { name: 'Audit Logs', icon: <History size={20} />, path: '/audit' },
    { name: 'Management', icon: <UserSquare2 size={20} />, path: '/admin', roles: ['ADMIN'] },
  ];

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800 bg-slate-900/50 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center shadow-lg shadow-primary-500/20">
              <ShieldCheck className="text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">V-CHAIN</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            (!item.roles || item.roles.includes(user?.role || '')) && (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => 
                  `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    isActive 
                      ? 'bg-primary-600/10 text-primary-400 border border-primary-500/20' 
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                  }`
                }
              >
                {item.icon}
                <span className="font-medium">{item.name}</span>
              </NavLink>
            )
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-800/50 p-4 rounded-xl mb-4">
            <div className="text-xs text-slate-500 uppercase font-semibold mb-1">Signed in as</div>
            <div className="font-medium truncate">{user?.full_name}</div>
            <div className="text-xs text-primary-500 font-medium">{user?.role}</div>
          </div>
          <button 
            onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-3 text-red-400 hover:bg-red-400/10 rounded-xl transition-colors"
          >
            <LogOut size={20} />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative flex flex-col">
        <header className="sticky top-0 z-10 h-16 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800 px-8 flex items-center justify-between flex-shrink-0">
          <h1 className="text-lg font-semibold text-slate-100">Evidence Protection System</h1>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              Blockchain Node Live
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          <div className="mx-auto max-w-7xl min-h-full">{children}</div>
        </div>
      </main>
    </div>
  );
};

export default AppLayout;
