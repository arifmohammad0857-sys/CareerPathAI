import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Compass,
  Dna,
  Download,
  FileDown,
  FileSpreadsheet,
  GraduationCap,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  TrendingUp,
  Upload,
} from 'lucide-react';
import {
  ACADEMIC_EDUCATION_LEVELS,
  ACADEMIC_STREAM_TEMPLATES,
  GRADING_SYSTEM_OPTIONS,
  LETTER_GRADE_SCALE,
  SUBJECT_DOMAINS,
  getDefaultMaxForSystem,
  inferSubjectDomain,
  letterToPercentage,
  parseMarksheetFile,
  generateSampleMarksheetCsv,
  validateSubjectEntry,
} from '../ml/academicAnalyzer';
import { generateAcademicReportPDF } from '../utils/pdfReport';
import { useCareer } from '../context/CareerContext';
import type {
  AcademicSubject,
  AcademicTermRecord,
  GradingSystem,
  SubjectDomain,
} from '../types/career';

export function AcademicAnalyzerView() {
  const {
    profile,
    academicTerms,
    academicAnalysis,
    recommendations,
    isDemoMode,
    saveAcademicTermRecord,
    deleteAcademicTermRecord,
    setRoute,
    notify,
  } = useCareer();

  const sortedTerms = useMemo(
    () => [...academicTerms].sort((a, b) => a.termOrder - b.termOrder),
    [academicTerms]
  );

  const [activeTermId, setActiveTermId] = useState<string>(
    sortedTerms[sortedTerms.length - 1]?.termId || 'term-1'
  );

  useEffect(() => {
    if (sortedTerms.length > 0 && !sortedTerms.some((t) => t.termId === activeTermId)) {
      setActiveTermId(sortedTerms[sortedTerms.length - 1].termId);
    }
  }, [activeTermId, sortedTerms]);

  const activeTerm = useMemo(
    () => sortedTerms.find((t) => t.termId === activeTermId) || sortedTerms[0] || null,
    [activeTermId, sortedTerms]
  );

  const activeAnalyzedTerm = useMemo(
    () => academicAnalysis.terms.find((t) => t.termId === activeTerm?.termId) || null,
    [academicAnalysis.terms, activeTerm?.termId]
  );

  // Term metadata editor state
  const [educationLevel, setEducationLevel] = useState<string>('Undergraduate');
  const [courseName, setCourseName] = useState<string>('B.Tech Computer Science & Engineering');
  const [termLabel, setTermLabel] = useState<string>('Semester 1');
  const [termOrder, setTermOrder] = useState<number>(1);
  const [gradingSystem, setGradingSystem] = useState<GradingSystem>('marks');
  const [metaDirty, setMetaDirty] = useState(false);
  const [savingTerm, setSavingTerm] = useState(false);

  // Sync local metadata state when switching active term
  useEffect(() => {
    if (!activeTerm) return;
    setEducationLevel(activeTerm.educationLevel);
    setCourseName(activeTerm.courseName);
    setTermLabel(activeTerm.termLabel);
    setTermOrder(activeTerm.termOrder);
    setGradingSystem(activeTerm.gradingSystem);
    setMetaDirty(false);
    setEditingSubjectId(null);
    setFormError(null);
  }, [activeTerm]);

  // Subject add/edit form state
  const [subjectName, setSubjectName] = useState('');
  const [subjectDomain, setSubjectDomain] = useState<SubjectDomain>('General / Interdisciplinary');
  const [domainManuallyChosen, setDomainManuallyChosen] = useState(false);
  const [maxMarksInput, setMaxMarksInput] = useState('100');
  const [obtainedMarksInput, setObtainedMarksInput] = useState('');
  const [letterGradeInput, setLetterGradeInput] = useState('A+');
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Import state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importMode, setImportMode] = useState<'append' | 'replace'>('append');
  const [importFeedback, setImportFeedback] = useState<{
    importedCount: number;
    errors: string[];
  } | null>(null);
  const [confirmDeleteTermId, setConfirmDeleteTermId] = useState<string | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');

  // Auto-infer subject domain as the user types subject name (unless manually overridden)
  useEffect(() => {
    if (!domainManuallyChosen && subjectName.trim()) {
      setSubjectDomain(inferSubjectDomain(subjectName));
    }
  }, [domainManuallyChosen, subjectName]);

  // Update default max marks when grading scheme changes during entry
  useEffect(() => {
    if (!editingSubjectId) {
      setMaxMarksInput(String(getDefaultMaxForSystem(gradingSystem)));
    }
  }, [editingSubjectId, gradingSystem]);

  const handleCreateNewTerm = async () => {
    const nextOrder = sortedTerms.length > 0 ? Math.max(...sortedTerms.map((t) => t.termOrder)) + 1 : 1;
    const newId = `term-${Date.now()}`;
    const levelLower = (activeTerm?.educationLevel || profile.educationLevel || 'Undergraduate').toLowerCase();
    const prefix = levelLower.includes('school') ? 'Term / Class Year' : 'Semester';
    const newTerm: AcademicTermRecord = {
      uid: profile.uid || 'demo-student-profile',
      termId: newId,
      educationLevel: activeTerm?.educationLevel || 'Undergraduate',
      courseName: activeTerm?.courseName || profile.specialization || 'General Studies',
      termLabel: `${prefix} ${nextOrder}`,
      termOrder: Math.min(30, nextOrder),
      gradingSystem: activeTerm?.gradingSystem || 'marks',
      subjects: [],
    };
    setSavingTerm(true);
    try {
      await saveAcademicTermRecord(newTerm);
      setActiveTermId(newId);
    } finally {
      setSavingTerm(false);
    }
  };

  const handleSaveMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTerm) return;
    const cleanCourse = courseName.trim();
    const cleanLabel = termLabel.trim();
    if (!cleanCourse || !cleanLabel) {
      setFormError('Course / Stream and Term Label are required.');
      return;
    }
    setSavingTerm(true);
    try {
      await saveAcademicTermRecord({
        ...activeTerm,
        educationLevel,
        courseName: cleanCourse,
        termLabel: cleanLabel,
        termOrder: Math.max(1, Math.min(30, Math.round(Number(termOrder) || 1))),
        gradingSystem,
      });
      setMetaDirty(false);
      setFormError(null);
    } finally {
      setSavingTerm(false);
    }
  };

  const handleApplyTemplate = async () => {
    const tpl = ACADEMIC_STREAM_TEMPLATES.find((t) => t.id === selectedTemplateId);
    if (!tpl) return;

    const systemDefaultMax = getDefaultMaxForSystem(gradingSystem);
    const targetTerm: AcademicTermRecord = activeTerm
      ? {
          ...activeTerm,
          educationLevel: tpl.educationLevel,
          courseName: tpl.courseName,
          gradingSystem,
          subjects: tpl.subjects.map((sub, idx) => ({
            id: `sub-${Date.now()}-${idx}`,
            name: sub.name,
            maxMarks: gradingSystem === 'marks' ? sub.maxMarks : systemDefaultMax,
            obtainedMarks:
              gradingSystem === 'letter'
                ? 78
                : Math.round((systemDefaultMax * 0.78) * 100) / 100,
            ...(gradingSystem === 'letter' ? { letterGrade: 'A' } : {}),
            domain: sub.domain,
          })),
        }
      : {
          uid: profile.uid || 'demo-student-profile',
          termId: `term-${Date.now()}`,
          educationLevel: tpl.educationLevel,
          courseName: tpl.courseName,
          termLabel: 'Term 1',
          termOrder: 1,
          gradingSystem,
          subjects: tpl.subjects.map((sub, idx) => ({
            id: `sub-${Date.now()}-${idx}`,
            name: sub.name,
            maxMarks: gradingSystem === 'marks' ? sub.maxMarks : systemDefaultMax,
            obtainedMarks:
              gradingSystem === 'letter'
                ? 78
                : Math.round((systemDefaultMax * 0.78) * 100) / 100,
            ...(gradingSystem === 'letter' ? { letterGrade: 'A' } : {}),
            domain: sub.domain,
          })),
        };

    setSavingTerm(true);
    try {
      await saveAcademicTermRecord(targetTerm);
      setActiveTermId(targetTerm.termId);
      notify('info', `Loaded "${tpl.label}" subjects. Update your actual marks in the table below.`);
    } finally {
      setSavingTerm(false);
    }
  };

  const resetSubjectForm = () => {
    setSubjectName('');
    setSubjectDomain('General / Interdisciplinary');
    setDomainManuallyChosen(false);
    setMaxMarksInput(String(getDefaultMaxForSystem(gradingSystem)));
    setObtainedMarksInput('');
    setLetterGradeInput('A+');
    setEditingSubjectId(null);
    setFormError(null);
  };

  const handleSaveSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!activeTerm) {
      setFormError('Create or select a semester / academic year first.');
      return;
    }

    if (!editingSubjectId && activeTerm.subjects.length >= 25) {
      setFormError('A single term supports up to 25 subjects. Create another term if needed.');
      return;
    }

    let numericMax = Number(maxMarksInput);
    let numericObtained = Number(obtainedMarksInput);
    let letterGrade: string | undefined;

    if (gradingSystem === 'letter') {
      const pct = letterToPercentage(letterGradeInput);
      if (pct === null) {
        setFormError('Please select a valid letter grade.');
        return;
      }
      numericMax = 100;
      numericObtained = pct;
      letterGrade = letterGradeInput;
    } else if (obtainedMarksInput.trim() === '' || maxMarksInput.trim() === '') {
      setFormError('Please enter both maximum marks and obtained marks.');
      return;
    }

    const validationError = validateSubjectEntry(
      subjectName,
      numericMax,
      numericObtained,
      gradingSystem
    );
    if (validationError) {
      setFormError(validationError);
      return;
    }

    const cleanSubject: AcademicSubject = {
      id: editingSubjectId || `sub-${Date.now()}`,
      name: subjectName.trim().slice(0, 80),
      maxMarks: Math.round(numericMax * 100) / 100,
      obtainedMarks: Math.round(numericObtained * 100) / 100,
      ...(letterGrade ? { letterGrade } : {}),
      domain: subjectDomain,
    };

    const nextSubjects = editingSubjectId
      ? activeTerm.subjects.map((s) => (s.id === editingSubjectId ? cleanSubject : s))
      : [...activeTerm.subjects, cleanSubject];

    setSavingTerm(true);
    try {
      await saveAcademicTermRecord({
        ...activeTerm,
        educationLevel,
        courseName: courseName.trim() || activeTerm.courseName,
        termLabel: termLabel.trim() || activeTerm.termLabel,
        termOrder: Math.max(1, Math.min(30, Math.round(Number(termOrder) || activeTerm.termOrder))),
        gradingSystem,
        subjects: nextSubjects,
      });
      resetSubjectForm();
    } finally {
      setSavingTerm(false);
    }
  };

  const handleStartEditSubject = (sub: AcademicSubject) => {
    setEditingSubjectId(sub.id);
    setSubjectName(sub.name);
    setSubjectDomain(sub.domain);
    setDomainManuallyChosen(true);
    setMaxMarksInput(String(sub.maxMarks));
    setObtainedMarksInput(String(sub.obtainedMarks));
    if (sub.letterGrade) setLetterGradeInput(sub.letterGrade);
    setFormError(null);
  };

  const handleDeleteSubject = async (subId: string) => {
    if (!activeTerm) return;
    const nextSubjects = activeTerm.subjects.filter((s) => s.id !== subId);
    setSavingTerm(true);
    try {
      await saveAcademicTermRecord({
        ...activeTerm,
        subjects: nextSubjects,
      });
      if (editingSubjectId === subId) {
        resetSubjectForm();
      }
    } finally {
      setSavingTerm(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportFeedback(null);

    try {
      const result = await parseMarksheetFile(file, gradingSystem);
      setImportFeedback({
        importedCount: result.subjects.length,
        errors: result.errors,
      });

      if (result.subjects.length === 0) {
        notify('error', 'No valid subjects were imported from that file. Check row warnings below.');
        return;
      }

      const targetTerm: AcademicTermRecord = activeTerm || {
        uid: profile.uid || 'demo-student-profile',
        termId: `term-${Date.now()}`,
        educationLevel,
        courseName: courseName.trim() || 'General Studies',
        termLabel: termLabel.trim() || 'Term 1',
        termOrder: 1,
        gradingSystem,
        subjects: [],
      };

      const combined =
        importMode === 'replace'
          ? result.subjects.slice(0, 25)
          : [...targetTerm.subjects, ...result.subjects].slice(0, 25);

      await saveAcademicTermRecord({
        ...targetTerm,
        educationLevel,
        courseName: courseName.trim() || targetTerm.courseName,
        termLabel: termLabel.trim() || targetTerm.termLabel,
        gradingSystem,
        subjects: combined,
      });
      setActiveTermId(targetTerm.termId);
    } catch {
      notify('error', 'Could not read the uploaded file. Please use a valid .csv or .xlsx marksheet.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDownloadSampleCsv = () => {
    const csv = generateSampleMarksheetCsv(gradingSystem);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `careerpath-sample-marksheet-${gradingSystem}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = () => {
    generateAcademicReportPDF({
      studentName: profile.fullName || 'Student',
      analysis: academicAnalysis,
      topRecommendations: recommendations,
      isDemoMode,
    });
    notify('success', 'Academic Performance Report PDF downloaded.');
  };

  const subjectChartData = useMemo(() => {
    if (!activeAnalyzedTerm) return [];
    return activeAnalyzedTerm.subjects.map((sub) => ({
      name: sub.name.length > 20 ? `${sub.name.slice(0, 18)}…` : sub.name,
      fullName: sub.name,
      percentage: sub.percentage,
      status: sub.statusLabel,
      obtained: sub.obtainedMarks,
      max: sub.maxMarks,
    }));
  }, [activeAnalyzedTerm]);

  const trendChartData = useMemo(() => {
    return academicAnalysis.terms
      .filter((t) => t.subjects.length > 0)
      .map((t) => ({
        term: t.termLabel,
        overall: t.overallPercentage,
        average: t.averageSubjectPercentage,
      }));
  }, [academicAnalysis.terms]);

  const gradingOption = GRADING_SYSTEM_OPTIONS.find((g) => g.id === gradingSystem);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-400">
            <GraduationCap className="w-4 h-4" />
            <span>Universal Academic Performance Analyzer</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Track Marks, Trends &amp; Subject Strengths Across Any Stream
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Built for school, diploma, undergraduate, postgraduate, and fresh graduate learners.
            Enter subjects manually or upload a CSV/Excel marksheet—then connect academic insights
            with Career DNA without treating grades as automatic career destiny.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleCreateNewTerm}
            disabled={savingTerm}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-white whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-4 h-4 text-blue-400" />
            Add Semester / Year
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            Download Academic Report (PDF)
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="text-xs font-medium text-slate-500">Cumulative Percentage</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-blue-600">
            {academicAnalysis.hasRecords ? `${academicAnalysis.cumulativePercentage}%` : '—'}
          </div>
          <div className="text-xs text-slate-600 font-mono tabular-nums">
            {academicAnalysis.hasRecords
              ? `~${academicAnalysis.indicativeCgpa10}/10 CGPA · ${academicAnalysis.indicativeGpa4}/4.0 GPA`
              : 'Add subjects to calculate'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="text-xs font-medium text-slate-500">Total Marks &amp; Terms</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {academicAnalysis.hasRecords
              ? `${academicAnalysis.cumulativeTotalObtained} / ${academicAnalysis.cumulativeTotalMaximum}`
              : '0 / 0'}
          </div>
          <div className="text-xs text-slate-600">
            {academicAnalysis.termCount} term{academicAnalysis.termCount === 1 ? '' : 's'} ·{' '}
            {academicAnalysis.subjectCount} subject{academicAnalysis.subjectCount === 1 ? '' : 's'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="text-xs font-medium text-slate-500">Strongest Subject</div>
          <div className="text-base font-bold text-slate-900 truncate">
            {academicAnalysis.strongestSubjects[0]?.name || 'No data yet'}
          </div>
          <div className="text-xs text-emerald-700 font-mono tabular-nums font-semibold">
            {academicAnalysis.strongestSubjects[0]
              ? `${academicAnalysis.strongestSubjects[0].percentage}% · ${academicAnalysis.strongestSubjects[0].termLabel}`
              : 'Add marks to analyze'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="text-xs font-medium text-slate-500">Improvement Focus</div>
          <div className="text-base font-bold text-slate-900 truncate">
            {academicAnalysis.improvementSubjects[0]?.name || 'No data yet'}
          </div>
          <div className="text-xs text-amber-700 font-mono tabular-nums font-semibold">
            {academicAnalysis.improvementSubjects[0]
              ? `${academicAnalysis.improvementSubjects[0].percentage}% · ${academicAnalysis.improvementSubjects[0].termLabel}`
              : 'Add marks to analyze'}
          </div>
        </div>
      </div>

      {/* Multi-Term Selector + Term Configuration */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Semesters &amp; Academic Years
            </h3>
            <p className="text-xs text-slate-500">
              Select a term to edit subjects, switch grading scheme, or compare progress over time.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCreateNewTerm}
            disabled={savingTerm}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-blue-400" />
            New Term / Year
          </button>
        </div>

        {sortedTerms.length === 0 ? (
          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-3">
            <p className="text-sm text-slate-700 font-medium">
              No academic terms added yet. Start by creating your first semester or academic year.
            </p>
            <button
              type="button"
              onClick={handleCreateNewTerm}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create First Term
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {sortedTerms.map((term) => {
                const isSelected = term.termId === activeTerm?.termId;
                const analyzed = academicAnalysis.terms.find((t) => t.termId === term.termId);
                return (
                  <button
                    key={term.termId}
                    type="button"
                    onClick={() => setActiveTermId(term.termId)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 text-slate-700 hover:text-slate-900 border-slate-200'
                    }`}
                  >
                    <span>{term.termLabel}</span>
                    {analyzed && analyzed.subjects.length > 0 && (
                      <span
                        className={`font-mono tabular-nums ${
                          isSelected ? 'text-blue-100' : 'text-slate-500'
                        }`}
                      >
                        {analyzed.overallPercentage}%
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {activeTerm && (
              <form
                onSubmit={handleSaveMetadata}
                className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-4 border-t border-slate-100 items-end"
              >
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700">Education Level</label>
                  <select
                    value={educationLevel}
                    onChange={(e) => {
                      setEducationLevel(e.target.value);
                      setMetaDirty(true);
                    }}
                    className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
                  >
                    {ACADEMIC_EDUCATION_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5 lg:col-span-2">
                  <label className="block text-xs font-medium text-slate-700">
                    Course / Stream / Major
                  </label>
                  <input
                    type="text"
                    value={courseName}
                    onChange={(e) => {
                      setCourseName(e.target.value);
                      setMetaDirty(true);
                    }}
                    maxLength={100}
                    placeholder="e.g., Class 12 Commerce, Diploma Mechanical, B.Tech CSE"
                    className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700">
                    Semester / Year Label
                  </label>
                  <input
                    type="text"
                    value={termLabel}
                    onChange={(e) => {
                      setTermLabel(e.target.value);
                      setMetaDirty(true);
                    }}
                    maxLength={60}
                    placeholder="e.g., Semester 3 or Class 12"
                    className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700">Grading Scheme</label>
                  <select
                    value={gradingSystem}
                    onChange={(e) => {
                      setGradingSystem(e.target.value as GradingSystem);
                      setMetaDirty(true);
                    }}
                    className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
                  >
                    {GRADING_SYSTEM_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2 lg:col-span-5 flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-xs text-slate-500">
                    {gradingOption?.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {metaDirty && (
                      <button
                        type="submit"
                        disabled={savingTerm}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Save Term Details
                      </button>
                    )}

                    {confirmDeleteTermId === activeTerm.termId ? (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteAcademicTermRecord(activeTerm.termId);
                            setConfirmDeleteTermId(null);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-semibold text-white cursor-pointer"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteTermId(null)}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteTermId(activeTerm.termId)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-red-50 border border-slate-200 hover:border-red-200 text-xs font-medium text-slate-600 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete Term
                      </button>
                    )}
                  </div>
                </div>
              </form>
            )}
          </>
        )}
      </div>

      {/* Subject Entry + CSV/Excel Upload */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Manual Entry & Quick Templates */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                {editingSubjectId ? 'Edit Subject Marks' : 'Add Subject Marks'}
              </h3>
              <p className="text-xs text-slate-500">
                Enter any subject name from your curriculum. Obtained marks cannot exceed maximum marks.
              </p>
            </div>
            {editingSubjectId && (
              <button
                type="button"
                onClick={resetSubjectForm}
                className="text-xs font-medium text-slate-600 hover:text-slate-900 underline cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSaveSubject} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">Subject Name</label>
                <input
                  type="text"
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  maxLength={80}
                  placeholder="e.g., Accountancy, Biology, Data Structures"
                  className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">Subject Domain</label>
                <select
                  value={subjectDomain}
                  onChange={(e) => {
                    setSubjectDomain(e.target.value as SubjectDomain);
                    setDomainManuallyChosen(true);
                  }}
                  className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
                >
                  {SUBJECT_DOMAINS.map((dom) => (
                    <option key={dom} value={dom}>
                      {dom}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {gradingSystem === 'letter' ? (
              <div className="grid sm:grid-cols-2 gap-4 items-end">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700">Letter Grade</label>
                  <select
                    value={letterGradeInput}
                    onChange={(e) => setLetterGradeInput(e.target.value)}
                    className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
                  >
                    {LETTER_GRADE_SCALE.map((item) => (
                      <option key={item.grade} value={item.grade}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={savingTerm}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                >
                  {editingSubjectId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  {editingSubjectId ? 'Update Subject' : 'Add Subject'}
                </button>
              </div>
            ) : (
              <div className="grid sm:grid-cols-3 gap-4 items-end">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700">
                    Obtained ({gradingOption?.shortLabel})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={obtainedMarksInput}
                    onChange={(e) => setObtainedMarksInput(e.target.value)}
                    placeholder={gradingSystem === 'cgpa10' ? 'e.g., 8.7' : gradingSystem === 'gpa4' ? 'e.g., 3.6' : 'e.g., 86'}
                    className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3 py-2 text-xs font-mono tabular-nums text-slate-900 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700">
                    Maximum ({gradingOption?.shortLabel})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={maxMarksInput}
                    onChange={(e) => setMaxMarksInput(e.target.value)}
                    placeholder="100"
                    className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3 py-2 text-xs font-mono tabular-nums text-slate-900 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingTerm}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                >
                  {editingSubjectId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  {editingSubjectId ? 'Update Subject' : 'Add Subject'}
                </button>
              </div>
            )}

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}
          </form>

          {/* Optional Stream Quick-Start Templates */}
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <label className="block text-xs font-medium text-slate-600">
              Optional Stream Quick-Start Template (Replaces active term subjects)
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <select
                value={selectedTemplateId}
                onChange={(e) => setSelectedTemplateId(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 focus:border-blue-600 rounded-lg px-3 py-2 text-xs text-slate-800 outline-none"
              >
                <option value="">Select a sample curriculum template (optional)...</option>
                {ACADEMIC_STREAM_TEMPLATES.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.label} ({tpl.subjects.length} subjects)
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleApplyTemplate}
                disabled={!selectedTemplateId || savingTerm}
                className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-500 text-xs font-medium text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Load Template
              </button>
            </div>
          </div>
        </div>

        {/* Optional CSV / Excel Upload */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600">
              <FileSpreadsheet className="w-4 h-4" />
              <span>Optional Marksheet Upload (.CSV / .XLSX)</span>
            </div>
            <h3 className="text-base font-semibold text-slate-900">Import Subjects from Sheet</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Upload a marksheet with columns like <span className="font-mono text-slate-800">Subject</span>,{' '}
              <span className="font-mono text-slate-800">Max Marks</span>, and{' '}
              <span className="font-mono text-slate-800">Obtained Marks</span> (or{' '}
              <span className="font-mono text-slate-800">Letter Grade</span>). Invalid rows where
              obtained marks exceed maximum marks are automatically rejected.
            </p>

            <div className="flex items-center gap-4 text-xs text-slate-700 pt-1">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="importMode"
                  checked={importMode === 'append'}
                  onChange={() => setImportMode('append')}
                />
                <span>Append to term</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="importMode"
                  checked={importMode === 'replace'}
                  onChange={() => setImportMode('replace')}
                />
                <span>Replace term subjects</span>
              </label>
            </div>
          </div>

          <div className="space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileUpload}
              className="hidden"
            />
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
              >
                <Upload className="w-4 h-4 text-blue-400" />
                Upload CSV / Excel
              </button>
              <button
                type="button"
                onClick={handleDownloadSampleCsv}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs font-medium text-slate-700 whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-blue-600" />
                Sample CSV
              </button>
            </div>

            {importFeedback && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <div className="font-semibold text-slate-900">
                  Imported {importFeedback.importedCount} subject
                  {importFeedback.importedCount === 1 ? '' : 's'}
                </div>
                {importFeedback.errors.length > 0 && (
                  <ul className="space-y-1 text-red-700 max-h-24 overflow-y-auto">
                    {importFeedback.errors.map((err, idx) => (
                      <li key={idx}>• {err}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Subject-Wise Table for Active Term */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              {activeAnalyzedTerm
                ? `${activeAnalyzedTerm.termLabel} · Subject-Wise Performance`
                : 'Subject-Wise Performance'}
            </h3>
            <p className="text-xs text-slate-500">
              {activeAnalyzedTerm && activeAnalyzedTerm.subjects.length > 0
                ? `${activeAnalyzedTerm.educationLevel} · ${activeAnalyzedTerm.courseName} · Term Overall: ${activeAnalyzedTerm.overallPercentage}% (${activeAnalyzedTerm.totalObtained}/${activeAnalyzedTerm.totalMaximum})`
                : 'Add subjects manually or upload a marksheet to analyze subject-level performance.'}
            </p>
          </div>
          {activeAnalyzedTerm && activeAnalyzedTerm.subjects.length > 0 && (
            <div className="text-xs font-mono tabular-nums font-semibold text-blue-600">
              Avg Subject Score: {activeAnalyzedTerm.averageSubjectPercentage}%
            </div>
          )}
        </div>

        {!activeAnalyzedTerm || activeAnalyzedTerm.subjects.length === 0 ? (
          <div className="py-10 text-center rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <BookOpen className="w-6 h-6 text-slate-400 mx-auto" />
            <p className="text-sm font-medium text-slate-700">No subjects entered for this term yet.</p>
            <p className="text-xs text-slate-500">
              Use the form above, load a stream template, or upload a CSV/Excel marksheet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 font-medium">
                  <th className="py-2.5 pr-4">Subject</th>
                  <th className="py-2.5 pr-4">Domain</th>
                  <th className="py-2.5 pr-4 text-right">Score</th>
                  <th className="py-2.5 pr-4 text-right">Percentage</th>
                  <th className="py-2.5 pr-4">Standing</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {activeAnalyzedTerm.subjects.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-medium text-slate-900">{sub.name}</td>
                    <td className="py-3 pr-4 text-slate-600">{sub.domain}</td>
                    <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-800">
                      {sub.letterGrade
                        ? `Grade ${sub.letterGrade}`
                        : `${sub.obtainedMarks} / ${sub.maxMarks}`}
                    </td>
                    <td className="py-3 pr-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {sub.percentage}%
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`font-medium ${
                          sub.statusLabel === 'Strong'
                            ? 'text-emerald-700'
                            : sub.statusLabel === 'Solid'
                            ? 'text-blue-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {sub.statusLabel}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleStartEditSubject(sub)}
                          className="p-1.5 rounded-md hover:bg-slate-100 text-slate-600 hover:text-slate-900 cursor-pointer"
                          aria-label={`Edit ${sub.name}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSubject(sub.id)}
                          className="p-1.5 rounded-md hover:bg-red-50 text-slate-500 hover:text-red-700 cursor-pointer"
                          aria-label={`Delete ${sub.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Charts: Subject Bar Chart & Multi-Term Trend */}
      {academicAnalysis.hasRecords && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Subject-Wise Percentage Breakdown ({activeAnalyzedTerm?.termLabel})
              </h3>
              <p className="text-xs text-slate-500">
                Blue bars mark strong subjects (≥80%); navy bars show solid performance; amber flags improvement targets.
              </p>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectChartData} margin={{ top: 8, right: 16, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#475569', fontSize: 11 }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={false}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    height={54}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    unit="%"
                  />
                  <Tooltip
                    formatter={(value) => [`${value ?? 0}%`, 'Percentage']}
                    labelFormatter={(_label, payload) =>
                      payload?.[0]?.payload?.fullName || ''
                    }
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderColor: '#e2e8f0',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#0f172a',
                    }}
                  />
                  <Bar dataKey="percentage" radius={[6, 6, 0, 0]} maxBarSize={44}>
                    {subjectChartData.map((entry, idx) => (
                      <Cell
                        key={`cell-${idx}`}
                        fill={
                          entry.percentage >= 80
                            ? '#2563eb'
                            : entry.percentage >= 65
                            ? '#0f172a'
                            : '#d97706'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Academic Performance Trend
                </h3>
                <p className="text-xs text-slate-500">
                  Progression across semesters or academic years.
                </p>
              </div>
              <span className="text-xs font-semibold text-blue-600 flex items-center gap-1 shrink-0">
                <TrendingUp className="w-3.5 h-3.5" />
                {academicAnalysis.trendDirection}
              </span>
            </div>

            {trendChartData.length < 2 ? (
              <div className="h-64 rounded-xl bg-slate-50 border border-slate-200 flex flex-col items-center justify-center p-6 text-center space-y-2">
                <p className="text-xs font-medium text-slate-700">
                  Only 1 term has marks recorded so far ({trendChartData[0]?.overall ?? 0}%).
                </p>
                <p className="text-xs text-slate-500 max-w-xs">
                  Add another semester or academic year to track multi-term improvement trends.
                </p>
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendChartData} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="term"
                      tick={{ fill: '#475569', fontSize: 11 }}
                      axisLine={{ stroke: '#cbd5e1' }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[40, 100]}
                      tick={{ fill: '#64748b', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      unit="%"
                    />
                    <Tooltip
                      formatter={(value) => [`${value ?? 0}%`, 'Overall']}
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#e2e8f0',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="overall"
                      name="Term Overall"
                      stroke="#2563eb"
                      strokeWidth={2.5}
                      fill="#2563eb"
                      fillOpacity={0.14}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Strongest vs Improvement + Career DNA Connection */}
      {academicAnalysis.hasRecords && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                  <Award className="w-4 h-4" />
                  <span>Strongest Subjects</span>
                </div>
                <ul className="space-y-2.5">
                  {academicAnalysis.strongestSubjects.map((sub) => (
                    <li
                      key={`${sub.termLabel}-${sub.id}`}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 truncate">
                          {sub.name}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {sub.termLabel} · {sub.domain}
                        </div>
                      </div>
                      <span className="text-xs font-bold font-mono tabular-nums text-emerald-700 shrink-0">
                        {sub.percentage}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-700">
                  <AlertCircle className="w-4 h-4" />
                  <span>Subjects Needing Improvement</span>
                </div>
                <ul className="space-y-2.5">
                  {academicAnalysis.improvementSubjects.map((sub) => (
                    <li
                      key={`${sub.termLabel}-${sub.id}`}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 truncate">
                          {sub.name}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {sub.termLabel} · {sub.domain}
                        </div>
                      </div>
                      <span className="text-xs font-bold font-mono tabular-nums text-amber-700 shrink-0">
                        {sub.percentage}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Connection to Career DNA & Recommendations */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-600">
                <Sparkles className="w-4 h-4" />
                <span>Career DNA &amp; Career Recommendation Connection</span>
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                Academic Preparation vs. Career Suitability
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Academic analysis stays separate from your 18-question Career Assessment. High marks
                show subject readiness, not automatic career suitability—so CareerPath AI gives
                academic domain alignment a modest <strong className="text-slate-900">8%</strong>{' '}
                supporting weight alongside your skills (32%), Career DNA traits (33%), interests
                (18%), and work environment (9%).
              </p>

              {academicAnalysis.strongestDomains.length > 0 && (
                <div className="grid sm:grid-cols-2 gap-3 pt-1">
                  {academicAnalysis.strongestDomains.slice(0, 4).map((dom) => (
                    <div
                      key={dom.domain}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                    >
                      <span className="text-xs font-medium text-slate-700 truncate">
                        {dom.domain}
                      </span>
                      <span className="text-xs font-bold font-mono tabular-nums text-blue-600 shrink-0">
                        {dom.average}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setRoute('career-dna')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white cursor-pointer"
              >
                <Dna className="w-3.5 h-3.5 text-blue-400" />
                Compare with Career DNA
              </button>
              <button
                type="button"
                onClick={() => setRoute('recommendations')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                View Updated Matches
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
