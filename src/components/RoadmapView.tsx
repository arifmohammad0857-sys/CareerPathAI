import React from 'react';
import { BookOpen, CheckCircle2, Circle, Clock, Map } from 'lucide-react';
import { CAREER_CATALOG } from '../data/careerCatalog';
import { useCareer } from '../context/CareerContext';

export function RoadmapView() {
  const {
    selectedCareerId,
    setSelectedCareerId,
    roadmapProgressMap,
    toggleRoadmapMilestone,
    setRoute,
  } = useCareer();

  const career = CAREER_CATALOG.find((c) => c.id === selectedCareerId) || CAREER_CATALOG[0];
  const progress = roadmapProgressMap[career.id];
  const completedSet = new Set(progress?.completedMilestones ?? []);
  const completedCount = career.roadmap.filter((m) => completedSet.has(m.id)).length;
  const percent = Math.round((completedCount / career.roadmap.length) * 100);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-blue-600 text-xs font-semibold">
              <Map className="w-4 h-4" />
              <span>Persistent Learning Roadmap</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">{career.title}</h2>
            <p className="text-sm text-slate-600">{career.shortTagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={career.id}
              onChange={(e) => setSelectedCareerId(e.target.value)}
              aria-label="Select career roadmap"
              className="bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-600"
            >
              {CAREER_CATALOG.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setRoute('courses')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-medium text-white cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-400" />
              Matching Courses
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-700 font-medium">
              Milestone Completion ({completedCount} of {career.roadmap.length} steps)
            </span>
            <span className="font-mono tabular-nums font-bold text-blue-600">{percent}%</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {career.roadmap.map((milestone) => {
          const isDone = completedSet.has(milestone.id);
          return (
            <div
              key={milestone.id}
              className={`rounded-2xl border p-5 transition-colors ${
                isDone
                  ? 'bg-emerald-50/50 border-emerald-200'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleRoadmapMilestone(career.id, milestone.id)}
                    aria-label={
                      isDone
                        ? `Mark step ${milestone.step} incomplete`
                        : `Mark step ${milestone.step} complete`
                    }
                    className="mt-0.5 text-slate-400 hover:text-blue-600 transition-colors shrink-0 cursor-pointer"
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                    ) : (
                      <Circle className="w-6 h-6 text-slate-300 hover:text-blue-600" />
                    )}
                  </button>

                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono tabular-nums text-blue-600 font-semibold">
                        Step {milestone.step}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {milestone.duration}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{isDone ? 'Completed' : 'In Queue'}</span>
                    </div>

                    <h3
                      className={`text-base font-semibold ${
                        isDone ? 'text-emerald-900' : 'text-slate-900'
                      }`}
                    >
                      {milestone.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{milestone.focus}</p>
                    <div className="text-xs text-slate-600">
                      <span className="text-slate-900 font-medium">Deliverable: </span>
                      {milestone.deliverable}
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {milestone.topics.map((topic) => (
                        <span
                          key={topic}
                          className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-xs text-slate-700"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleRoadmapMilestone(career.id, milestone.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium shrink-0 transition-colors cursor-pointer ${
                    isDone
                      ? 'bg-emerald-100 border border-emerald-200 text-emerald-800 hover:bg-emerald-200/70'
                      : 'bg-slate-900 hover:bg-slate-800 text-white'
                  }`}
                >
                  {isDone ? 'Completed' : 'Mark Complete'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
