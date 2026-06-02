import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Sun, Moon, Bell, Menu, ChevronDown } from 'lucide-react';

const Navbar = ({ toggleMobileSidebar }) => {
  const { darkMode, toggleDarkMode } = useTheme();
  const { user } = useAuth();
  const location = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);

  // Close notifications on outside clicks
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Overview Dashboard';
    if (path.startsWith('/projects/')) return 'Project Details';
    if (path === '/projects') return 'All Projects';
    if (path === '/team') return 'Team Management';
    if (path === '/analytics') return 'Analytics & Reports';
    return 'Task Board';
  };

  // Sample data to simulate notifications
  const notifications = [
    {
      id: 1,
      title: 'Welcome to ManageUp!',
      desc: 'Get started by creating projects or inviting collaborators.',
      type: 'info',
      read: false,
    },
    {
      id: 2,
      title: 'Task Deadline Alert',
      desc: 'Task "Stripe Payments integration" is due in 3 days.',
      type: 'warning',
      read: false,
    },
    {
      id: 3,
      title: 'New Member Promoted',
      desc: 'Your role was validated as ' + (user?.role || 'Member') + '.',
      type: 'success',
      read: true,
    }
  ];

  return (
    <header className="h-16 fixed top-0 right-0 left-0 lg:left-64 z-10 glass-nav flex items-center justify-between px-6 transition-all duration-200">
      <div className="flex items-center space-x-3">
        <button
          onClick={toggleMobileSidebar}
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">
          {getPageTitle()}
        </h2>
      </div>

      <div className="flex items-center space-x-4">
        {/* Theme Toggle */}
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {darkMode ? (
            <Sun className="w-4.5 h-4.5 text-amber-400" />
          ) : (
            <Moon className="w-4.5 h-4.5 text-slate-600" />
          )}
        </button>

        {/* Notifications Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors relative"
          >
            <Bell className="w-4.5 h-4.5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-500 rounded-full animate-ping"></span>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-500 rounded-full"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 glass-card rounded-xl shadow-2xl py-2 z-30 border border-slate-200/50 dark:border-slate-800/50">
              <div className="px-4 py-2 border-b border-slate-200/50 dark:border-slate-800/50 flex justify-between items-center">
                <span className="font-bold text-xs text-slate-700 dark:text-slate-300">System Notifications</span>
                <span className="text-[10px] font-semibold text-brand-600 dark:text-brand-400 cursor-pointer hover:underline">
                  Mark all read
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`px-4 py-3 border-b border-slate-100 dark:border-slate-800/20 hover:bg-slate-50 dark:hover:bg-slate-800/30 cursor-pointer transition-colors ${
                      !notif.read ? 'bg-brand-500/5 dark:bg-brand-500/10' : ''
                    }`}
                  >
                    <div className="flex items-start space-x-2.5">
                      <div className="mt-1">
                        {notif.type === 'warning' ? (
                          <span className="block w-1.5 h-1.5 rounded-full bg-amber-500" />
                        ) : notif.type === 'success' ? (
                          <span className="block w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        ) : (
                          <span className="block w-1.5 h-1.5 rounded-full bg-brand-500" />
                        )}
                      </div>
                      <div className="flex flex-col space-y-0.5">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {notif.title}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                          {notif.desc}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Card */}
        <div className="flex items-center space-x-2 pl-3 border-l border-slate-200/60 dark:border-slate-800/60">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-500 to-sky-500 text-white flex items-center justify-center font-bold text-xs uppercase shadow-md shadow-brand-500/10">
            {user?.name ? user.name[0] : 'U'}
          </div>
          <div className="hidden md:flex flex-col items-start text-left">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-none">
              {user?.name}
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 leading-none">
              {user?.role}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
