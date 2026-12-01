import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Dna,
  FileDown,
  Globe,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  LogOut,
  Map,
  Menu,
  SlidersHorizontal,
  Target,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useCareer } from '../context/CareerContext';
import type { AppRoute } from '../types/career';

interface NavItem {
  id: AppRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'progress', label: 'Dashboard & Readiness', icon: LayoutDashboard },
  { id: 'academics', label: 'Academic Analyzer', icon: GraduationCap },
  { id: 'career-dna', label: 'Career DNA', icon: Dna },
  { id: 'recommendations', label: 'Career Matches', icon: Compass },
  { id: 'skill-gap', label: 'Skill Gap Analysis', icon: Target },
  { id: 'roadmap', label: 'Learning Roadmap', icon: Map },
  { id: 'counselor', label: 'AI Career Mentor', icon: Bot },
  { id: 'assessment', label: 'Career Assessment', icon: ClipboardCheck },
  { id: 'onboarding', label: 'Profile & Skills', icon: UserIcon },
  { id: 'courses', label: 'Course Library', icon: BookOpen },
  { id: 'insights', label: 'Market Insights', icon: BarChart3 },
  { id: 'report', label: 'Career Report PDF', icon: FileDown },
];

const ROUTE_TITLES: Record<AppRoute, string> = {
  landing: 'Startup Website',
  auth: 'Sign In',
  onboarding: 'Student Profile & Onboarding',
  assessment: 'Interactive Career Assessment',
  academics: 'Universal Academic Performance Analyzer',
  'career-dna': 'Career DNA Profile',
  recommendations: 'Career Recommendations',
  'skill-gap': 'Skill Gap Analysis',
  roadmap: 'Personalized Learning Roadmap',
  counselor: 'AI Career Mentor',
  courses: 'Courses & Certifications',
  insights: 'Career & Market Insights',
  progress: 'Dashboard & Career Readiness',
  report: 'Career Guidance Report (PDF)',
};

export function SidebarLayout({ children }: { children: React.ReactNode }) {
  const {
    route,
    setRoute,
    firebaseUser,
    isDemoMode,
    profile,
    loginWithGoogle,
    logout,
    toast,
    dismissToast,
  } = useCareer();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const handleNav = (target: AppRoute) => {
    setRoute(target);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="px-5 py-5 border-b border-slate-200 flex items-center justify-between">
        <button
          type="button"
          onClick={() => handleNav('landing')}
          className="flex items-center gap-2.5 text-base font-bold text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center">
            <Compass className="w-4 h-4 text-blue-400" />
          </span>
          CareerPath AI
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = route === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 border border-transparent'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-blue-600' : 'text-slate-500'}`} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 space-y-3">
        <button
          type="button"
          onClick={() => handleNav('landing')}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5 text-blue-600" />
          Startup Website
        </button>

        <div className="flex items-center gap-3 pt-1">
          <div className="w-9 h-9 rounded-full overflow-hidden border border-slate-200 bg-slate-100 shrink-0 flex items-center justify-center">
            {firebaseUser?.photoURL && !avatarFailed ? (
              <img
                src={firebaseUser.photoURL}
                alt={profile.fullName || 'User avatar'}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : !avatarFailed ? (
              <img
                src="/src/assets/images/avatar_demo_graduate_1796102912806.jpg"
                alt="Demo student avatar"
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <UserIcon className="w-4 h-4 text-slate-500" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium text-slate-900 truncate">
              {profile.fullName || firebaseUser?.displayName || 'Student'}
            </div>
            <div className="text-xs text-slate-500 truncate">
              {isDemoMode ? 'Demo Mode · Sample Data' : 'Cloud Synced'}
            </div>
          </div>
        </div>

        {firebaseUser ? (
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        ) : (
          <button
            type="button"
            onClick={loginWithGoogle}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            Sign In with Google
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-semibold text-slate-900 truncate">
                {ROUTE_TITLES[route]}
              </h1>
              <p className="text-xs text-slate-500 truncate">
                {isDemoMode
                  ? 'Demo Mode active — exploring with sample student data'
                  : `Signed in as ${profile.email || firebaseUser?.email}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setRoute('onboarding')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Edit Profile
            </button>
            <button
              type="button"
              onClick={() => setRoute('report')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              PDF Report
            </button>
          </div>
        </header>

        {toast && (
          <div className="mx-5 sm:mx-8 mt-4">
            <div
              role="status"
              className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm ${
                toast.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : toast.type === 'info'
                  ? 'bg-blue-50 border-blue-200 text-blue-800'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{toast.text}</span>
              </div>
              <button
                type="button"
                onClick={dismissToast}
                className="text-xs underline opacity-80 hover:opacity-100 cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
