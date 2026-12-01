import React, { useState } from 'react';
import { ArrowLeft, Compass, Lock, Play, ShieldCheck, UserCheck } from 'lucide-react';
import { useCareer } from '../context/CareerContext';

export function AuthView() {
  const { setRoute, loginWithGoogle, enterDemoMode, authLoading } = useCareer();
  const [signingIn, setSigningIn] = useState(false);

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    try {
      await loginWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center px-6 py-12">
      <div className="max-w-md w-full mx-auto space-y-6">
        <button
          type="button"
          onClick={() => setRoute('landing')}
          className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Startup Website
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-6 shadow-xs">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 text-slate-900 font-bold text-xl">
              <span className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center">
                <Compass className="w-4 h-4 text-blue-400" />
              </span>
              CareerPath AI
            </div>
            <h1 className="text-2xl font-bold text-slate-900 pt-2">
              Access Your Career Workspace
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Sign in with Google to save your Career DNA, assessment scores, learning roadmaps, and AI Mentor history securely in cloud storage.
            </p>
          </div>

          <button
            type="button"
            disabled={signingIn || authLoading}
            onClick={handleGoogleLogin}
            className="w-full py-3 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
          >
            <UserCheck className="w-4 h-4" />
            {signingIn ? 'Connecting to Google...' : 'Continue with Google'}
          </button>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-200" />
            <span className="px-3 text-xs text-slate-400">or evaluate immediately</span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between text-xs text-blue-700 font-medium">
              <span>Demo Mode (No Sign-Up Required)</span>
              <span>Sample Student Profile</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Test every CareerPath AI workflow immediately using a clearly labelled demonstration profile.
            </p>
            <button
              type="button"
              onClick={() => enterDemoMode('progress')}
              className="w-full py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 text-blue-400" />
              Launch Interactive Demo
            </button>
          </div>

          <div className="space-y-2 pt-2 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>Owner-scoped cloud rules protect your private profile records.</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>AI Mentor prompts run server-side; credentials stay private.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
