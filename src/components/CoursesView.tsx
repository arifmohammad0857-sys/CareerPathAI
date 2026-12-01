import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Clock, ExternalLink, Search } from 'lucide-react';
import { CAREER_CATEGORIES, COURSE_CATALOG } from '../data/careerCatalog';
import { useCareer } from '../context/CareerContext';
import type { CareerCategory, CourseItem } from '../types/career';

export function CoursesView() {
  const { courseProgressMap, updateCourseTracking, selectedSkillGap } = useCareer();

  const [pricingFilter, setPricingFilter] = useState<'All' | CourseItem['pricing']>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | CourseItem['difficulty']>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | CareerCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCourses = useMemo(() => {
    return COURSE_CATALOG.filter((course) => {
      if (pricingFilter !== 'All' && course.pricing !== pricingFilter) return false;
      if (difficultyFilter !== 'All' && course.difficulty !== difficultyFilter) return false;
      if (categoryFilter !== 'All' && !course.categories.includes(categoryFilter)) return false;
      const q = searchQuery.trim().toLowerCase();
      if (
        q &&
        !course.title.toLowerCase().includes(q) &&
        !course.provider.toLowerCase().includes(q) &&
        !course.skillsCovered.some((s) => s.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [categoryFilter, difficultyFilter, pricingFilter, searchQuery]);

  const missingSet = new Set(selectedSkillGap.missingSkills.map((s) => s.toLowerCase()));

  return (
    <div className="space-y-6">
      {/* Filter Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-blue-600 text-xs font-semibold">
              <BookOpen className="w-4 h-4" />
              <span>Curated Learning Catalog</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Courses, Certifications & Skill Resources
            </h2>
            <p className="text-sm text-slate-600">
              Courses covering your priority gaps for {selectedSkillGap.careerTitle} are highlighted.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, provider, skill..."
              className="w-full bg-white border border-slate-200 focus:border-blue-600 rounded-lg pl-9 pr-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 outline-none"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-3 pt-2">
          <select
            value={pricingFilter}
            onChange={(e) => setPricingFilter(e.target.value as 'All' | CourseItem['pricing'])}
            aria-label="Filter by pricing"
            className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 outline-none focus:border-blue-600"
          >
            <option value="All">All Pricing & Certifications</option>
            <option value="Free">Free Only</option>
            <option value="Free Audit / Paid Certificate">Free Audit / Paid Certificate</option>
            <option value="Certification">Official Certification</option>
            <option value="Paid">Paid Specialization</option>
          </select>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as 'All' | CourseItem['difficulty'])}
            aria-label="Filter by difficulty"
            className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 outline-none focus:border-blue-600"
          >
            <option value="All">All Difficulty Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'All' | CareerCategory)}
            aria-label="Filter by career category"
            className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 outline-none focus:border-blue-600"
          >
            <option value="All">All 10 Career Categories</option>
            {CAREER_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Course Grid */}
      {filteredCourses.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
          <p className="text-sm text-slate-600">No courses match these filters.</p>
          <button
            type="button"
            onClick={() => {
              setPricingFilter('All');
              setDifficultyFilter('All');
              setCategoryFilter('All');
              setSearchQuery('');
            }}
            className="px-4 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-medium text-slate-800 cursor-pointer"
          >
            Reset Course Filters
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {filteredCourses.map((course) => {
            const progress = courseProgressMap[course.id];
            const closesGap = course.skillsCovered.some((s) =>
              missingSet.has(s.toLowerCase())
            );

            return (
              <div
                key={course.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      {course.provider} · {course.platform}
                    </span>
                    <span className="text-blue-600 font-semibold">{course.pricing}</span>
                  </div>

                  <h3 className="text-base font-semibold text-slate-900 leading-snug">
                    {course.title}
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed">{course.description}</p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span>{course.difficulty}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {course.duration}
                    </span>
                    {closesGap && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-700 font-semibold">Closes a skill gap</span>
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {course.skillsCovered.map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-xs text-slate-700"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateCourseTracking(course.id, 'saved', 0)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        progress?.status === 'saved'
                          ? 'bg-blue-50 border-blue-200 text-blue-700'
                          : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => updateCourseTracking(course.id, 'in_progress', 50)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        progress?.status === 'in_progress'
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      In Progress
                    </button>
                    <button
                      type="button"
                      onClick={() => updateCourseTracking(course.id, 'completed', 100)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        progress?.status === 'completed'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      Completed
                    </button>
                  </div>

                  <a
                    href={course.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
                  >
                    Open Course
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
