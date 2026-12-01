import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Bot,
  Cpu,
  GraduationCap,
  Info,
  Map,
  Search,
  Target,
  TrendingUp,
} from 'lucide-react';
import { CAREER_CATEGORIES, DIMENSION_LABELS } from '../data/careerCatalog';
import { ML_ARCHITECTURE_SPEC } from '../ml/careerEngine';
import { useCareer } from '../context/CareerContext';
import type { CareerCategory, DimensionKey } from '../types/career';

export function RecommendationsView() {
  const {
    recommendations,
    recommendationsLoading,
    dimensionScores,
    setSelectedCareerId,
    setRoute,
    isDemoMode,
  } = useCareer();

  const [selectedCategory, setSelectedCategory] = useState<'All' | CareerCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [focusedCareerId, setFocusedCareerId] = useState<string>(
    recommendations[0]?.career.id || 'ai-ml-engineer'
  );
  const [showMlSpec, setShowMlSpec] = useState(false);

  const topFive = useMemo(() => recommendations.slice(0, 5), [recommendations]);

  const filteredList = useMemo(() => {
    return recommendations.filter((rec) => {
      const catOk = selectedCategory === 'All' || rec.career.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const searchOk =
        !q ||
        rec.career.title.toLowerCase().includes(q) ||
        rec.career.category.toLowerCase().includes(q) ||
        rec.career.requiredSkills.some((s) => s.name.toLowerCase().includes(q));
      return catOk && searchOk;
    });
  }, [recommendations, searchQuery, selectedCategory]);

  const activeRec =
    recommendations.find((r) => r.career.id === focusedCareerId) || recommendations[0];

  const radarData = useMemo(() => {
    if (!activeRec) return [];
    return (Object.keys(dimensionScores) as DimensionKey[]).map((key) => ({
      dimension: DIMENSION_LABELS[key].split(' ')[0],
      user: dimensionScores[key],
      target: activeRec.career.targetDimensions[key],
    }));
  }, [activeRec, dimensionScores]);

  const breakdownData = useMemo(() => {
    if (!activeRec) return [];
    const hasAcademic = typeof activeRec.breakdown.academicFit === 'number';
    const items = [
      {
        factor: hasAcademic ? 'Skill Match (32%)' : 'Skill Match (35%)',
        score: activeRec.breakdown.skillMatch,
      },
      {
        factor: hasAcademic ? 'Trait Cosine (33%)' : 'Trait Cosine (35%)',
        score: activeRec.breakdown.traitCosineSimilarity,
      },
      {
        factor: hasAcademic ? 'TF-IDF Interests (18%)' : 'TF-IDF Interests (20%)',
        score: activeRec.breakdown.tfidfInterestMatch,
      },
      {
        factor: hasAcademic ? 'Education Fit (9%)' : 'Education Fit (10%)',
        score: activeRec.breakdown.educationEnvironmentFit,
      },
    ];
    if (hasAcademic) {
      items.push({
        factor: 'Academic Fit (8%)',
        score: activeRec.breakdown.academicFit as number,
      });
    }
    return items;
  }, [activeRec]);

  if (recommendationsLoading) {
    return (
      <div className="space-y-4">
        <div className="h-28 rounded-2xl bg-white border border-slate-200 animate-pulse" />
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="h-96 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          <div className="lg:col-span-2 h-96 rounded-2xl bg-white border border-slate-200 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-blue-600 font-semibold">
            <span>{ML_ARCHITECTURE_SPEC.activeEngine}</span>
            {isDemoMode && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-700">Demo Profile Active</span>
              </>
            )}
          </div>
          <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
            {ML_ARCHITECTURE_SPEC.honestyStatement}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowMlSpec((v) => !v)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Cpu className="w-3.5 h-3.5 text-blue-600" />
          {showMlSpec ? 'Hide ML Architecture' : 'View ML / FastAPI Architecture'}
        </button>
      </div>

      {showMlSpec && (
        <div className="bg-slate-900 text-white rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Info className="w-4 h-4 text-blue-400" />
            <span>Modular Scikit-learn & FastAPI Readiness</span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ML_ARCHITECTURE_SPEC.supportedScikitLearnPipelines.map((pipe) => (
              <div key={pipe.name} className="p-4 rounded-xl bg-slate-800/70 border border-slate-700 space-y-1.5">
                <div className="text-sm font-semibold text-white">{pipe.name}</div>
                <p className="text-xs text-slate-300 leading-relaxed">{pipe.role}</p>
                <div className="text-xs font-mono text-blue-300 pt-1">{pipe.status}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Top 5 Recommended Careers for You</h2>
          <button
            type="button"
            onClick={() => setRoute('assessment')}
            className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
          >
            Retake Assessment →
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {topFive.map((rec, index) => {
            const isSelected = activeRec?.career.id === rec.career.id;
            return (
              <button
                key={rec.career.id}
                type="button"
                onClick={() => setFocusedCareerId(rec.career.id)}
                className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-white border-slate-200 hover:border-blue-300 text-slate-900'
                }`}
              >
                <div className="space-y-1.5">
                  <div className={`flex items-center justify-between text-xs ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                    <span className="font-mono tabular-nums">#{index + 1}</span>
                    <span className="truncate max-w-[130px]">{rec.career.category}</span>
                  </div>
                  <div className="text-sm font-semibold leading-snug">{rec.career.title}</div>
                </div>
                <div className={`flex items-baseline justify-between pt-2 border-t ${isSelected ? 'border-slate-800' : 'border-slate-100'}`}>
                  <span className={`text-xl font-bold font-mono tabular-nums ${isSelected ? 'text-blue-400' : 'text-blue-600'}`}>
                    {rec.compatibilityScore}%
                  </span>
                  <span className={`text-xs ${isSelected ? 'text-slate-400' : 'text-slate-500'}`}>alignment</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {activeRec && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="text-xs text-blue-600 font-semibold">
                  {activeRec.career.category} · {activeRec.career.demandOutlook}
                </div>
                <h3 className="text-2xl font-bold text-slate-900">{activeRec.career.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {activeRec.career.description}
                </p>
              </div>
              <div className="text-right shrink-0">
                <div className="text-3xl font-bold font-mono tabular-nums text-slate-900">
                  {activeRec.compatibilityScore}%
                </div>
                <div className="text-xs text-slate-500">Weighted Match</div>
              </div>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-slate-100">
              <h4 className="text-sm font-semibold text-slate-900">
                Why This Career Matches Your Profile
              </h4>
              <ul className="space-y-1.5 text-sm text-slate-600">
                {activeRec.matchReasons.map((reason) => (
                  <li key={reason} className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold">•</span>
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
              <div className="space-y-2.5">
                <h4 className="text-sm font-semibold text-slate-900">Required Skills</h4>
                <div className="flex flex-wrap gap-1.5">
                  {activeRec.career.requiredSkills.map((sk) => {
                    const matched = activeRec.matchedSkills.includes(sk.name);
                    return (
                      <span
                        key={sk.name}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium border ${
                          matched
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        {sk.name} {matched ? '✓' : ''}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-blue-600" />
                  Education & Growth
                </h4>
                <ul className="space-y-1 text-xs text-slate-600 leading-relaxed">
                  {activeRec.career.educationRequirements.map((ed) => (
                    <li key={ed}>• {ed}</li>
                  ))}
                  {activeRec.career.growthOpportunities.slice(0, 2).map((gr) => (
                    <li key={gr} className="text-blue-700 flex items-start gap-1.5 pt-1 font-medium">
                      <TrendingUp className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{gr}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setSelectedCareerId(activeRec.career.id);
                  setRoute('skill-gap');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white cursor-pointer"
              >
                <Target className="w-3.5 h-3.5" />
                Analyze Skill Gap
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedCareerId(activeRec.career.id);
                  setRoute('roadmap');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-medium text-white cursor-pointer"
              >
                <Map className="w-3.5 h-3.5 text-blue-400" />
                Open Learning Roadmap
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedCareerId(activeRec.career.id);
                  setRoute('counselor');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs font-medium text-slate-700 cursor-pointer"
              >
                <Bot className="w-3.5 h-3.5 text-blue-600" />
                Ask AI Mentor
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 mb-1">
                Career DNA vs. Role Target
              </h4>
              <p className="text-xs text-slate-500 mb-3">
                Blue shows your assessment profile; navy shows the target role benchmark.
              </p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="dimension" tick={{ fill: '#475569', fontSize: 11 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar
                      name="Your Profile"
                      dataKey="user"
                      stroke="#2563eb"
                      fill="#2563eb"
                      fillOpacity={0.24}
                    />
                    <Radar
                      name="Role Benchmark"
                      dataKey="target"
                      stroke="#0f172a"
                      fill="#0f172a"
                      fillOpacity={0.12}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#e2e8f0',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <h4 className="text-sm font-semibold text-slate-900 mb-3">
                Weighted Score Breakdown
              </h4>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={breakdownData} layout="vertical" margin={{ left: 10, right: 16 }}>
                    <XAxis type="number" domain={[0, 100]} hide />
                    <YAxis
                      type="category"
                      dataKey="factor"
                      width={135}
                      tick={{ fill: '#334155', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#e2e8f0',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="score" fill="#2563eb" radius={[0, 6, 6, 0]} barSize={16} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-base font-semibold text-slate-900">
            Explore All 10 Career Categories
          </h3>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search roles or skills..."
              className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg pl-9 pr-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['All', ...CAREER_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filteredList.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <p className="text-sm text-slate-600">No careers match your current filter.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="text-xs text-blue-600 hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredList.map((rec) => (
              <div
                key={rec.career.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="text-xs text-slate-500">{rec.career.category}</div>
                  <div className="text-sm font-semibold text-slate-900 truncate">{rec.career.title}</div>
                  <div className="text-xs text-slate-600 truncate">{rec.career.shortTagline}</div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <div className="text-base font-bold font-mono tabular-nums text-blue-600">
                      {rec.compatibilityScore}%
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFocusedCareerId(rec.career.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="p-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 cursor-pointer"
                    aria-label={`Inspect ${rec.career.title}`}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
