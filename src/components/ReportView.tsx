import React, { useMemo, useState } from 'react';
import { CheckCircle2, FileDown, Printer } from 'lucide-react';
import { CAREER_CATALOG, COURSE_CATALOG, DIMENSION_LABELS } from '../data/careerCatalog';
import { useCareer } from '../context/CareerContext';
import type { DimensionKey } from '../types/career';
import { generateCareerReportPDF } from '../utils/pdfReport';

export function ReportView() {
  const {
    profile,
    dimensionScores,
    recommendations,
    selectedSkillGap,
    roadmapProgressMap,
    courseProgressMap,
    isDemoMode,
    notify,
  } = useCareer();

  const [generating, setGenerating] = useState(false);

  const focusCareer = recommendations[0]?.career || CAREER_CATALOG[0];
  const roadmapProgress = roadmapProgressMap[focusCareer.id];

  const recommendedCourses = useMemo(() => {
    const topCategories = new Set(recommendations.slice(0, 3).map((r) => r.career.category));
    return COURSE_CATALOG.filter((c) => c.categories.some((cat) => topCategories.has(cat))).slice(0, 6);
  }, [recommendations]);

  const handleDownload = () => {
    setGenerating(true);
    try {
      generateCareerReportPDF({
        profile,
        dimensionScores,
        recommendations,
        skillGap: selectedSkillGap,
        roadmapProgress,
        recommendedCourses,
        courseProgress: courseProgressMap,
        isDemoMode,
      });
      notify('success', 'PDF Career Guidance Report downloaded.');
    } catch {
      notify('error', 'Failed to generate PDF report.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Action Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900">Career Guidance Report</h2>
          <p className="text-sm text-slate-600">
            Review your compiled profile, Career DNA summary, top 5 career matches, skill gap analysis, roadmap, and recommended courses.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
          <button
            type="button"
            disabled={generating}
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            {generating ? 'Generating PDF...' : 'Download PDF Report'}
          </button>
        </div>
      </div>

      {/* Report Document Preview */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-8">
        <div className="pb-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-blue-600">CareerPath AI · Summary Report</div>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{profile.fullName || 'Student'}</h3>
            <p className="text-sm text-slate-600">
              {profile.educationLevel} · {profile.degree} ({profile.specialization}) ·{' '}
              {profile.academicPerformance}
            </p>
          </div>
          {isDemoMode && (
            <span className="text-xs font-semibold text-amber-700">Demo Profile Snapshot</span>
          )}
        </div>

        {/* 1. Profile & Skills */}
        <section className="space-y-2">
          <h4 className="text-sm font-semibold text-blue-600">1. Profile & Skills</h4>
          <p className="text-sm text-slate-700">
            <span className="text-slate-500 font-medium">Technical Skills: </span>
            {profile.technicalSkills.join(', ') || 'None specified'}
          </p>
          <p className="text-sm text-slate-700">
            <span className="text-slate-500 font-medium">Soft Skills & Interests: </span>
            {[...profile.softSkills, ...profile.interests].join(', ') || 'None specified'}
          </p>
          {profile.careerGoals && (
            <p className="text-sm text-slate-700">
              <span className="text-slate-500 font-medium">Goals: </span>
              {profile.careerGoals}
            </p>
          )}
        </section>

        {/* 2. Assessment Summary */}
        <section className="space-y-3 pt-4 border-t border-slate-200">
          <h4 className="text-sm font-semibold text-blue-600">2. Career DNA Trait Scores</h4>
          <div className="grid sm:grid-cols-3 gap-3">
            {(Object.keys(dimensionScores) as DimensionKey[]).map((key) => (
              <div
                key={key}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
              >
                <span className="text-slate-700">{DIMENSION_LABELS[key]}</span>
                <span className="font-mono tabular-nums font-bold text-slate-900">
                  {dimensionScores[key]}/100
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Top 5 Recommended Careers */}
        <section className="space-y-3 pt-4 border-t border-slate-200">
          <h4 className="text-sm font-semibold text-blue-600">3. Top 5 Career Recommendations</h4>
          <div className="space-y-2.5">
            {recommendations.slice(0, 5).map((rec, idx) => (
              <div
                key={rec.career.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    {idx + 1}. {rec.career.title}
                  </div>
                  <div className="text-xs text-slate-600">{rec.matchReasons[0]}</div>
                </div>
                <div className="text-base font-bold font-mono tabular-nums text-blue-600 shrink-0">
                  {rec.compatibilityScore}%
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Skill Gap Analysis */}
        <section className="space-y-2 pt-4 border-t border-slate-200">
          <h4 className="text-sm font-semibold text-blue-600">
            4. Skill Gap Analysis ({selectedSkillGap.careerTitle})
          </h4>
          <p className="text-sm text-slate-700">
            Readiness: <span className="font-mono font-bold text-slate-900">{selectedSkillGap.readinessPercent}%</span> ·{' '}
            Missing Skills: {selectedSkillGap.missingSkills.join(', ') || 'None'}
          </p>
        </section>

        {/* 5. Learning Roadmap */}
        <section className="space-y-2.5 pt-4 border-t border-slate-200">
          <h4 className="text-sm font-semibold text-blue-600">
            5. Personalized Roadmap ({focusCareer.title})
          </h4>
          <div className="grid sm:grid-cols-2 gap-2">
            {focusCareer.roadmap.map((step) => {
              const done = roadmapProgress?.completedMilestones?.includes(step.id);
              return (
                <div key={step.id} className="flex items-center gap-2 text-xs text-slate-700">
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 ${done ? 'text-emerald-600' : 'text-slate-300'}`}
                  />
                  <span>
                    {step.step}. {step.title} ({step.duration})
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6. Recommended Courses */}
        <section className="space-y-2 pt-4 border-t border-slate-200">
          <h4 className="text-sm font-semibold text-blue-600">6. Recommended Courses</h4>
          <ul className="space-y-1.5 text-xs text-slate-700">
            {recommendedCourses.map((c) => (
              <li key={c.id}>
                • <span className="text-slate-900 font-semibold">{c.title}</span> ({c.provider} · {c.platform}) — {c.pricing}, {c.duration}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
