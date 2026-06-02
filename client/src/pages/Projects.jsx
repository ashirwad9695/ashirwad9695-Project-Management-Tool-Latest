import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import toast from 'react-hot-toast';
import { 
  Briefcase, 
  Search, 
  Filter, 
  Plus, 
  Calendar, 
  AlertCircle, 
  MoreVertical,
  Edit2,
  Trash2,
  X,
  Loader2,
  FolderGit2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Projects = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  
  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [projectMenuOpen, setProjectMenuOpen] = useState(null);

  // Forms
  const { register: createRegister, handleSubmit: handleCreateSubmit, reset: resetCreate, formState: { errors: createErrors } } = useForm();
  const { register: editRegister, handleSubmit: handleEditSubmit, setValue: setEditValue, formState: { errors: editErrors } } = useForm();

  // Fetch projects
  const { data: projects = [], isLoading, error } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const res = await axios.get('/projects');
      return res.data;
    }
  });

  // Create Project mutation
  const createMutation = useMutation({
    mutationFn: async (projectData) => {
      const res = await axios.post('/projects', projectData);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      toast.success('Project created successfully!');
      setIsCreateModalOpen(false);
      resetCreate();
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to create project');
    }
  });

  // Edit Project mutation
  const editMutation = useMutation({
    mutationFn: async ({ id, projectData }) => {
      const res = await axios.put(`/projects/${id}`, projectData);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      toast.success('Project updated successfully!');
      setEditingProject(null);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to update project');
    }
  });

  // Delete Project mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await axios.delete(`/projects/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      toast.success('Project and associated tasks deleted!');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to delete project');
    }
  });

  // Event handlers
  const onCreateSubmit = (data) => {
    createMutation.mutate(data);
  };

  const onEditSubmit = (data) => {
    editMutation.mutate({ id: editingProject._id, projectData: data });
  };

  const openEditModal = (project) => {
    setEditingProject(project);
    setEditValue('title', project.title);
    setEditValue('description', project.description);
    setEditValue('status', project.status);
    setEditValue('priority', project.priority);
    // Format dates to YYYY-MM-DD
    if (project.startDate) setEditValue('startDate', new Date(project.startDate).toISOString().split('T')[0]);
    if (project.endDate) setEditValue('endDate', new Date(project.endDate).toISOString().split('T')[0]);
    setProjectMenuOpen(null);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this project? This will delete all tasks under this project and cannot be undone.')) {
      deleteMutation.mutate(id);
      setProjectMenuOpen(null);
    }
  };

  // Filter projects
  const filteredProjects = projects.filter((project) => {
    const matchesSearch = project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (project.description && project.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter ? project.status === statusFilter : true;
    const matchesPriority = priorityFilter ? project.priority === priorityFilter : true;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const canModify = user?.role === 'Admin' || user?.role === 'Project Manager';

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-64 rounded-xl bg-slate-200/50 dark:bg-slate-800/40 animate-pulse border border-slate-200/50 dark:border-slate-800/50"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Workspace Projects</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Manage details and track individual timelines of your projects.</p>
        </div>
        {canModify && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center space-x-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold rounded-lg transition-colors shadow-lg shadow-brand-500/10 self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Create Project</span>
          </button>
        )}
      </div>

      {/* Filter panel */}
      <div className="glass-card p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search projects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-100 dark:bg-slate-800/50 border border-transparent dark:border-slate-800/60 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
          />
        </div>

        {/* Filter buttons */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 bg-slate-100 dark:bg-slate-800/50 rounded-xl px-2 py-1">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent border-0 text-xs text-slate-600 dark:text-slate-400 focus:outline-none focus:ring-0 cursor-pointer"
            >
              <option value="" className="bg-slate-900">All Statuses</option>
              <option value="Not Started" className="bg-slate-900">Not Started</option>
              <option value="In Progress" className="bg-slate-900">In Progress</option>
              <option value="Completed" className="bg-slate-900">Completed</option>
            </select>
          </div>

          <div className="flex items-center space-x-1.5 bg-slate-100 dark:bg-slate-800/50 rounded-xl px-2 py-1">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-transparent border-0 text-xs text-slate-600 dark:text-slate-400 focus:outline-none focus:ring-0 cursor-pointer"
            >
              <option value="" className="bg-slate-900">All Priorities</option>
              <option value="Low" className="bg-slate-900">Low</option>
              <option value="Medium" className="bg-slate-900">Medium</option>
              <option value="High" className="bg-slate-900">High</option>
            </select>
          </div>
        </div>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="glass-card p-12 text-center rounded-xl">
          <FolderGit2 className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
          <h3 className="font-bold text-slate-800 dark:text-slate-200">No Projects Found</h3>
          <p className="text-xs text-slate-500 mt-1">Try tweaking your search term or filter parameters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <div key={project._id} className="glass-card glass-card-hover p-6 rounded-xl flex flex-col justify-between relative space-y-4">
              {/* Top Header */}
              <div className="flex items-start justify-between">
                <div className="space-y-1 overflow-hidden pr-4">
                  <span className={`px-2 py-0.5 rounded-full font-semibold text-[9px] ${
                    project.priority === 'High' ? 'priority-high' :
                    project.priority === 'Medium' ? 'priority-medium' :
                    'priority-low'
                  }`}>
                    {project.priority} Priority
                  </span>
                  <Link to={`/projects/${project._id}`} className="block text-base font-bold text-slate-800 dark:text-white hover:text-brand-500 truncate mt-1">
                    {project.title}
                  </Link>
                </div>

                {/* Dropdown Menu (only if admin/manager) */}
                {canModify && (
                  <div className="relative">
                    <button
                      onClick={() => setProjectMenuOpen(projectMenuOpen === project._id ? null : project._id)}
                      className="p-1 rounded text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {projectMenuOpen === project._id && (
                      <div className="absolute right-0 mt-1 w-32 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-xl shadow-xl py-1.5 z-10">
                        <button
                          onClick={() => openEditModal(project)}
                          className="w-full flex items-center space-x-2 px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/30"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Edit Project</span>
                        </button>
                        <button
                          onClick={() => handleDelete(project._id)}
                          className="w-full flex items-center space-x-2 px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Description */}
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
                {project.description || 'No description provided.'}
              </p>

              {/* Footer Dates */}
              <div className="border-t border-slate-100 dark:border-slate-800/60 pt-3.5 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
                <div className="flex items-center space-x-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{project.endDate ? new Date(project.endDate).toLocaleDateString() : 'No Deadline'}</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full font-semibold text-[9px] ${
                  project.status === 'Completed' ? 'status-badge-completed' :
                  project.status === 'In Progress' ? 'status-badge-in-progress' :
                  'status-badge-not-started'
                }`}>
                  {project.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setIsCreateModalOpen(false)}></div>
          <div className="glass-card w-full max-w-lg rounded-2xl p-6 shadow-2xl relative z-10 border border-slate-200/50 dark:border-slate-800/50">
            <button onClick={() => setIsCreateModalOpen(false)} className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
              <X className="w-4.5 h-4.5" />
            </button>
            <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">Create New Project</h3>

            <form onSubmit={handleCreateSubmit(onCreateSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Project Title</label>
                <input
                  type="text"
                  placeholder="E.g., Website Development"
                  {...createRegister('title', { required: 'Project title is required' })}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
                />
                {createErrors.title && <p className="text-[10px] text-rose-500">{createErrors.title.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Description</label>
                <textarea
                  rows="3"
                  placeholder="Outline the goals and scopes of this workspace..."
                  {...createRegister('description')}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Status</label>
                  <select
                    {...createRegister('status')}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Priority</label>
                  <select
                    {...createRegister('priority')}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Start Date</label>
                  <input
                    type="date"
                    {...createRegister('startDate')}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">End Date</label>
                  <input
                    type="date"
                    {...createRegister('endDate')}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={createMutation.isPending}
                className="w-full bg-brand-500 hover:bg-brand-600 disabled:bg-brand-500/50 text-white rounded-xl py-2.5 font-bold text-xs flex items-center justify-center space-x-2 transition-colors mt-2"
              >
                {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Create Project</span>}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setEditingProject(null)}></div>
          <div className="glass-card w-full max-w-lg rounded-2xl p-6 shadow-2xl relative z-10 border border-slate-200/50 dark:border-slate-800/50">
            <button onClick={() => setEditingProject(null)} className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
              <X className="w-4.5 h-4.5" />
            </button>
            <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">Edit Project</h3>

            <form onSubmit={handleEditSubmit(onEditSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Project Title</label>
                <input
                  type="text"
                  {...editRegister('title', { required: 'Project title is required' })}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                />
                {editErrors.title && <p className="text-[10px] text-rose-500">{editErrors.title.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Description</label>
                <textarea
                  rows="3"
                  {...editRegister('description')}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Status</label>
                  <select
                    {...editRegister('status')}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Priority</label>
                  <select
                    {...editRegister('priority')}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Start Date</label>
                  <input
                    type="date"
                    {...editRegister('startDate')}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">End Date</label>
                  <input
                    type="date"
                    {...editRegister('endDate')}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={editMutation.isPending}
                className="w-full bg-brand-500 hover:bg-brand-600 disabled:bg-brand-500/50 text-white rounded-xl py-2.5 font-bold text-xs flex items-center justify-center space-x-2 transition-colors mt-2"
              >
                {editMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Update Project</span>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;
