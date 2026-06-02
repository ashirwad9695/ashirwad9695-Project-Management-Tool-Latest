import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import toast from 'react-hot-toast';
import { 
  DragDropContext, 
  Droppable, 
  Draggable 
} from '@hello-pangea/dnd';
import { 
  Calendar, 
  ChevronLeft, 
  Plus, 
  User, 
  Clock, 
  AlertCircle, 
  Edit2, 
  Trash2, 
  X, 
  Loader2,
  Search,
  Filter
} from 'lucide-react';

const ProjectDetails = () => {
  const { id: projectId } = useParams();
  const queryClient = useQueryClient();

  // Search & Filters state
  const [taskSearch, setTaskSearch] = useState('');
  const [taskPriorityFilter, setTaskPriorityFilter] = useState('');

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Forms
  const { register: taskRegister, handleSubmit: handleTaskSubmit, reset: resetTask, setValue: setTaskValue, formState: { errors: taskErrors } } = useForm();

  // 1. Fetch project details
  const { data: project, isLoading: projectLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: async () => {
      const res = await axios.get(`/projects/${projectId}`);
      return res.data;
    }
  });

  // 2. Fetch tasks for this project
  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: ['tasks', projectId],
    queryFn: async () => {
      const res = await axios.get(`/tasks/project/${projectId}`);
      return res.data;
    }
  });

  // 3. Fetch users for dropdown assignees
  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await axios.get('/users');
      return res.data;
    }
  });

  // Create Task Mutation
  const createTaskMutation = useMutation({
    mutationFn: async (taskData) => {
      const res = await axios.post('/tasks', { ...taskData, projectId });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      toast.success('Task created successfully!');
      setIsTaskModalOpen(false);
      resetTask();
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to create task');
    }
  });

  // Update Task Mutation
  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, taskData }) => {
      const res = await axios.put(`/tasks/${id}`, taskData);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to update task');
    }
  });

  // Delete Task Mutation
  const deleteTaskMutation = useMutation({
    mutationFn: async (id) => {
      const res = await axios.delete(`/tasks/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      toast.success('Task deleted successfully!');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to delete task');
    }
  });

  // Drag and Drop Handler
  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) return;

    const newStatus = destination.droppableId; // 'To Do', 'In Progress', 'Completed'
    
    // Optimistic Update
    const updatedTasks = tasks.map(t => t._id === draggableId ? { ...t, status: newStatus } : t);
    queryClient.setQueryData(['tasks', projectId], updatedTasks);

    // Call API
    updateTaskMutation.mutate({ id: draggableId, taskData: { status: newStatus } });
    toast.success(`Task moved to ${newStatus}`);
  };

  // Submit new/edited task form
  const onSubmitTask = (data) => {
    const formattedData = {
      ...data,
      assignedTo: data.assignedTo || null,
      deadline: data.deadline || null
    };

    if (editingTask) {
      updateTaskMutation.mutate({ id: editingTask._id, taskData: formattedData }, {
        onSuccess: () => {
          toast.success('Task details updated!');
          setEditingTask(null);
          resetTask();
        }
      });
    } else {
      createTaskMutation.mutate(formattedData);
    }
  };

  const openCreateTaskModal = () => {
    setEditingTask(null);
    resetTask({
      title: '',
      description: '',
      status: 'To Do',
      priority: 'Medium',
      assignedTo: '',
      deadline: ''
    });
    setIsTaskModalOpen(true);
  };

  const openEditTaskModal = (task) => {
    setEditingTask(task);
    setTaskValue('title', task.title);
    setTaskValue('description', task.description);
    setTaskValue('status', task.status);
    setTaskValue('priority', task.priority);
    setTaskValue('assignedTo', task.assignedTo?._id || '');
    if (task.deadline) {
      setTaskValue('deadline', new Date(task.deadline).toISOString().split('T')[0]);
    } else {
      setTaskValue('deadline', '');
    }
    setIsTaskModalOpen(true);
  };

  const handleDeleteTask = (id) => {
    if (window.confirm('Delete this task?')) {
      deleteTaskMutation.mutate(id);
    }
  };

  // Filter tasks locally based on search input & priority selector
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(taskSearch.toLowerCase()) ||
      (task.description && task.description.toLowerCase().includes(taskSearch.toLowerCase()));
    const matchesPriority = taskPriorityFilter ? task.priority === taskPriorityFilter : true;
    return matchesSearch && matchesPriority;
  });

  // Calculate project statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Split tasks into columns
  const columns = {
    'To Do': filteredTasks.filter(t => t.status === 'To Do'),
    'In Progress': filteredTasks.filter(t => t.status === 'In Progress'),
    'Completed': filteredTasks.filter(t => t.status === 'Completed')
  };

  if (projectLoading || tasksLoading) {
    return (
      <div className="space-y-6">
        <div className="h-40 rounded-xl bg-slate-200/50 dark:bg-slate-800/40 animate-pulse border border-slate-200/50 dark:border-slate-800/50"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-96 rounded-xl bg-slate-200/50 dark:bg-slate-800/40 animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="p-8 text-center glass-card rounded-xl">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
        <p className="text-slate-800 dark:text-white font-bold">Project Not Found</p>
        <Link to="/projects" className="text-xs text-brand-500 hover:underline mt-2 inline-block">Back to Projects</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="space-y-4">
        <Link to="/projects" className="inline-flex items-center space-x-1.5 text-xs text-slate-500 hover:text-brand-500 transition-colors">
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Projects</span>
        </Link>

        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">{project.title}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">{project.description}</p>
          </div>
          <button
            onClick={openCreateTaskModal}
            className="inline-flex items-center space-x-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold rounded-lg transition-colors shadow-lg shadow-brand-500/10 self-start md:self-auto"
          >
            <Plus className="w-4.5 h-4.5" />
            <span>Create Task</span>
          </button>
        </div>
      </div>

      {/* Progress & Details Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card p-5 rounded-xl lg:col-span-2 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-bold text-slate-700 dark:text-slate-300">
              <span>Project Progression</span>
              <span>{progressPercent}% Complete</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
              <div 
                className="bg-brand-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800/60 mt-4 text-center">
            <div>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 block">Total Tasks</span>
              <span className="text-base font-extrabold text-slate-800 dark:text-white mt-0.5 block">{totalTasks}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 block">Completed</span>
              <span className="text-base font-extrabold text-emerald-500 mt-0.5 block">{completedTasks}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 block">Remaining</span>
              <span className="text-base font-extrabold text-amber-500 mt-0.5 block">{totalTasks - completedTasks}</span>
            </div>
          </div>
        </div>

        <div className="glass-card p-5 rounded-xl space-y-3.5">
          <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Project Timeline</h3>
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Start Date:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {project.startDate ? new Date(project.startDate).toLocaleDateString() : 'Not Set'}
              </span>
            </div>
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>End Date:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {project.endDate ? new Date(project.endDate).toLocaleDateString() : 'Not Set'}
              </span>
            </div>
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Workspace Priority:</span>
              <span className={`px-2 py-0.5 rounded font-bold text-[9px] uppercase ${
                project.priority === 'High' ? 'priority-high' :
                project.priority === 'Medium' ? 'priority-medium' :
                'priority-low'
              }`}>
                {project.priority}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Task Filters */}
      <div className="glass-card p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search tasks by title..."
            value={taskSearch}
            onChange={(e) => setTaskSearch(e.target.value)}
            className="w-full bg-slate-100 dark:bg-slate-800/50 border border-transparent dark:border-slate-800/60 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
          />
        </div>

        <div className="flex items-center space-x-1.5 bg-slate-100 dark:bg-slate-800/50 rounded-xl px-2.5 py-1.5 self-start md:self-auto">
          <Filter className="w-3.5 h-3.5 text-slate-500" />
          <select
            value={taskPriorityFilter}
            onChange={(e) => setTaskPriorityFilter(e.target.value)}
            className="bg-transparent border-0 text-xs text-slate-600 dark:text-slate-400 focus:outline-none focus:ring-0 cursor-pointer"
          >
            <option value="" className="bg-slate-900">All Task Priorities</option>
            <option value="Low" className="bg-slate-900">Low</option>
            <option value="Medium" className="bg-slate-900">Medium</option>
            <option value="High" className="bg-slate-900">High</option>
          </select>
        </div>
      </div>

      {/* Drag & Drop Kanban Board */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.entries(columns).map(([colName, colTasks]) => (
            <Droppable droppableId={colName} key={colName}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`rounded-2xl p-4 flex flex-col space-y-4 border min-h-[450px] transition-colors duration-200 ${
                    snapshot.isDraggingOver
                      ? 'bg-slate-100/50 dark:bg-slate-900/30 border-brand-500/20'
                      : 'bg-slate-100/30 dark:bg-slate-900/10 border-slate-200/50 dark:border-slate-800/40'
                  }`}
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between border-b border-slate-200/30 dark:border-slate-850 pb-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center space-x-2">
                      <span className={`w-2 h-2 rounded-full ${
                        colName === 'To Do' ? 'dot-not-started' :
                        colName === 'In Progress' ? 'dot-in-progress' :
                        'dot-completed'
                      }`} />
                      <span>{colName}</span>
                    </span>
                    <span className="px-2 py-0.5 bg-slate-200 dark:bg-slate-800 rounded-full font-extrabold text-[10px] text-slate-600 dark:text-slate-400">
                      {colTasks.length}
                    </span>
                  </div>

                  {/* Tasks List */}
                  <div className="flex-1 overflow-y-auto space-y-3.5 max-h-[500px] pr-1">
                    {colTasks.map((task, index) => (
                      <Draggable key={task._id} draggableId={task._id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`glass-card p-4 rounded-xl space-y-3 shadow-sm select-none border transition-all duration-150 ${
                              snapshot.isDragging
                                ? 'shadow-2xl rotate-1 border-brand-500 bg-brand-500/5 dark:bg-brand-500/10 scale-[1.01]'
                                : 'border-slate-200/40 dark:border-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow'
                            }`}
                          >
                            {/* Priority tag */}
                            <div className="flex justify-between items-center">
                              <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                                task.priority === 'High' ? 'priority-high' :
                                task.priority === 'Medium' ? 'priority-medium' :
                                'priority-low'
                              }`}>
                                {task.priority} Priority
                              </span>
                              <div className="flex items-center space-x-1.5">
                                <button
                                  onClick={() => openEditTaskModal(task)}
                                  className="p-1 rounded text-slate-400 hover:text-brand-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                  title="Edit Task"
                                >
                                  <Edit2 className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={() => handleDeleteTask(task._id)}
                                  className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
                                  title="Delete Task"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                            {/* Title & Description */}
                            <div className="space-y-1">
                              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block leading-snug">
                                {task.title}
                              </span>
                              {task.description && (
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                                  {task.description}
                                </p>
                              )}
                            </div>

                            {/* Footer attributes */}
                            <div className="border-t border-slate-100 dark:border-slate-850 pt-2 flex items-center justify-between text-[10px]">
                              {/* Assignee */}
                              <div className="flex items-center space-x-1.5 text-slate-500 dark:text-slate-400">
                                <User className="w-3 h-3 text-slate-400" />
                                <span className="font-semibold truncate max-w-[80px]">
                                  {task.assignedTo?.name || 'Unassigned'}
                                </span>
                              </div>
                              {/* Deadline */}
                              {task.deadline && (
                                <div className="flex items-center space-x-1 text-slate-400">
                                  <Clock className="w-3 h-3" />
                                  <span>{new Date(task.deadline).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                    {colTasks.length === 0 && (
                      <p className="text-center text-slate-400 dark:text-slate-600 text-[10px] py-8">Drop tasks here</p>
                    )}
                  </div>
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>

      {/* CREATE & EDIT TASK MODAL */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setIsTaskModalOpen(false)}></div>
          <div className="glass-card w-full max-w-lg rounded-2xl p-6 shadow-2xl relative z-10 border border-slate-200/50 dark:border-slate-800/50">
            <button onClick={() => setIsTaskModalOpen(false)} className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
              <X className="w-4.5 h-4.5" />
            </button>
            <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">
              {editingTask ? 'Edit Task Details' : 'Create Task inside Board'}
            </h3>

            <form onSubmit={handleTaskSubmit(onSubmitTask)} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Task Title</label>
                <input
                  type="text"
                  placeholder="E.g., Implement login form"
                  {...taskRegister('title', { required: 'Task title is required' })}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
                />
                {taskErrors.title && <p className="text-[10px] text-rose-500">{taskErrors.title.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Description</label>
                <textarea
                  rows="3"
                  placeholder="Outline step instructions or constraints..."
                  {...taskRegister('description')}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Status</label>
                  <select
                    {...taskRegister('status')}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                  >
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Priority</label>
                  <select
                    {...taskRegister('priority')}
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
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Assign To</label>
                  <select
                    {...taskRegister('assignedTo')}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none cursor-pointer"
                  >
                    <option value="">Unassigned</option>
                    {users.map((u) => (
                      <option key={u._id} value={u._id}>
                        {u.name} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Deadline</label>
                  <input
                    type="date"
                    {...taskRegister('deadline')}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={createTaskMutation.isPending || updateTaskMutation.isPending}
                className="w-full bg-brand-500 hover:bg-brand-600 disabled:bg-brand-500/50 text-white rounded-xl py-2.5 font-bold text-xs flex items-center justify-center space-x-2 transition-colors mt-2"
              >
                {(createTaskMutation.isPending || updateTaskMutation.isPending) ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <span>{editingTask ? 'Update Task' : 'Add Task'}</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetails;
