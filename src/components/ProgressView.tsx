import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Dna,
  FileDown,
  Map,
  Target,
} from 'lucide-react';
import { CAREER_CATALOG, DIMENSION_LABELS } from '../data/careerCatalog';
import { useCareer } from '../context/CareerContext';
import type { DimensionKey } from '../types/career';

export function ProgressView() {
  const {
    profile,
    onboardingComplete,
    assessmentCompleted,
    dimensionScores,
    recommendations,
    selectedSkillGap,
    roadmapProgressMap,
    courseProgressMap,
    selectedCareerId,
    setRoute,
    isDemoMode,
  } = useCareer();

  const topMatch = recommendations[0];
  const focusCareer =
    CAREER_CATALOG.find((c) => c.id === selectedCareerId) || topMatch?.career || CAREER_CATALOG[0];
  const roadmapProg = roadmapProgressMap[focusCareer.id];
  const completedMilestones = roadmapProg?.completedMilestones?.length ?? 0;
  const totalMilestones = focusCareer.roadmap.length;
  const roadmapPercent = Math.round((completedMilestones / totalMilestones) * 100);

  const coursesCompleted = Object.values(courseProgressMap).filter(
    (c) => c.status === 'completed'
  ).length;
  const coursesActive = Object.values(courseProgressMap).filter(
    (c) => c.status === 'in_progress' || c.status === 'saved'
  ).length;

  const totalSkills = profile.technicalSkills.length + profile.softSkills.length;

  // Transparent Career Readiness Score (0–100) across 4 pillars (25 pts each)
  const profilePoints = onboardingComplete ? 25 : 8;
  const dnaPoints = assessmentCompleted ? 25 : 0;
  const skillPoints = Math.min(25, Math.round((selectedSkillGap.readinessPercent / 100) * 25));
  const roadmapPoints = Math.min(
    25,
    Math.round(roadmapPercent * 0.18) + Math.min(7, coursesCompleted * 4)
  );
  const readinessScore = Math.min(100, profilePoints + dnaPoints + skillPoints + roadmapPoints);

  const chartData = (Object.keys(dimensionScores) as DimensionKey[]).map((k) => ({
    trait: DIMENSION_LABELS[k].split(' ')[0],
    score: dimensionScores[k],
  }));

  return (
    <div className="space-y-6">
      {/* Navy Startup Hero: Welcome & Career Readiness Score */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="text-xs text-blue-400 font-semibold">
              {isDemoMode ? 'Demo Workspace Overview' : 'Career Guidance Workspace'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Welcome back, {profile.fullName || 'Student'}
            </h2>
            <p className="text-sm text-slate-300">
              {profile.degree} in {profile.specialization} · Top aligned role:{' '}
              <span className="text-white font-semibold">{topMatch?.career.title}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <div className="px-5 py-3.5 rounded-xl bg-slate-800/80 border border-slate-700">
              <div className="text-xs text-slate-300">Career Readiness Score</div>
              <div className="text-3xl font-bold font-mono tabular-nums text-blue-400">
                {readinessScore}
                <span className="text-sm text-slate-400 font-normal"> / 100</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRoute('career-dna')}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-medium text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Dna className="w-4 h-4 text-blue-400" />
              View Career DNA
            </button>
            <button
              type="button"
              onClick={() => setRoute('report')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              Download PDF Report
            </button>
          </div>
        </div>

        {/* 4-Pillar Career Readiness Breakdown */}
        <div className="grid sm:grid-cols-4 gap-3 pt-4 border-t border-slate-800">
          {[
            { label: 'Profile & Skills', val: profilePoints, max: 25 },
            { label: 'Career DNA Assessment', val: dnaPoints, max: 25 },
            { label: 'Target Skill Fit', val: skillPoints, max: 25 },
            { label: 'Roadmap & Courses', val: roadmapPoints, max: 25 },
          ].map((pillar) => (
            <div key={pillar.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">{pillar.label}</span>
                <span className="font-mono tabular-nums text-white font-semibold">
                  {pillar.val}/{pillar.max}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${Math.round((pillar.val / pillar.max) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Career DNA Assessment</span>
            <ClipboardCheck className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {assessmentCompleted ? '1 / 1' : '0 / 1'}
          </div>
          <div className="text-xs text-slate-500">
            {assessmentCompleted ? '9 dimensions scored' : 'Take assessment to unlock'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Skills Acquired</span>
            <Target className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">{totalSkills}</div>
          <div className="text-xs text-slate-500">
            {profile.technicalSkills.length} technical · {profile.softSkills.length} soft
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Roadmap Milestones</span>
            <Map className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {completedMilestones}/{totalMilestones}
          </div>
          <div className="text-xs text-slate-500">
            {roadmapPercent}% complete ({focusCareer.title})
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Courses Tracked</span>
            <BookOpen className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {coursesCompleted} Done
          </div>
          <div className="text-xs text-slate-500">{coursesActive} active or saved</div>
        </div>
      </div>

      {/* Trait Profile Chart + Top Career Matches */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Your 9-Dimension Career DNA</h3>
            <button
              type="button"
              onClick={() => setRoute('assessment')}
              className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
            >
              Update Assessment
            </button>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 16, left: -16, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="trait" tick={{ fill: '#475569', fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#0f172a',
                  }}
                />
                <Bar dataKey="score" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Top Career Recommendations</h3>
            <button
              type="button"
              onClick={() => setRoute('recommendations')}
              className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
            >
              See All
            </button>
          </div>

          <div className="space-y-3">
            {recommendations.slice(0, 4).map((rec, idx) => (
              <div
                key={rec.career.id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs text-slate-500">
                    #{idx + 1} · {rec.career.category}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 truncate">
                    {rec.career.title}
                  </div>
                </div>
                <div className="text-sm font-bold font-mono tabular-nums text-blue-600 shrink-0">
                  {rec.compatibilityScore}%
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setRoute('roadmap')}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-medium text-slate-800 whitespace-nowrap cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
              Continue Roadmap
            </button>
            <button
              type="button"
              onClick={() => setRoute('counselor')}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5" />
              Ask AI Mentor
            </button>
          </div>
        </div>
      </div>

      {/* Quick Workflow Shortcuts */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          {
            title: 'Inspect Skill Gaps',
            desc: 'Compare your current profile against target role skills.',
            icon: Target,
            route: 'skill-gap' as const,
          },
          {
            title: 'Explore Career Matches',
            desc: 'View explainable score breakdowns across all 10 domains.',
            icon: Compass,
            route: 'recommendations' as const,
          },
          {
            title: 'Discover Courses',
            desc: 'Bookmark free & certified resources mapped to your gaps.',
            icon: BookOpen,
            route: 'courses' as const,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.title}
              type="button"
              onClick={() => setRoute(card.route)}
              className="text-left p-5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 transition-colors flex items-center justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Icon className="w-4 h-4 text-blue-600" />
                  <span>{card.title}</span>
                </div>
                <p className="text-xs text-slate-500">{card.desc}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
