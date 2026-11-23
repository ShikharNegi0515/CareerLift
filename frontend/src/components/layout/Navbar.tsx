'use client';

import { useState, useRef, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '@/store/auth';
import { UserRole } from '@/types';
import {
  Briefcase, Menu, X, ChevronDown, User, LogOut,
  LayoutDashboard, Building2, UserPlus, Sparkles, FileText, DollarSign, Bell
} from 'lucide-react';

import NotificationBell from './NotificationBell';


export default function Navbar() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [jobsOpen, setJobsOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close user menu on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    if (userMenuOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [userMenuOpen]);

  const [isHidden, setIsHidden] = useState(false);

  // Hide on scroll down, show on scroll up — always visible at top (hero section)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let lastScrollY = window.scrollY;
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        const heroHeight = window.innerHeight; // hero is ~100vh

        if (currentScrollY <= heroHeight * 0.5) {
          // Always show on hero section (top half of first screen)
          setIsHidden(false);
        } else if (currentScrollY > lastScrollY + 8) {
          // Scrolling DOWN — hide
          setIsHidden(true);
        } else if (currentScrollY < lastScrollY - 4) {
          // Scrolling UP — show
          setIsHidden(false);
        }

        lastScrollY = currentScrollY;
        ticking = false;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const dashboardPath =
    user?.role === UserRole.ADMIN || user?.role === UserRole.SUPER_ADMIN
      ? '/admin'
      : user?.role === UserRole.EMPLOYER
        ? '/employer'
        : '/dashboard';

  // Role credential helper
  const getRoleCredential = (role?: string) => {
    switch (role) {
      case UserRole.SUPER_ADMIN: return { label: 'SA', bg: 'linear-gradient(135deg, #6f42c1 0%, #5a2d9c 100%)', ring: '#6f42c1', name: 'Super Admin' };
      case UserRole.ADMIN: return { label: 'AD', bg: 'linear-gradient(135deg, #dc3545 0%, #b02a37 100%)', ring: '#dc3545', name: 'Admin' };
      case UserRole.EMPLOYER: return { label: 'EM', bg: 'linear-gradient(135deg, #fd7e14 0%, #d9620c 100%)', ring: '#fd7e14', name: 'Employer' };
      default: return { label: 'JS', bg: 'linear-gradient(135deg, #00a7b5 0%, #008b97 100%)', ring: '#00a7b5', name: 'Job Seeker' };
    }
  };
  const cred = getRoleCredential(user?.role);

  return (
    <header
      className={`sticky top-4 z-50 px-3 sm:px-4 w-full transition-all duration-500 ease-in-out ${isHidden
        ? 'opacity-0 -translate-y-24 pointer-events-none'
        : 'opacity-100 translate-y-0'
        }`}
    >
      <div className="navbar-pill pointer-events-auto flex items-center justify-between h-14 sm:h-16 px-4 sm:px-6" style={{ overflow: 'visible' }}>
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group" aria-label="CareerLift Home">
          <div
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center font-black shrink-0 transition-transform group-hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, #00a7b5 0%, #008b97 100%)',
              boxShadow: '0 4px 14px rgba(0,167,181,0.35)',
            }}
          >
            <Briefcase className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-900">
            Career<span className="text-[#00a7b5]">Lift</span>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>

          {/* Jobs dropdown — hover-triggered with invisible bridge to prevent flicker */}
          <div
            className="relative"
            onMouseEnter={() => setJobsOpen(true)}
            onMouseLeave={() => setJobsOpen(false)}
          >
            <button
              className="nav-link flex items-center gap-1 font-semibold"
              aria-haspopup="true"
              aria-expanded={jobsOpen}
            >
              Explore Jobs
              <ChevronDown
                className="w-3.5 h-3.5 text-slate-400 transition-transform duration-200"
                style={{ transform: jobsOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
              />
            </button>

            {/* Invisible bridge */}
            <div className="absolute top-full left-0 w-full h-3" />

            {jobsOpen && (
              <div
                className="absolute left-0 w-64 bg-white border border-slate-200/90 rounded-2xl py-2.5 z-[9999] shadow-2xl shadow-slate-900/10 animate-fadeIn"
                style={{
                  top: 'calc(100% + 8px)',
                }}
              >
                <Link
                  to="/jobs"
                  className="flex items-center justify-between px-4 py-2.5 text-xs font-bold text-slate-900 hover:text-blue-600 hover:bg-blue-50/50 transition-colors rounded-xl mx-1.5"
                  onClick={() => setJobsOpen(false)}
                >
                  <span>Browse All US Roles</span>
                  <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">Live</span>
                </Link>
                <Link
                  to="/jobs?workMode=remote"
                  className="flex items-center justify-between px-4 py-2 text-xs font-medium text-slate-700 hover:text-blue-600 hover:bg-blue-50/50 transition-colors rounded-xl mx-1.5"
                  onClick={() => setJobsOpen(false)}
                >
                  <span>Remote (US Only)</span>
                  <span className="text-[10px] text-slate-400">🇺🇸 Nationwide</span>
                </Link>
                <Link
                  to="/jobs?keyword=H1B"
                  className="flex items-center justify-between px-4 py-2 text-xs font-medium text-slate-700 hover:text-blue-600 hover:bg-blue-50/50 transition-colors rounded-xl mx-1.5"
                  onClick={() => setJobsOpen(false)}
                >
                  <span>Visa Sponsorship (H-1B)</span>
                  <span className="text-[10px] text-purple-600 font-bold">Fast-Track</span>
                </Link>
                <Link
                  to="/jobs?type=full_time"
                  className="block px-4 py-2 text-xs font-medium text-slate-700 hover:text-blue-600 hover:bg-blue-50/50 transition-colors rounded-xl mx-1.5"
                  onClick={() => setJobsOpen(false)}
                >
                  Full-Time Tech Careers
                </Link>
                <Link
                  to="/jobs?type=internship"
                  className="block px-4 py-2 text-xs font-medium text-slate-700 hover:text-blue-600 hover:bg-blue-50/50 transition-colors rounded-xl mx-1.5"
                  onClick={() => setJobsOpen(false)}
                >
                  Summer 2026 Internships
                </Link>
              </div>
            )}
          </div>

          {/* Career Tools Dropdown (Clean & Uncluttered) */}
          <div
            className="relative"
            onMouseEnter={() => setToolsOpen(true)}
            onMouseLeave={() => setToolsOpen(false)}
          >
            <button
              className="nav-link flex items-center gap-1 font-semibold"
              aria-haspopup="true"
              aria-expanded={toolsOpen}
            >
              <span>Career Tools</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <ChevronDown
                className="w-3.5 h-3.5 text-slate-400 transition-transform duration-200"
                style={{ transform: toolsOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
              />
            </button>

            {/* Invisible bridge */}
            <div className="absolute top-full left-0 w-full h-3" />

            {toolsOpen && (
              <div
                className="absolute left-0 w-72 bg-white border border-slate-200/90 rounded-2xl p-2 z-[9999] shadow-2xl shadow-slate-900/10 animate-fadeIn"
                style={{ top: 'calc(100% + 8px)' }}
              >
                <Link
                  to="/resume-analyzer"
                  className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-teal-50/70 transition-colors group"
                  onClick={() => setToolsOpen(false)}
                >
                  <div className="w-9 h-9 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-900 group-hover:text-teal-700">ATS Resume Checker</span>
                      <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded-full bg-teal-100 text-teal-800">Free</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">Instant AI resume score & keyword audit</p>
                  </div>
                </Link>

                <Link
                  to="/salaries"
                  className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-teal-50/70 transition-colors group"
                  onClick={() => setToolsOpen(false)}
                >
                  <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-700">Salary Benchmarks</span>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">SB 1162 pay transparency & market tiers</p>
                  </div>
                </Link>

                <Link
                  to="/job-alerts"
                  className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-orange-50/70 transition-colors group"
                  onClick={() => setToolsOpen(false)}
                >
                  <div className="w-9 h-9 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Bell className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-900 group-hover:text-orange-700">Daily Job Alerts</span>
                      <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-orange-100 text-orange-800">New</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">Personalized matches every 9AM</p>
                  </div>
                </Link>
              </div>
            )}
          </div>

          {(user?.role === UserRole.ADMIN || user?.role === UserRole.SUPER_ADMIN) && (
            <NavLink to="/companies" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Companies
            </NavLink>
          )}
          <NavLink to="/blog" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Insights
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            About
          </NavLink>
          <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Contact
          </NavLink>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-3">
          {!mounted || isLoading ? (
            /* Skeleton while auth resolves — prevents flash of logged-out state */
            <div className="flex items-center gap-2 animate-pulse">
              <div className="w-24 h-8 rounded-xl bg-slate-200" />
              <div className="w-9 h-9 rounded-full bg-slate-200" />
            </div>
          ) : isAuthenticated && user ? (
            <div className="flex items-center gap-3">
              {user.role === UserRole.EMPLOYER ? (
                <Link
                  to="/employer/jobs/new"
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-all flex items-center gap-1.5"
                >
                  <Briefcase size={14} /> Post a Job
                </Link>
              ) : (
                <Link
                  to="/dashboard/applications"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold border border-blue-200 transition-colors"
                >
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                  My Applications
                </Link>
              )}
              <NotificationBell />
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 py-1 px-2 rounded-full border border-slate-200 hover:bg-slate-50 transition-colors"
                  aria-expanded={userMenuOpen}
                  title={cred.name}
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-black tracking-wider shadow-sm overflow-hidden"
                    style={{
                      background: cred.bg,
                      boxShadow: `0 0 0 2px white, 0 0 0 3.5px ${cred.ring}`,
                    }}
                  >
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt="Avatar" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    ) : (
                      <span>{(user.firstName?.[0] || user.email?.[0] || 'U').toUpperCase()}{(user.lastName?.[0] || '').toUpperCase()}</span>
                    )}
                  </div>
                  <div className="flex flex-col items-start">
                    <span className="text-[11px] font-bold text-slate-800 leading-tight truncate max-w-[80px]">
                      {user.firstName || user.email?.split('@')[0] || 'User'}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-widest leading-tight" style={{ color: cred.ring }}>{cred.name}</span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {userMenuOpen && (
                  <div className="absolute top-full right-0 mt-2 w-56 bg-white shadow-xl shadow-slate-900/10 border border-slate-100 rounded-2xl py-2 z-50 animate-fadeIn">
                    <div className="px-4 py-3 border-b border-slate-100 mb-1">
                      <p className="text-xs font-bold text-slate-900">
                        {user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : (user.email?.split('@')[0] || 'User')}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{user.email}</p>
                    </div>
                    <Link
                      to={dashboardPath}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:text-[#00a7b5] hover:bg-slate-50 transition-colors"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <LayoutDashboard className="w-4 h-4 text-slate-400" />
                      Dashboard
                    </Link>
                    {user.role === UserRole.EMPLOYER && (
                      <>
                        <Link
                          to="/employer/jobs/new"
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:text-[#00a7b5] hover:bg-slate-50 transition-colors"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Briefcase className="w-4 h-4 text-slate-400" />
                          Post a Job
                        </Link>
                        <Link
                          to="/employer/company"
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:text-[#00a7b5] hover:bg-slate-50 transition-colors"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Building2 className="w-4 h-4 text-slate-400" />
                          My Company
                        </Link>
                      </>
                    )}
                    {user.role === UserRole.JOB_SEEKER && (
                      <Link
                        to="/dashboard/profile"
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:text-[#00a7b5] hover:bg-slate-50 transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <User className="w-4 h-4 text-slate-400" />
                        My Profile
                      </Link>
                    )}
                    <hr className="my-1.5 border-slate-100" />
                    <button
                      onClick={() => { void logout(); setUserMenuOpen(false); }}
                      className="flex items-center gap-2.5 w-full px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* 1. Sign In (with User Icon, clean text/hover) */}
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-bold text-slate-700 hover:text-[#00a7b5] transition-colors rounded-xl"
              >
                <User size={15} className="text-slate-500" />
                <span>Sign In</span>
              </Link>

              {/* 2. Register (Rounded pill with UserPlus Icon and soft border) */}
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-bold text-slate-800 bg-white hover:bg-slate-50 border border-slate-300 rounded-full shadow-2xs hover:border-[#00a7b5] hover:text-[#00a7b5] transition-all"
              >
                <UserPlus size={15} className="text-[#00a7b5]" />
                <span>Register</span>
              </Link>

              {/* 3. Post Job [FREE badge] (Navy/Dark slate button with glowing neon green FREE badge) */}
              <Link
                to="/post-job"
                className="relative inline-flex items-center gap-1.5 px-4 py-2 sm:px-4.5 sm:py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-black text-xs sm:text-sm transition-all shadow-md shadow-slate-900/15 hover:shadow-lg hover:scale-105 active:scale-95 group"
              >
                {/* Floating 'FREE' pill badge */}
                <span className="absolute -top-2.5 -right-1 bg-emerald-500 text-white font-black text-[9px] px-1.5 py-0.5 rounded-full uppercase tracking-wider shadow-xs border-2 border-white animate-pulse">
                  FREE
                </span>
                <Briefcase size={14} className="text-[#00a7b5] group-hover:scale-110 transition-transform" />
                <span>Post Job</span>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="lg:hidden p-2 text-slate-700 hover:text-[#00a7b5]"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle mobile menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu dropdown */}
      {mobileOpen && (
        <div className="lg:hidden pointer-events-auto max-w-[1200px] mx-auto mt-2 bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-3xl p-5 shadow-2xl animate-fadeIn">
          <nav className="flex flex-col gap-1.5">
            <Link to="/" className="px-4 py-2.5 rounded-xl font-semibold text-sm text-slate-800 hover:bg-slate-50 hover:text-[#00a7b5]" onClick={() => setMobileOpen(false)}>Home</Link>
            <Link to="/jobs" className="px-4 py-2.5 rounded-xl font-semibold text-sm text-slate-800 hover:bg-slate-50 hover:text-[#00a7b5]" onClick={() => setMobileOpen(false)}>Browse Jobs</Link>
            {(user?.role === UserRole.ADMIN || user?.role === UserRole.SUPER_ADMIN) && (
              <Link to="/companies" className="px-4 py-2.5 rounded-xl font-semibold text-sm text-slate-800 hover:bg-slate-50 hover:text-[#00a7b5]" onClick={() => setMobileOpen(false)}>Companies</Link>
            )}
            <Link to="/salaries" className="px-4 py-2.5 rounded-xl font-semibold text-sm text-slate-800 hover:bg-slate-50 hover:text-[#00a7b5]" onClick={() => setMobileOpen(false)}>Salaries</Link>
            <Link to="/resume-analyzer" className="px-4 py-2.5 rounded-xl font-semibold text-sm text-teal-700 bg-teal-50 hover:bg-teal-100 flex items-center justify-between" onClick={() => setMobileOpen(false)}>
              <span>ATS Resume Checker</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-200 text-teal-900">Free</span>
            </Link>
            <Link to="/job-alerts" className="px-4 py-2.5 rounded-xl font-semibold text-sm text-orange-700 bg-orange-50 hover:bg-orange-100 flex items-center justify-between" onClick={() => setMobileOpen(false)}>
              <span>Daily Job Alerts</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-200 text-orange-900">New</span>
            </Link>
            <Link to="/blog" className="px-4 py-2.5 rounded-xl font-semibold text-sm text-slate-800 hover:bg-slate-50 hover:text-[#00a7b5]" onClick={() => setMobileOpen(false)}>Blog & Advice</Link>
            <Link to="/about" className="px-4 py-2.5 rounded-xl font-semibold text-sm text-slate-800 hover:bg-slate-50 hover:text-[#00a7b5]" onClick={() => setMobileOpen(false)}>About Us</Link>
            <Link to="/contact" className="px-4 py-2.5 rounded-xl font-semibold text-sm text-slate-800 hover:bg-slate-50 hover:text-[#00a7b5]" onClick={() => setMobileOpen(false)}>Contact</Link>
            <hr className="my-2 border-slate-100" />
            {!mounted || isLoading ? (
              <div className="flex flex-col gap-2.5 pt-1 animate-pulse">
                <div className="h-10 rounded-xl bg-slate-100" />
                <div className="h-10 rounded-xl bg-slate-100" />
              </div>
            ) : isAuthenticated ? (
              <>
                <Link to={dashboardPath} className="btn btn-primary w-full text-center py-2.5 font-bold" onClick={() => setMobileOpen(false)}>
                  Dashboard
                </Link>
                <button onClick={() => { void logout(); setMobileOpen(false); }} className="btn btn-light w-full mt-2 py-2.5 font-semibold">
                  Logout
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2.5 pt-1">
                {/* 1. Sign In */}
                <Link
                  to="/login"
                  className="flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100"
                  onClick={() => setMobileOpen(false)}
                >
                  <User size={16} className="text-slate-500" />
                  <span>Sign In</span>
                </Link>

                {/* 2. Register */}
                <Link
                  to="/register"
                  className="flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-slate-900 bg-white border border-slate-300 hover:border-[#00a7b5] hover:text-[#00a7b5]"
                  onClick={() => setMobileOpen(false)}
                >
                  <UserPlus size={16} className="text-[#00a7b5]" />
                  <span>Register</span>
                </Link>

                {/* 3. Post Job FREE */}
                <Link
                  to="/post-job"
                  className="relative flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white bg-slate-900 hover:bg-slate-800 shadow-md"
                  onClick={() => setMobileOpen(false)}
                >
                  <Briefcase size={16} className="text-[#00a7b5]" />
                  <span>Post Job</span>
                  <span className="bg-emerald-500 text-white font-black text-[9px] px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                    FREE
                  </span>
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
