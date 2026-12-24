'use client';

import { useState, useEffect } from 'react';
import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/store/auth';
import api from '@/api/client';
import {
  LayoutDashboard, User, FileText, Bookmark, Star, Settings, LogOut,
  Briefcase, Users, Building2, Tag, BookOpen, LifeBuoy, PlusCircle,
  Menu, MessageSquare, Mail, Send,
} from 'lucide-react';
import NotificationBell from './NotificationBell';

const seekerNav = [
  { to: '/dashboard',                 label: 'Overview',              icon: LayoutDashboard, end: true },
  { to: '/dashboard/profile',         label: 'My Profile',            icon: User },
  { to: '/dashboard/applications',    label: 'Applications',          icon: FileText },
  { to: '/dashboard/messages',        label: 'Messages & Interviews', icon: MessageSquare },
  { to: '/dashboard/saved-jobs',      label: 'Saved Jobs',            icon: Bookmark },
  { to: '/dashboard/resumes',         label: 'Resumes',               icon: Star },
  { to: '/dashboard/recommendations', label: 'Recommendations',       icon: Star },
  { to: '/dashboard/settings',        label: 'Settings',              icon: Settings },
];
const employerNav = [
  { to: '/employer/dashboard',    label: 'Overview',              icon: LayoutDashboard, end: true },
  { to: '/employer/jobs',         label: 'My Jobs',               icon: Briefcase },
  { to: '/employer/applicants',   label: 'Applicants',            icon: Users },
  { to: '/employer/messages',     label: 'Messages & Interviews', icon: MessageSquare },
  { to: '/employer/jobs/new',     label: 'Post a Job',            icon: PlusCircle },
  { to: '/employer/company',      label: 'Company Profile',       icon: Building2 },
  { to: '/employer/settings',     label: 'Settings',              icon: Settings },
];
const adminNav = [
  { to: '/admin',                   label: 'Overview',          icon: LayoutDashboard, end: true },
  { to: '/admin/users',             label: 'Users',             icon: Users },
  { to: '/admin/jobs',              label: 'Jobs',              icon: Briefcase },
  { to: '/admin/companies',         label: 'Companies',         icon: Building2 },
  { to: '/admin/categories',        label: 'Categories',        icon: Tag },
  { to: '/admin/blog',              label: 'Blog',              icon: BookOpen },
  { to: '/admin/support',           label: 'Support',           icon: LifeBuoy },
  { to: '/admin/recruiter-invites', label: 'Recruiter Invites', icon: Mail },
  { to: '/admin/newsletter',        label: 'Newsletter',        icon: Send },
];

interface Props { role: 'seeker' | 'employer' | 'admin'; children?: React.ReactNode; }

