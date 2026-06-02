import React from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { 
  Briefcase, 
  CheckSquare, 
  Clock, 
  AlertCircle, 
  TrendingUp,
  Plus,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip,
  Legend 
} from 'recharts';

const Dashboard = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const res = await axios.get('/dashboard/stats');
      return res.data;
    },
    refetchInterval: 10000 // refetch every 10s to keep in sync
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Statistics skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-xl bg-slate-200/50 dark:bg-slate-800/40 animate-pulse border border-slate-200/50 dark:border-slate-850"></div>
          ))}
        </div>

        {/* Content skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 rounded-xl bg-slate-200/50 dark:bg-slate-800/40 animate-pulse"></div>
          <div className="h-96 rounded-xl bg-slate-200/50 dark:bg-slate-800/40 animate-pulse"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center glass-card rounded-xl border border-red-500/20">
        <p className="text-rose-500 font-semibold">Error loading dashboard: {error.message}</p>
        <p className="text-xs text-slate-500 mt-2">Make sure the backend database and server are running.</p>
      </div>
    );
  }

  const { summary, projectProgressList, recentProjects, statusBreakdown, priorityBreakdown } = data;

  const COLORS = ['#38bdf8', '#fbbf24', '#10b981']; // Sky, Amber, Emerald

  const statCards = [
    {
      title: 'Total Projects',
      value: summary.totalProjects,
      desc: 'Active workspaces',
      icon: Briefcase,
      colorClass: 'text-brand-500 bg-brand-500/10 dark:bg-brand-500/20',
    },
    {
      title: 'Total Tasks',
      value: summary.totalTasks,
      desc: 'Across all boards',
      icon: CheckSquare,
      colorClass: 'text-sky-500 bg-sky-500/10 dark:bg-sky-500/20',
    },
    {
      title: 'Completed Tasks',
      value: summary.completedTasks,
      desc: 'Ready and delivered',
      icon: Clock,
      colorClass: 'text-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/20',
    },
    {
      title: 'Pending Tasks',
      value: summary.pendingTasks,
      desc: 'Need attention',
      icon: AlertCircle,
      colorClass: 'text-amber-500 bg-amber-500/10 dark:bg-amber-500/20',
    }
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Workspace Overview</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Welcome! Here is your team's project progression summary.</p>
        </div>
        <Link 
          to="/projects" 
          className="inline-flex items-center space-x-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold rounded-lg transition-colors shadow-lg shadow-brand-500/10 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </Link>
      </div>

      {/* Statistics Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="glass-card glass-card-hover p-5 rounded-xl flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">{card.title}</span>
                <span className="text-2xl font-extrabold text-slate-800 dark:text-white block">{card.value}</span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 block">{card.desc}</span>
              </div>
              <div className={`p-3 rounded-lg ${card.colorClass}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics Charts & Project Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Charts container */}
        <div className="lg:col-span-2 glass-card p-5 rounded-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Task Completion Metrics</h3>
            <span className="text-[10px] bg-slate-100 dark:bg-slate-850 px-2.5 py-1 rounded text-slate-500 font-semibold flex items-center space-x-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Realtime</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {/* Status Pie Chart */}
            <div className="flex flex-col items-center">
              <span className="text-xs font-semibold text-slate-500 mb-2">Tasks by Status</span>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusBreakdown}
                      cx="50%"
                      cy="45%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {statusBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                    <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Priority Bar Chart */}
            <div className="flex flex-col items-center">
              <span className="text-xs font-semibold text-slate-500 mb-2">Tasks by Priority</span>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={priorityBreakdown} margin={{ bottom: 15 }}>
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                    <Bar dataKey="value" fill="#38bdf8" radius={[4, 4, 0, 0]}>
                      {priorityBreakdown.map((entry, index) => {
                        const colors = ['#60a5fa', '#f59e0b', '#f43f5e'];
                        return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Project completion status list */}
        <div className="glass-card p-5 rounded-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Active Projects Progression</h3>
            <Link to="/projects" className="text-[10px] text-brand-500 font-bold hover:underline flex items-center space-x-0.5">
              <span>View all</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-4 pt-1 max-h-72 overflow-y-auto pr-1">
            {projectProgressList.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No projects found. Create one to begin!</p>
            ) : (
              projectProgressList.map((project) => (
                <div key={project.id} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <Link to={`/projects/${project.id}`} className="font-bold text-slate-800 dark:text-slate-200 hover:text-brand-500 truncate max-w-[70%]">
                      {project.title}
                    </Link>
                    <span className="font-semibold text-slate-500 dark:text-slate-400">{project.progress}%</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-brand-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[9px] text-slate-400 dark:text-slate-500">
                    <span>{project.totalTasks} Tasks ({project.completedTasks} completed)</span>
                    <span className={`px-1.5 py-0.5 rounded font-semibold text-[8px] uppercase tracking-wider ${
                      project.priority === 'High' ? 'bg-rose-950/20 text-rose-400' :
                      project.priority === 'Medium' ? 'bg-amber-950/20 text-amber-400' :
                      'bg-blue-950/20 text-blue-400'
                    }`}>
                      {project.priority} Priority
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity / Projects table */}
      <div className="glass-card p-5 rounded-xl space-y-4">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
          Recently Created Projects
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="text-slate-400 dark:text-slate-500 font-semibold border-b border-slate-100 dark:border-slate-800 pb-2">
                <th className="pb-3">Project Title</th>
                <th className="pb-3">Created By</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Priority</th>
                <th className="pb-3">End Date</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
              {recentProjects.map((proj) => (
                <tr key={proj._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                  <td className="py-3 font-bold text-slate-800 dark:text-slate-200">
                    <Link to={`/projects/${proj._id}`} className="hover:underline">
                      {proj.title}
                    </Link>
                  </td>
                  <td className="py-3 text-slate-500 dark:text-slate-400">{proj.createdBy?.name || 'Unknown'}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded-full font-semibold text-[10px] ${
                      proj.status === 'Completed' ? 'status-badge-completed' :
                      proj.status === 'In Progress' ? 'status-badge-in-progress' :
                      'status-badge-not-started'
                    }`}>
                      {proj.status}
                    </span>
                  </td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded-full font-semibold text-[10px] ${
                      proj.priority === 'High' ? 'priority-high' :
                      proj.priority === 'Medium' ? 'priority-medium' :
                      'priority-low'
                    }`}>
                      {proj.priority}
                    </span>
                  </td>
                  <td className="py-3 text-slate-500 dark:text-slate-400">
                    {proj.endDate ? new Date(proj.endDate).toLocaleDateString() : 'No date'}
                  </td>
                  <td className="py-3 text-right">
                    <Link to={`/projects/${proj._id}`} className="text-brand-500 hover:text-brand-600 font-bold">
                      Open Board
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
