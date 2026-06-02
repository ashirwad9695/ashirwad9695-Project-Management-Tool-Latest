import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';
import { 
  Users, 
  Search, 
  ShieldCheck, 
  Mail, 
  Calendar,
  Loader2,
  Lock,
  UserCog
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Team = () => {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  
  // Fetch team members
  const { data: members = [], isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await axios.get('/users');
      return res.data;
    }
  });

  // Role Update Mutation
  const updateRoleMutation = useMutation({
    mutationFn: async ({ id, role }) => {
      const res = await axios.put(`/users/${id}/role`, { role });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      toast.success('User role updated successfully!');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to update user role');
    }
  });

  const handleRoleChange = (memberId, newRole) => {
    updateRoleMutation.mutate({ id: memberId, role: newRole });
  };

  const filteredMembers = members.filter((member) => {
    return member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const canModify = currentUser?.role === 'Admin' || currentUser?.role === 'Project Manager';

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-44 rounded-xl bg-slate-200/50 dark:bg-slate-800/40 animate-pulse border border-slate-200/50 dark:border-slate-800/50"></div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center glass-card rounded-xl">
        <p className="text-rose-500 font-semibold">Error loading team roster: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Team Management</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">View member profiles, verify authorizations, and assign workplace access levels.</p>
        </div>
      </div>

      {/* Searching panel */}
      <div className="glass-card p-4 rounded-xl flex items-center">
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search team members by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-100 dark:bg-slate-800/50 border border-transparent dark:border-slate-800/60 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
          />
        </div>
      </div>

      {/* Members Cards Grid */}
      {filteredMembers.length === 0 ? (
        <div className="glass-card p-12 text-center rounded-xl">
          <Users className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
          <h3 className="font-bold text-slate-800 dark:text-slate-200">No Members Found</h3>
          <p className="text-xs text-slate-500 mt-1">Try refining your search keyword.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMembers.map((member) => (
            <div key={member._id} className="glass-card p-5 rounded-xl space-y-4 flex flex-col justify-between">
              {/* Profile Card Header */}
              <div className="flex items-center space-x-3.5">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-brand-500 to-sky-500 text-white flex items-center justify-center font-bold text-base uppercase shrink-0 shadow-md shadow-brand-500/10">
                  {member.name.slice(0, 2)}
                </div>
                <div className="overflow-hidden">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white truncate">{member.name}</h3>
                  <div className="flex items-center space-x-1.5 text-slate-400 text-[10.5px] mt-0.5">
                    <Mail className="w-3.5 h-3.5" />
                    <span className="truncate">{member.email}</span>
                  </div>
                </div>
              </div>

              {/* Roster detail */}
              <div className="border-t border-b border-slate-100 dark:border-slate-800/60 py-3.5 space-y-2.5 text-xs">
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Joined On:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {new Date(member.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                  <span>Access Level:</span>
                  <span className={`px-2 py-0.5 rounded font-bold text-[9px] uppercase ${
                    member.role === 'Admin' ? 'bg-rose-950/20 text-rose-400' :
                    member.role === 'Project Manager' ? 'bg-amber-950/20 text-amber-400' :
                    'bg-blue-950/20 text-blue-400'
                  }`}>
                    {member.role}
                  </span>
                </div>
              </div>

              {/* Role Action selector */}
              <div className="pt-1 flex items-center justify-between">
                <div className="flex items-center space-x-1.5 text-slate-500">
                  <UserCog className="w-4 h-4 text-slate-400" />
                  <span className="text-[10px] font-semibold text-slate-400">Change Role</span>
                </div>

                {canModify && member._id !== currentUser?._id ? (
                  <select
                    value={member.role}
                    onChange={(e) => handleRoleChange(member._id, e.target.value)}
                    disabled={updateRoleMutation.isPending}
                    className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg py-1 px-2 text-[10px] text-slate-700 dark:text-slate-300 focus:outline-none focus:border-brand-500 cursor-pointer"
                  >
                    <option value="Member">Member</option>
                    <option value="Project Manager">Project Manager</option>
                    <option value="Admin">Admin</option>
                  </select>
                ) : (
                  <div className="flex items-center space-x-1 text-slate-400 text-[10px]">
                    <Lock className="w-3.5 h-3.5 text-slate-500" />
                    <span>Locked</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Team;
