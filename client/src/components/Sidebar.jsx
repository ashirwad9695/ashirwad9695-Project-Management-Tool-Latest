import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Briefcase, 
  Users, 
  BarChart3, 
  LogOut, 
  FolderGit2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Projects', path: '/projects', icon: Briefcase },
    { name: 'Team Members', path: '/team', icon: Users },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 }
  ];

  return (
    <aside className="w-64 fixed inset-y-0 left-0 z-20 flex flex-col justify-between border-r border-slate-200/50 dark:border-slate-800/50 bg-white dark:bg-slate-900 shadow-sm transition-colors duration-200">
      <div className="flex flex-col">
        {/* Brand header */}
        <div className="h-16 flex items-center px-6 border-b border-slate-200/50 dark:border-slate-800/50">
          <NavLink to="/" className="flex items-center space-x-2.5">
            <div className="p-1.5 bg-brand-500 rounded-lg text-white shadow-md shadow-brand-500/20">
              <FolderGit2 className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-brand-500 to-sky-500 bg-clip-text text-transparent">
              ManageUp
            </span>
          </NavLink>
        </div>

        {/* Navigation list */}
        <nav className="p-4 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3.5 py-3 rounded-lg text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'active-nav-item'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                  }`
                }
              >
                <Icon className="w-4.5 h-4.5" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User profile section */}
      <div className="p-4 border-t border-slate-200/50 dark:border-slate-800/50">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-10 h-10 rounded-full bg-brand-500/10 text-brand-600 dark:bg-brand-500/20 dark:text-brand-400 flex items-center justify-center font-bold text-base uppercase shrink-0">
              {user?.name ? user.name.slice(0, 2) : 'U'}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-semibold truncate text-slate-800 dark:text-slate-200">
                {user?.name}
              </span>
              <span className="text-xs truncate text-slate-500 dark:text-slate-400">
                {user?.role}
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center justify-center space-x-2.5 px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 dark:border-rose-950/30 hover:border-rose-200 dark:hover:border-rose-900/50 transition-all duration-150"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
