import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Plus, ShieldCheck, X } from 'lucide-react';
import { useCareer } from '../context/CareerContext';
import type { UserProfile, WorkEnvironment } from '../types/career';

const AGE_RANGES = ['Under 18', '18–22', '23–26', '27–32', '33+'];
const EDUCATION_LEVELS = [
  'High School / Pre-University',
  'Undergraduate (B.Tech / B.E.)',
  'Undergraduate (B.Sc / BCA / BBA / B.Des)',
  'Postgraduate (M.Tech / M.Sc / MBA)',
  'Working Professional / Career Switcher',
];
const WORK_ENVIRONMENTS: WorkEnvironment[] = [
  'Hybrid Product Team',
  'Remote-First Engineering',
  'Fast-Paced Startup',
  'Research & Academic Lab',
  'Enterprise & Consulting',
];

const TECH_SUGGESTIONS = [
  'Python',
  'TypeScript',
  'React',
  'SQL',
  'Data Structures',
  'Git',
  'Machine Learning',
  'Docker',
  'AWS',
  'Linux',
  'Figma',
  'Excel',
];

const SOFT_SUGGESTIONS = [
  'Analytical Thinking',
  'Communication',
  'Problem Solving',
  'Team Collaboration',
  'Leadership',
  'Technical Writing',
  'Stakeholder Management',
];

const INTEREST_SUGGESTIONS = [
  'Machine Learning',
  'Generative AI',
  'Full-Stack Web',
  'Cybersecurity',
  'Cloud Architecture',
  'Data Visualization',
  'FinTech',
  'Product Design',
  'Startups & Entrepreneurship',
  'HealthTech',
];

function TagInput({
  label,
  items,
  onChange,
  suggestions,
  placeholder,
  maxItems,
}: {
  label: string;
  items: string[];
  onChange: (next: string[]) => void;
  suggestions: string[];
  placeholder: string;
  maxItems: number;
}) {
  const [draft, setDraft] = useState('');

  const addItem = (val: string) => {
    const clean = val.trim().slice(0, 80);
    if (!clean) return;
    if (items.some((i) => i.toLowerCase() === clean.toLowerCase())) return;
    if (items.length >= maxItems) return;
    onChange([...items, clean]);
    setDraft('');
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-sm">
        <label className="font-medium text-slate-800">{label}</label>
        <span className="text-xs text-slate-500 font-mono tabular-nums">
          {items.length}/{maxItems}
        </span>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addItem(draft);
            }
          }}
          placeholder={placeholder}
          className="flex-1 bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors"
        />
        <button
          type="button"
          onClick={() => addItem(draft)}
          className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-medium text-white inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add
        </button>
      </div>

      {items.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {items.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onChange(items.filter((i) => i !== item))}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200 text-xs font-medium text-blue-700 hover:bg-blue-100 cursor-pointer"
            >
              <span>{item}</span>
              <X className="w-3 h-3" />
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5 pt-1">
        {suggestions
          .filter((s) => !items.some((i) => i.toLowerCase() === s.toLowerCase()))
          .slice(0, 7)
          .map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => addItem(s)}
              className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              + {s}
            </button>
          ))}
      </div>
    </div>
  );
}

