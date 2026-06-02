import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { User, Mail, Lock, ShieldCheck, Loader2, UserPlus } from 'lucide-react';

const Register = () => {
  const { register: registerAuth } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await registerAuth(data.name, data.email, data.password, data.role);
      toast.success('Successfully registered and logged in!');
      navigate('/');
    } catch (error) {
      console.error('Registration error:', error);
      toast.error(error.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col text-center space-y-1.5">
        <h3 className="text-xl font-bold text-white">Create Account</h3>
        <p className="text-xs text-slate-400">Join ManageUp and start tracking projects</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Full Name</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
              <User className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="John Doe"
              {...register('name', { required: 'Name is required' })}
              className="w-full bg-slate-900/80 border border-slate-800 rounded-xl py-2.5 pl-9 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/50 transition-all duration-150"
            />
          </div>
          {errors.name && (
            <p className="text-[11px] text-rose-400 font-semibold">{errors.name.message}</p>
          )}
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Email Address</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
              <Mail className="w-4 h-4" />
            </span>
            <input
              type="email"
              placeholder="name@example.com"
              {...register('email', { 
                required: 'Email is required',
                pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' }
              })}
              className="w-full bg-slate-900/80 border border-slate-800 rounded-xl py-2.5 pl-9 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/50 transition-all duration-150"
            />
          </div>
          {errors.email && (
            <p className="text-[11px] text-rose-400 font-semibold">{errors.email.message}</p>
          )}
        </div>

        {/* Role Select */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Workplace Role</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 pointer-events-none">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <select
              {...register('role', { required: 'Role is required' })}
              className="w-full bg-slate-900/80 border border-slate-800 rounded-xl py-2.5 pl-9 pr-4 text-sm text-white focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/50 transition-all duration-150 appearance-none cursor-pointer"
            >
              <option value="Member" className="bg-slate-900 text-white">Member (Standard Access)</option>
              <option value="Project Manager" className="bg-slate-900 text-white">Project Manager (Create & Edit Projects)</option>
              <option value="Admin" className="bg-slate-900 text-white">Admin (Full System Privilege)</option>
            </select>
          </div>
          {errors.role && (
            <p className="text-[11px] text-rose-400 font-semibold">{errors.role.message}</p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Password</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
              <Lock className="w-4 h-4" />
            </span>
            <input
              type="password"
              placeholder="••••••••"
              {...register('password', { 
                required: 'Password is required',
                minLength: { value: 6, message: 'Password must be at least 6 characters' }
              })}
              className="w-full bg-slate-900/80 border border-slate-800 rounded-xl py-2.5 pl-9 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/50 transition-all duration-150"
            />
          </div>
          {errors.password && (
            <p className="text-[11px] text-rose-400 font-semibold">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-brand-500 hover:bg-brand-600 disabled:bg-brand-500/60 text-white rounded-xl py-2.5 font-semibold text-sm flex items-center justify-center space-x-2 transition-all duration-200 mt-2 shadow-lg shadow-brand-500/20"
        >
          {submitting ? (
            <Loader2 className="w-4.5 h-4.5 animate-spin" />
          ) : (
            <>
              <UserPlus className="w-4.5 h-4.5" />
              <span>Register</span>
            </>
          )}
        </button>
      </form>

      <div className="text-center">
        <p className="text-xs text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-400 hover:underline font-semibold">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
