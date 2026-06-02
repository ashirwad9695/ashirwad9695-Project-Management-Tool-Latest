import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 space-y-4">
      <div className="p-4 bg-brand-500/10 text-brand-500 rounded-2xl animate-bounce">
        <HelpCircle className="w-12 h-12" />
      </div>
      <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white">Page Not Found</h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">
        The workspace path you are trying to reach doesn't exist or might have been renamed.
      </p>
      <Link
        to="/"
        className="inline-flex items-center space-x-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold rounded-lg transition-colors shadow-lg shadow-brand-500/10"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return Dashboard</span>
      </Link>
    </div>
  );
};

export default NotFound;