export function OnboardingView() {
  const { profile, saveProfileData, setRoute, isDemoMode } = useCareer();
  const [form, setForm] = useState<UserProfile>(profile);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required.';
    if (!form.degree.trim()) next.degree = 'Degree is required.';
    if (!form.specialization.trim()) next.specialization = 'Specialization is required.';
    if (!form.academicPerformance.trim()) {
      next.academicPerformance = 'Academic performance (e.g., 8.4 CGPA or 85%) is required.';
    }
    if (form.technicalSkills.length === 0 && form.softSkills.length === 0) {
      next.skills = 'Add at least one technical or soft skill.';
    }
    if (!form.consentAccepted) {
      next.consentAccepted = 'Please confirm consent to process your profile for career matching.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await saveProfileData(form);
      setRoute('assessment');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-slate-900">Student & Career Onboarding Profile</h2>
          <span className="text-xs font-medium text-blue-600">
            {isDemoMode ? 'Demo Session (Editable)' : 'Cloud Synced Profile'}
          </span>
        </div>
        <p className="text-sm text-slate-600">
          Your education, skills, hobbies, and goals directly power the explainable recommendation engine and contextual AI Career Mentor.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <h3 className="text-base font-semibold text-slate-900">01. Personal & Academic Details</h3>

          <div className="grid sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700" htmlFor="fullName">
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                maxLength={100}
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="e.g., Aarav Sharma"
                className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 outline-none"
              />
              {errors.fullName && <p className="text-xs text-red-600">{errors.fullName}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700" htmlFor="ageRange">
                Age Range
              </label>
              <select
                id="ageRange"
                value={form.ageRange}
                onChange={(e) => setForm({ ...form, ageRange: e.target.value })}
                className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 outline-none"
              >
                {AGE_RANGES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700" htmlFor="educationLevel">
                Education Level
              </label>
              <select
                id="educationLevel"
                value={form.educationLevel}
                onChange={(e) => setForm({ ...form, educationLevel: e.target.value })}
                className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 outline-none"
              >
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700" htmlFor="academicPerformance">
                Academic Performance (CGPA / %)
              </label>
              <input
                id="academicPerformance"
                type="text"
                maxLength={40}
                value={form.academicPerformance}
                onChange={(e) => setForm({ ...form, academicPerformance: e.target.value })}
                placeholder="e.g., 8.6 CGPA or 86%"
                className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 outline-none"
              />
              {errors.academicPerformance && (
                <p className="text-xs text-red-600">{errors.academicPerformance}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700" htmlFor="degree">
                Degree
              </label>
              <input
                id="degree"
                type="text"
                maxLength={100}
                value={form.degree}
                onChange={(e) => setForm({ ...form, degree: e.target.value })}
                placeholder="e.g., B.Tech / B.Sc / MBA"
                className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 outline-none"
              />
              {errors.degree && <p className="text-xs text-red-600">{errors.degree}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700" htmlFor="specialization">
                Specialization / Major
              </label>
              <input
                id="specialization"
                type="text"
                maxLength={100}
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                placeholder="e.g., Computer Science & Engineering"
                className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 outline-none"
              />
              {errors.specialization && (
                <p className="text-xs text-red-600">{errors.specialization}</p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-slate-900">02. Skills, Interests & Hobbies</h3>
            {errors.skills && <p className="text-xs text-red-600">{errors.skills}</p>}
          </div>

          <TagInput
            label="Technical Skills"
            items={form.technicalSkills}
            onChange={(technicalSkills) => setForm({ ...form, technicalSkills })}
            suggestions={TECH_SUGGESTIONS}
            placeholder="Type a skill (e.g., Python, React, SQL) and press Enter"
            maxItems={30}
          />

          <TagInput
            label="Soft Skills"
            items={form.softSkills}
            onChange={(softSkills) => setForm({ ...form, softSkills })}
            suggestions={SOFT_SUGGESTIONS}
            placeholder="Add communication, leadership, or teamwork strengths"
            maxItems={20}
          />

          <TagInput
            label="Career & Domain Interests"
            items={form.interests}
            onChange={(interests) => setForm({ ...form, interests })}
            suggestions={INTEREST_SUGGESTIONS}
            placeholder="Add domains you want to explore (e.g., AI, FinTech, UX)"
            maxItems={20}
          />

          <TagInput
            label="Hobbies & Extracurriculars"
            items={form.hobbies}
            onChange={(hobbies) => setForm({ ...form, hobbies })}
            suggestions={['Hackathons', 'Open Source', 'Competitive Programming', 'Design', 'Blogging', 'Robotics']}
            placeholder="Add hobbies or student clubs"
            maxItems={20}
          />
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <h3 className="text-base font-semibold text-slate-900">03. Career Goals & Work Style</h3>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700" htmlFor="preferredWorkEnvironment">
              Preferred Work Environment
            </label>
            <select
              id="preferredWorkEnvironment"
              value={form.preferredWorkEnvironment}
              onChange={(e) => setForm({ ...form, preferredWorkEnvironment: e.target.value })}
              className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 outline-none"
            >
              {WORK_ENVIRONMENTS.map((env) => (
                <option key={env} value={env}>
                  {env}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <label className="font-medium text-slate-700" htmlFor="careerGoals">
                Career Goals & Aspirations
              </label>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {form.careerGoals.length}/800
              </span>
            </div>
            <textarea
              id="careerGoals"
              rows={4}
              maxLength={800}
              value={form.careerGoals}
              onChange={(e) => setForm({ ...form, careerGoals: e.target.value })}
              placeholder="Describe what roles, industries, or impact you want to target over the next 2–5 years..."
              className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none"
            />
          </div>

          <div className="pt-2 space-y-2">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.consentAccepted}
                onChange={(e) => setForm({ ...form, consentAccepted: e.target.checked })}
                className="mt-1 w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span className="text-xs text-slate-600 leading-relaxed">
                I consent to CareerPath AI storing and processing my academic profile, skills, and assessment answers solely to compute career recommendations, Career DNA, roadmaps, and contextual AI mentoring.
              </span>
            </label>
            {errors.consentAccepted && (
              <p className="text-xs text-red-600">{errors.consentAccepted}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>Validated before saving · Owner-scoped cloud records</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setRoute('recommendations')}
              className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Skip to Matches
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-sm font-semibold text-white transition-colors cursor-pointer"
            >
              {saving ? (
                'Saving Profile...'
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  Save & Continue to Assessment
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
