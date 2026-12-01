import React from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { ArrowRight, ClipboardCheck, Compass, Dna, GraduationCap, Sparkles } from 'lucide-react';
import { DIMENSION_LABELS } from '../data/careerCatalog';
import { useCareer } from '../context/CareerContext';
import type { DimensionKey } from '../types/career';

function computeArchetype(scores: Record<DimensionKey, number>) {
  const sorted = (Object.keys(scores) as DimensionKey[]).sort((a, b) => scores[b] - scores[a]);
  const top1 = sorted[0];
  const top2 = sorted[1];

  if (
    (top1 === 'technical' || top1 === 'problemSolving') &&
    (top2 === 'analytical' || top2 === 'technical')
  ) {
    return {
      title: 'Analytical Systems Architect',
      summary:
        'You combine structured technical execution with deep quantitative and root-cause reasoning—well suited for AI engineering, distributed software, and data systems.',
    };
  }
  if (top1 === 'creativity' || top2 === 'creativity') {
    return {
      title: 'Human-Centered Product Builder',
      summary:
        'You pair creative synthesis with practical problem-solving—thriving at the intersection of UX systems, interactive software, and user-driven product design.',
    };
  }
  if (top1 === 'business' || top1 === 'leadership' || top1 === 'communication') {
    return {
      title: 'Strategic Venture Catalyst',
      summary:
        'You blend strategic clarity, communication, and leadership ownership—ideal for product management, analytics leadership, FinTech, and entrepreneurship.',
    };
  }
  return {
    title: 'Balanced Multidisciplinary Builder',
    summary:
      'Your scores show balanced versatility across technical execution, analytical rigor, and cross-functional collaboration.',
  };
}

export function CareerDnaView() {
  const { dimensionScores, profile, recommendations, academicAnalysis, setRoute } = useCareer();
  const archetype = computeArchetype(dimensionScores);

  const sortedTraits = (Object.keys(dimensionScores) as DimensionKey[]).sort(
    (a, b) => dimensionScores[b] - dimensionScores[a]
  );

  const radarData = (Object.keys(dimensionScores) as DimensionKey[]).map((key) => ({
    trait: DIMENSION_LABELS[key].split(' ')[0],
    score: dimensionScores[key],
  }));

  return (
    <div className="space-y-6">
      {/* Career DNA Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-400">
            <Dna className="w-4 h-4" />
            <span>Your Career DNA Archetype</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">{archetype.title}</h2>
          <p className="text-sm text-slate-300 leading-relaxed">{archetype.summary}</p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setRoute('assessment')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-white cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4 text-blue-400" />
            Recalibrate DNA
          </button>
          <button
            type="button"
            onClick={() => setRoute('recommendations')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            View Aligned Careers
          </button>
        </div>
      </div>

      {/* Radar + Trait Breakdown */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900">9-Dimension Career DNA Signature</h3>
            <p className="text-xs text-slate-500">
              Derived directly from your 18-question assessment responses.
            </p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="trait" tick={{ fill: '#334155', fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="Career DNA"
                  dataKey="score"
                  stroke="#2563eb"
                  fill="#2563eb"
                  fillOpacity={0.22}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#0f172a',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Trait Distribution</h3>
            <p className="text-xs text-slate-500">Ranked from strongest signature drivers to growth edges.</p>
          </div>
          <div className="space-y-3">
            {sortedTraits.map((key) => {
              const val = dimensionScores[key];
              return (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{DIMENSION_LABELS[key]}</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900">
                      {val}/100
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full"
                      style={{ width: `${val}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Environment Fit & Top Career Alignment */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
          <div className="text-xs font-semibold text-blue-600">Top 3 Signature Drivers</div>
          <ul className="space-y-1.5 text-sm text-slate-800 pt-1">
            {sortedTraits.slice(0, 3).map((k, idx) => (
              <li key={k} className="flex items-center justify-between">
                <span>
                  {idx + 1}. {DIMENSION_LABELS[k]}
                </span>
                <span className="font-mono tabular-nums text-xs font-semibold text-blue-600">
                  {dimensionScores[k]}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
          <div className="text-xs font-semibold text-slate-500">Work Style Preference</div>
          <div className="text-base font-semibold text-slate-900">
            {profile.preferredWorkEnvironment || 'Hybrid Product Team'}
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Factored into your career alignment alongside {profile.technicalSkills.length} technical skills and {profile.interests.length} domain interests.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-3">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-blue-600 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Strongest Role Match</span>
            </div>
            <div className="text-base font-bold text-slate-900">
              {recommendations[0]?.career.title}
            </div>
            <div className="text-xs font-mono tabular-nums text-slate-600">
              {recommendations[0]?.compatibilityScore}% weighted alignment
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRoute('skill-gap')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
          >
            Inspect Skill Gaps
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Academic Preparation Context (Separate from Psychometric Career DNA) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600">
            <GraduationCap className="w-4 h-4" />
            <span>Academic Preparation vs. Career DNA</span>
          </div>
          <h3 className="text-base font-semibold text-slate-900">
            {academicAnalysis.hasRecords
              ? `${academicAnalysis.latestEducationLevel} · ${academicAnalysis.latestCourseName} (${academicAnalysis.cumulativePercentage}% cumulative)`
              : 'No Academic Marksheets Analyzed Yet'}
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            {academicAnalysis.hasRecords
              ? `Strongest academic domains: ${academicAnalysis.strongestDomains
                  .slice(0, 3)
                  .map((d) => `${d.domain} (${d.average}%)`)
                  .join(', ')}. Academic scores are analyzed separately from your Career DNA assessment and never override your interests or personality fit.`
              : 'Add your school, diploma, or college marks in the Academic Analyzer to compare subject strengths alongside your Career DNA traits.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRoute('academics')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          <GraduationCap className="w-4 h-4 text-blue-400" />
          Open Academic Analyzer
        </button>
      </div>
    </div>
  );
}