function SidebarContent({
  navItems, user, roleLabel, roleColor, handleLogout, onNavigate,
}: {
  navItems: typeof seekerNav;
  user: any; roleLabel: string; roleColor: string;
  handleLogout: () => void; onNavigate?: () => void;
}) {
  return (
    <div className="flex flex-col h-full bg-white select-none">
      {/* ── Brand Logo Header ── */}
      <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-100 flex-shrink-0">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#00a7b5] to-[#008b97] flex items-center justify-center text-white shadow-sm shadow-teal-500/20 ring-4 ring-teal-50 shrink-0">
          <Briefcase size={17} strokeWidth={2.4} />
        </div>
        <Link to="/" onClick={onNavigate} className="flex flex-col no-underline">
          <span className="font-extrabold text-[1.125rem] text-slate-900 tracking-tight leading-tight">
            Pagaar<span className="text-[#00a7b5]">USA</span>
          </span>
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider font-mono">
            Talent Cloud
          </span>
        </Link>
      </div>

      {/* ── User Profile Badge Card ── */}
      {user && (
        <div className="p-3 mx-3 mt-3.5 mb-1 rounded-2xl bg-gradient-to-b from-slate-50/90 to-slate-100/50 border border-slate-200/70 shadow-2xs flex items-center gap-3 flex-shrink-0">
          <div className="relative shrink-0">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.firstName || 'User'}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-xl object-cover shadow-xs border border-slate-200"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00a7b5] via-teal-600 to-[#008b97] text-white font-bold text-xs flex items-center justify-center shadow-xs uppercase">
                {(user.firstName?.[0] || user.email?.[0] || 'U')}
              </div>
            )}
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="m-0 font-bold text-xs text-slate-900 truncate tracking-tight">
              {user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : (user.email ? user.email.split('@')[0] : 'User')}
            </p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className="inline-block text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded-md border tracking-wider"
                style={{
                  color: roleColor,
                  backgroundColor: `${roleColor}14`,
                  borderColor: `${roleColor}25`,
                }}
              >
                {roleLabel}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ── Navigation Links ── */}
      <nav className="flex-1 px-3 py-3 overflow-y-auto space-y-1">
        <div className="px-3 pb-2 text-[10px] font-extrabold uppercase text-slate-400 tracking-wider font-mono">
          Menu
        </div>
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className="block no-underline"
          >
            {({ isActive }) => (
              <div
                className={`group flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-teal-500 to-[#00a7b5] text-white font-bold shadow-sm shadow-teal-500/25 ring-1 ring-teal-400/30'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    size={17}
                    strokeWidth={isActive ? 2.4 : 1.8}
                    className={`shrink-0 transition-colors ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-teal-600'
                    }`}
                  />
                  <span className="truncate tracking-tight">{label}</span>
                </div>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-white/90 shadow-xs shrink-0"></span>
                )}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* ── Logout & Footer ── */}
      <div className="p-3 border-t border-slate-100 flex-shrink-0">
        <button
          onClick={handleLogout}
          className="group flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50/80 border border-transparent hover:border-rose-200/50 transition-all duration-150 cursor-pointer"
        >
          <LogOut
            size={16}
            strokeWidth={1.8}
            className="shrink-0 text-rose-500 group-hover:translate-x-0.5 transition-transform"
          />
          <span className="tracking-tight">Sign Out</span>
        </button>
      </div>
    </div>
  );
}

export default function DashboardLayout({ role, children }: Props) {
  const { user, logout }   = useAuth();
  const navigate            = useNavigate();
  const location            = useLocation();
  const [mobileOpen, setMo] = useState(false);
  const [checkingProfile, setCheckingProfile] = useState(role === 'seeker');

  useEffect(() => {
    if (role !== 'seeker') {
      setCheckingProfile(false);
      return;
    }

    let cancelled = false;
    setCheckingProfile(true);

    api
      .get('/users/profile')
      .then((res) => {
        if (cancelled) return;
        const fetchedRole = res.data?.user?.role || user?.role;
        if (fetchedRole && fetchedRole !== 'job_seeker') {
          setCheckingProfile(false);
          return;
        }
        const profile = res.data?.profile;
        const isIncomplete = !profile?.phone || !profile?.headline || !profile?.location;
        if (isIncomplete) {
          if (typeof window !== 'undefined' && location.pathname.startsWith('/dashboard')) {
            localStorage.setItem('post_onboarding_redirect', location.pathname + location.search);
          }
          navigate('/onboarding/profile', { replace: true });
          return;
        }
        setCheckingProfile(false);
      })
      .catch(() => {
        if (!cancelled) {
          setCheckingProfile(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [role, user?.id]);

  if (role === 'seeker' && checkingProfile) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', background: '#f4f6f9', fontFamily: "'Inter',system-ui,sans-serif" }}>
        <div style={{ textAlign: 'center', color: '#64748b', fontSize: '0.875rem', fontWeight: 500 }}>
          <div style={{ width: 32, height: 32, border: '3px solid #e2e8f0', borderTopColor: '#00a7b5', borderRadius: '50%', margin: '0 auto 12px', animation: 'cl-spin 0.8s linear infinite' }} />
          Checking your profile...
          <style>{`@keyframes cl-spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  const navItems  = role === 'seeker' ? seekerNav : role === 'employer' ? employerNav : adminNav;
  const isSuperAdmin = user?.role === 'super_admin';
  const roleLabel = role === 'seeker' ? 'Job Seeker' : role === 'employer' ? 'Employer' : isSuperAdmin ? 'Super Admin' : 'Admin';
  const roleColor = isSuperAdmin ? '#6f42c1' : role === 'admin' ? '#dc2626' : role === 'employer' ? '#16a34a' : '#00a7b5';
  const logout_  = async () => { await logout(); navigate('/'); };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f4f6f9', fontFamily: "'Inter',system-ui,sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        *,*::before,*::after{box-sizing:border-box}
        ::-webkit-scrollbar{width:4px}
        ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:#e2e8f0;border-radius:4px}
        @media (min-width: 1024px) {
          .cl-desktop-sidebar { display: flex !important; }
          .cl-hamburger-btn { display: none !important; }
          .cl-mobile-sidebar { display: none !important; }
          .cl-mobile-overlay { display: none !important; }
        }
        @media (max-width: 1023px) {
          .cl-desktop-sidebar { display: none !important; }
          .cl-hamburger-btn { display: flex !important; }
        }
      `}</style>

      {/* Overlay */}
      {mobileOpen && (
        <div className="cl-mobile-overlay" style={{ position:'fixed',inset:0,zIndex:48,background:'rgba(15,23,42,0.4)',backdropFilter:'blur(2px)' }}
          onClick={() => setMo(false)} />
      )}

      {/* ═══ Desktop sidebar ═══ */}
      <aside className="cl-desktop-sidebar shadow-[1px_0_4px_rgba(0,0,0,0.02)]" style={{
        width: 256, flexShrink: 0,
        position: 'sticky', top: 0, height: '100vh',
        flexDirection: 'column',
        background: '#fff',
        borderRight: '1px solid #eef2f6',
        zIndex: 40, overflowY: 'auto',
      }}>
        <SidebarContent navItems={navItems} user={user} roleLabel={roleLabel}
          roleColor={roleColor} handleLogout={logout_} />
      </aside>

      {/* ═══ Main ═══ */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Header */}
        <header style={{
          position: 'sticky', top: 0, zIndex: 30,
          height: 64, background: '#fff',
          borderBottom: '1.5px solid #edf0f3',
          padding: '0 28px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
          flexShrink: 0,
        }}>
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <button className="cl-hamburger-btn" onClick={() => setMo(true)}
              style={{ background:'none',border:'none',cursor:'pointer',color:'#6b7280',padding:4,borderRadius:6,alignItems:'center' }}>
              <Menu size={20} />
            </button>
            <div>
              <p style={{ margin:0,fontWeight:700,fontSize:'0.9375rem',color:'#111827',letterSpacing:'-0.2px' }}>
                {roleLabel} Console
              </p>
              <p style={{ margin:0,fontSize:'0.75rem',color:'#9ca3af',marginTop:1 }}>
                Welcome back, {user?.firstName ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ''}` : (user?.email ? user.email.split('@')[0] : 'User')} 👋
              </p>
            </div>
          </div>
          <div style={{ display:'flex',alignItems:'center',gap:10 }}>
            <NotificationBell />
            <Link to="/"
              style={{ fontSize:'0.8125rem',fontWeight:500,color:'#6b7280',textDecoration:'none',
                padding:'5px 13px',borderRadius:7,border:'1.5px solid #e5e7eb',background:'#fff',
                transition:'all 0.12s',fontFamily:'inherit' }}
              onMouseEnter={e=>{e.currentTarget.style.borderColor='#00a7b5';e.currentTarget.style.color='#00a7b5';e.currentTarget.style.background='#e6f7f8';}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor='#e5e7eb';e.currentTarget.style.color='#6b7280';e.currentTarget.style.background='#fff';}}>
              ← View Site
            </Link>
            <div style={{
              width:34,height:34,borderRadius:'50%',
              background:'linear-gradient(135deg,#00a7b5,#008b97)',
              color:'#fff',fontWeight:700,fontSize:'0.8rem',
              display:'flex',alignItems:'center',justifyContent:'center',
              flexShrink:0,cursor:'pointer',
              boxShadow:'0 2px 6px rgba(0,167,181,0.25)',
              letterSpacing:'-0.3px',
              overflow: 'hidden'
            }}>
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt="Avatar" referrerPolicy="no-referrer" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span>{(user?.firstName?.[0] || user?.email?.[0] || 'U').toUpperCase()}{(user?.lastName?.[0] || '').toUpperCase()}</span>
              )}
            </div>
          </div>
        </header>

        {/* Content */}
        <main style={{ flex:1, padding:'28px 32px', maxWidth:1300, width:'100%', margin:'0 auto' }}>
          {children ?? <Outlet />}
        </main>
      </div>

      {/* ═══ Mobile sidebar ═══ */}
      <aside className="cl-mobile-sidebar" style={{
        position:'fixed',top:0,left:0,bottom:0,width:256,zIndex:49,
        background:'#fff',borderRight:'1px solid #eef2f6',
        transform: mobileOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition:'transform 0.25s cubic-bezier(0.4,0,0.2,1)',
        overflowY:'auto', display:'flex', flexDirection:'column',
      }}>
        <SidebarContent navItems={navItems} user={user} roleLabel={roleLabel}
          roleColor={roleColor} handleLogout={logout_} onNavigate={() => setMo(false)} />
      </aside>
    </div>
  );
}
