import React from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { 
  TrendingUp, 
  CheckCircle, 
  AlertCircle, 
  Activity,
  Award,
  Layers
} from 'lucide-react';

const Analytics = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const res = await axios.get('/dashboard/stats');
      return res.data;
    }
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 rounded-xl bg-slate-200/50 dark:bg-slate-800/40"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 rounded-xl bg-slate-200/50 dark:bg-slate-800/40"></div>
          <div className="h-80 rounded-xl bg-slate-200/50 dark:bg-slate-800/40"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center glass-card rounded-xl">
        <p className="text-rose-500 font-semibold">Error loading analytics data: {error.message}</p>
      </div>
    );
  }

  const { summary, projectProgressList, statusBreakdown, priorityBreakdown } = data;

  // Additional computed stats
  const taskCompletionRatio = summary.totalTasks > 0 
    ? Math.round((summary.completedTasks / summary.totalTasks) * 100)
    : 0;

  const averageTasksPerProject = summary.totalProjects > 0
    ? (summary.totalTasks / summary.totalProjects).toFixed(1)
    : 0;

  const projectStatusList = projectProgressList.map(p => ({
    name: p.title.slice(0, 15) + (p.title.length > 15 ? '...' : ''),
    progress: p.progress,
    tasks: p.totalTasks
  }));

  const COLORS = ['#60a5fa', '#f59e0b', '#10b981']; // status colors: To Do, In Progress, Completed

  return (
    <div className="space-y-6">
      {/* Title section */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Workspace Analytics</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Observe aggregate completion dynamics and productivity metrics.</p>
      </div>

      {/* Analytics highlights grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-5 rounded-xl flex items-center space-x-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-lg">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-semibold block uppercase">Task Completion Rate</span>
            <span className="text-xl font-bold text-slate-800 dark:text-white block mt-0.5">{taskCompletionRatio}%</span>
            <span className="text-[10px] text-slate-500">Tasks resolved successfully</span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-xl flex items-center space-x-4">
          <div className="p-3 bg-brand-500/10 text-brand-500 rounded-lg">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-semibold block uppercase">Project Velocity</span>
            <span className="text-xl font-bold text-slate-800 dark:text-white block mt-0.5">{averageTasksPerProject}</span>
            <span className="text-[10px] text-slate-500">Average tasks per project</span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-xl flex items-center space-x-4">
          <div className="p-3 bg-amber-500/10 text-amber-500 rounded-lg">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-semibold block uppercase">Open Tasks</span>
            <span className="text-xl font-bold text-slate-800 dark:text-white block mt-0.5">{summary.pendingTasks}</span>
            <span className="text-[10px] text-slate-500">Active tasks requiring action</span>
          </div>
        </div>
      </div>

      {/* Graphs section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Project progress distribution */}
        <div className="glass-card p-5 rounded-xl space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Award className="w-4 h-4 text-brand-500" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Project Workload & Progress</h3>
          </div>
          <div className="h-72 pt-2">
            {projectStatusList.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-20">Create projects to view progress charts.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={projectStatusList}>
                  <defs>
                    <linearGradient id="colorProgress" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                  <Area type="monotone" dataKey="progress" stroke="#0ea5e9" fillOpacity={1} fill="url(#colorProgress)" name="Completion %" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Task Priorities distribution */}
        <div className="glass-card p-5 rounded-xl space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <TrendingUp className="w-4 h-4 text-brand-500" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Task Priority Breakdown</h3>
          </div>
          <div className="h-72 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityBreakdown} margin={{ bottom: 10 }}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]}>
                  {priorityBreakdown.map((entry, index) => {
                    const colors = ['#3b82f6', '#f59e0b', '#ef4444'];
                    return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Task Status Share */}
        <div className="glass-card p-5 rounded-xl space-y-4 lg:col-span-2">
          <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <AlertCircle className="w-4 h-4 text-brand-500" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Task Status Breakdown</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* Pie Chart */}
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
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
            {/* Breakdown progress bars */}
            <div className="space-y-4">
              {statusBreakdown.map((entry, idx) => {
                const total = summary.totalTasks;
                const percent = total > 0 ? Math.round((entry.value / total) * 100) : 0;
                return (
                  <div key={entry.name} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-350">
                      <span>{entry.name}</span>
                      <span>{entry.value} tasks ({percent}%)</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-300"
                        style={{ 
                          width: `${percent}%`,
                          backgroundColor: COLORS[idx % COLORS.length]
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
