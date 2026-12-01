import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertCircle, BookOpen, Bot, CheckCircle2, Sparkles, Target } from 'lucide-react';
import { CAREER_CATALOG } from '../data/careerCatalog';
import { useCareer } from '../context/CareerContext';

interface AiStudyPlan {
  summary: string;
  projects: { title: string; objective: string; skillsPracticed: string[] }[];
  interviewFocus: string[];
}

export function SkillGapView() {
  const {
    selectedCareerId,
    setSelectedCareerId,
    selectedSkillGap,
    profile,
    setRoute,
  } = useCareer();

  const [studyPlan, setStudyPlan] = useState<AiStudyPlan | null>(null);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

  const chartData = selectedSkillGap.items.map((item) => ({
    skill: item.skill.length > 18 ? `${item.skill.slice(0, 16)}…` : item.skill,
    fullSkill: item.skill,
    Current: item.currentLevel,
    Required: item.requiredLevel,
  }));

  const handleGenerateStudyPlan = async () => {
    setLoadingPlan(true);
    setPlanError(null);
    try {
      const res = await fetch('/api/counselor/study-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          careerTitle: selectedSkillGap.careerTitle,
          missingSkills: selectedSkillGap.missingSkills,
          specialization: profile.specialization,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPlanError(data?.error || 'Could not generate AI study plan.');
        return;
      }
      setStudyPlan(data);
    } catch {
      setPlanError('Network error while generating AI study plan.');
    } finally {
      setLoadingPlan(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-blue-600 text-xs font-semibold">
            <Target className="w-4 h-4" />
            <span>Target Role Skill Diagnostics</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">{selectedSkillGap.careerTitle}</h2>
          <p className="text-sm text-slate-600">
            Comparing your current profile skills against role proficiency benchmarks (1–5 scale).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <select
            value={selectedCareerId}
            onChange={(e) => {
              setSelectedCareerId(e.target.value);
              setStudyPlan(null);
              setPlanError(null);
            }}
            aria-label="Select target career for skill gap analysis"
            className="bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-600"
          >
            {CAREER_CATALOG.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>

          <div className="px-4 py-2 rounded-xl bg-slate-900 text-white text-right">
            <div className="text-xs text-slate-300">Skill Readiness</div>
            <div className="text-xl font-bold font-mono tabular-nums text-blue-400">
              {selectedSkillGap.readinessPercent}%
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Current vs. Required Skill Level
            </h3>
            <p className="text-xs text-slate-500">
              Level 1 = Unfamiliar · Level 3 = Working proficiency · Level 5 = Production mastery
            </p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 16, left: -16, bottom: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="skill"
                  tick={{ fill: '#475569', fontSize: 11 }}
                  angle={-20}
                  textAnchor="end"
                  height={56}
                />
                <YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} tick={{ fill: '#475569', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Current" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Required" fill="#0f172a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Verified Strengths
            </h3>
            {selectedSkillGap.strengths.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {selectedSkillGap.strengths.map((s) => (
                  <span
                    key={s}
                    className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700"
                  >
                    {s}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Add matching technical skills in your Profile to highlight existing strengths.
              </p>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              Priority Missing Skills
            </h3>
            {selectedSkillGap.missingSkills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {selectedSkillGap.missingSkills.map((s) => (
                  <span
                    key={s}
                    className="px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-xs font-medium text-amber-800"
                  >
                    {s}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-emerald-700">
                No major missing skills detected—focus on deepening production mastery.
              </p>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-semibold text-slate-900">Improvement Recommendations</h3>
            <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
              {selectedSkillGap.improvementActions.map((act) => (
                <li key={act} className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">•</span>
                  <span>{act}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setRoute('courses')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-medium text-white cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                Browse Courses
              </button>
              <button
                type="button"
                onClick={handleGenerateStudyPlan}
                disabled={loadingPlan}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-xs font-semibold text-white cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {loadingPlan ? 'Generating Plan...' : 'AI Project & Prep Plan'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {planError && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center justify-between gap-4">
          <span>{planError}</span>
          <button
            type="button"
            onClick={() => setRoute('counselor')}
            className="text-xs underline shrink-0 cursor-pointer"
          >
            Open AI Mentor
          </button>
        </div>
      )}

      {studyPlan && (
        <div className="bg-white border border-blue-200 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Bot className="w-4 h-4 text-blue-600" />
            <span>AI Tailored Project & Interview Plan — {selectedSkillGap.careerTitle}</span>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{studyPlan.summary}</p>
          <div className="grid md:grid-cols-3 gap-4">
            {studyPlan.projects.map((proj) => (
              <div key={proj.title} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="text-sm font-semibold text-slate-900">{proj.title}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{proj.objective}</p>
                <div className="text-xs text-blue-700 pt-1 font-medium">
                  Skills: {proj.skillsPracticed?.join(', ')}
                </div>
              </div>
            ))}
          </div>
          {studyPlan.interviewFocus?.length > 0 && (
            <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 space-y-1">
              <div className="font-semibold text-slate-900">Interview Focus Areas:</div>
              <div>{studyPlan.interviewFocus.join(' · ')}</div>
            </div>
          )}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">Detailed Skill Benchmark Matrix</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 font-medium">Skill</th>
                <th className="px-4 py-3 font-medium">Priority</th>
                <th className="px-4 py-3 font-medium text-right">Current</th>
                <th className="px-4 py-3 font-medium text-right">Required</th>
                <th className="px-4 py-3 font-medium text-right">Gap</th>
                <th className="px-6 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {selectedSkillGap.items.map((item) => (
                <tr key={item.skill} className="hover:bg-slate-50">
                  <td className="px-6 py-3.5 font-medium text-slate-900">{item.skill}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">{item.importance}</td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums text-blue-600 font-medium">
                    {item.currentLevel}/5
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums text-slate-700">
                    {item.requiredLevel}/5
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                    <span
                      className={
                        item.gap === 0
                          ? 'text-emerald-600 font-medium'
                          : item.gap <= 1
                          ? 'text-amber-600 font-medium'
                          : 'text-red-600 font-medium'
                      }
                    >
                      {item.gap === 0 ? 'Met' : `-${item.gap}`}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-xs text-slate-600">{item.recommendation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
