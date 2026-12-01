import * as XLSX from 'xlsx';
import type {
  AcademicAnalysisSummary,
  AcademicEducationLevel,
  AcademicSubject,
  AcademicTermRecord,
  AnalyzedSubject,
  AnalyzedTerm,
  CareerCategory,
  GradingSystem,
  SubjectDomain,
} from '../types/career.ts';

export const ACADEMIC_EDUCATION_LEVELS: AcademicEducationLevel[] = [
  'School (Class 9–12)',
  'Diploma / Polytechnic',
  'Undergraduate',
  'Postgraduate',
  'Fresh Graduate',
];

export const SUBJECT_DOMAINS: SubjectDomain[] = [
  'Quantitative & Mathematics',
  'Computing & Programming',
  'Engineering & Applied Tech',
  'Commerce, Finance & Economics',
  'Life Sciences & Healthcare',
  'Design, Media & Arts',
  'Communication & Humanities',
  'General / Interdisciplinary',
];

export interface GradingSystemOption {
  id: GradingSystem;
  label: string;
  shortLabel: string;
  defaultMax: number;
  description: string;
}

export const GRADING_SYSTEM_OPTIONS: GradingSystemOption[] = [
  {
    id: 'marks',
    label: 'Marks (Obtained / Max Marks)',
    shortLabel: 'Marks',
    defaultMax: 100,
    description: 'Standard marks out of 100, 50, 75, or any custom maximum marks.',
  },
  {
    id: 'percentage',
    label: 'Percentage (%)',
    shortLabel: 'Percentage',
    defaultMax: 100,
    description: 'Direct percentage scores per subject out of 100%.',
  },
  {
    id: 'cgpa10',
    label: '10-Point CGPA / SGPA',
    shortLabel: '10-Pt GPA',
    defaultMax: 10,
    description: 'Grade points on a 10.0 scale (converted transparently alongside raw GPA).',
  },
  {
    id: 'gpa4',
    label: '4-Point GPA',
    shortLabel: '4-Pt GPA',
    defaultMax: 4,
    description: 'US/International 4.0 GPA scale per subject or course.',
  },
  {
    id: 'letter',
    label: 'Letter Grades (O / A+ / A / B+ / B / C / P / F)',
    shortLabel: 'Letter Grade',
    defaultMax: 100,
    description: 'Letter grades mapped to standardized midpoint percentages.',
  },
];

export const LETTER_GRADE_SCALE: { grade: string; label: string; percentage: number }[] = [
  { grade: 'O', label: 'O · Outstanding (95%)', percentage: 95 },
  { grade: 'A+', label: 'A+ · Excellent (88%)', percentage: 88 },
  { grade: 'A', label: 'A · Very Good (78%)', percentage: 78 },
  { grade: 'B+', label: 'B+ · Good (68%)', percentage: 68 },
  { grade: 'B', label: 'B · Above Average (58%)', percentage: 58 },
  { grade: 'C', label: 'C · Average (50%)', percentage: 50 },
  { grade: 'P', label: 'P · Pass (42%)', percentage: 42 },
  { grade: 'F', label: 'F · Fail / Retake (25%)', percentage: 25 },
];

export interface StreamTemplate {
  id: string;
  label: string;
  educationLevel: AcademicEducationLevel;
  courseName: string;
  subjects: { name: string; maxMarks: number; domain: SubjectDomain }[];
}

export const ACADEMIC_STREAM_TEMPLATES: StreamTemplate[] = [
  {
    id: 'school-10',
    label: 'School Class 10 (Core)',
    educationLevel: 'School (Class 9–12)',
    courseName: 'Class 10 Secondary Board',
    subjects: [
      { name: 'Mathematics', maxMarks: 100, domain: 'Quantitative & Mathematics' },
      { name: 'Science', maxMarks: 100, domain: 'Engineering & Applied Tech' },
      { name: 'English Literature & Grammar', maxMarks: 100, domain: 'Communication & Humanities' },
      { name: 'Social Studies', maxMarks: 100, domain: 'Communication & Humanities' },
      { name: 'Computer Applications', maxMarks: 100, domain: 'Computing & Programming' },
    ],
  },
  {
    id: 'school-12-pcm',
    label: 'School Class 12 · Science (PCM)',
    educationLevel: 'School (Class 9–12)',
    courseName: 'Class 12 Science (PCM)',
    subjects: [
      { name: 'Mathematics', maxMarks: 100, domain: 'Quantitative & Mathematics' },
      { name: 'Physics', maxMarks: 100, domain: 'Engineering & Applied Tech' },
      { name: 'Chemistry', maxMarks: 100, domain: 'Life Sciences & Healthcare' },
      { name: 'Computer Science', maxMarks: 100, domain: 'Computing & Programming' },
      { name: 'English Core', maxMarks: 100, domain: 'Communication & Humanities' },
    ],
  },
  {
    id: 'school-12-commerce',
    label: 'School Class 12 · Commerce',
    educationLevel: 'School (Class 9–12)',
    courseName: 'Class 12 Commerce',
    subjects: [
      { name: 'Accountancy', maxMarks: 100, domain: 'Commerce, Finance & Economics' },
      { name: 'Business Studies', maxMarks: 100, domain: 'Commerce, Finance & Economics' },
      { name: 'Economics', maxMarks: 100, domain: 'Commerce, Finance & Economics' },
      { name: 'Applied Mathematics', maxMarks: 100, domain: 'Quantitative & Mathematics' },
      { name: 'English Core', maxMarks: 100, domain: 'Communication & Humanities' },
    ],
  },
  {
    id: 'school-12-humanities',
    label: 'School Class 12 · Humanities',
    educationLevel: 'School (Class 9–12)',
    courseName: 'Class 12 Humanities & Arts',
    subjects: [
      { name: 'Psychology', maxMarks: 100, domain: 'Communication & Humanities' },
      { name: 'Political Science', maxMarks: 100, domain: 'Communication & Humanities' },
      { name: 'Economics', maxMarks: 100, domain: 'Commerce, Finance & Economics' },
      { name: 'History', maxMarks: 100, domain: 'Communication & Humanities' },
      { name: 'Fine Arts / Design', maxMarks: 100, domain: 'Design, Media & Arts' },
    ],
  },
  {
    id: 'diploma-eng',
    label: 'Diploma / Polytechnic',
    educationLevel: 'Diploma / Polytechnic',
    courseName: 'Diploma in Computer & Electronics Engineering',
    subjects: [
      { name: 'Applied Mathematics', maxMarks: 100, domain: 'Quantitative & Mathematics' },
      { name: 'Programming in C & Python', maxMarks: 100, domain: 'Computing & Programming' },
      { name: 'Digital Electronics', maxMarks: 100, domain: 'Engineering & Applied Tech' },
      { name: 'Computer Networks', maxMarks: 100, domain: 'Computing & Programming' },
      { name: 'Communication Skills', maxMarks: 50, domain: 'Communication & Humanities' },
    ],
  },
  {
    id: 'ug-btech-cse',
    label: 'UG · B.Tech / B.Sc Computer Science',
    educationLevel: 'Undergraduate',
    courseName: 'B.Tech Computer Science & Engineering',
    subjects: [
      { name: 'Data Structures & Algorithms', maxMarks: 100, domain: 'Computing & Programming' },
      { name: 'Linear Algebra & Probability', maxMarks: 100, domain: 'Quantitative & Mathematics' },
      { name: 'Database Management Systems', maxMarks: 100, domain: 'Computing & Programming' },
      { name: 'Operating Systems', maxMarks: 100, domain: 'Computing & Programming' },
      { name: 'Technical Communication', maxMarks: 100, domain: 'Communication & Humanities' },
    ],
  },
  {
    id: 'ug-commerce',
    label: 'UG · B.Com / BBA Finance',
    educationLevel: 'Undergraduate',
    courseName: 'B.Com / BBA Finance & Analytics',
    subjects: [
      { name: 'Financial Accounting', maxMarks: 100, domain: 'Commerce, Finance & Economics' },
      { name: 'Corporate Finance', maxMarks: 100, domain: 'Commerce, Finance & Economics' },
      { name: 'Business Statistics', maxMarks: 100, domain: 'Quantitative & Mathematics' },
      { name: 'Micro & Macroeconomics', maxMarks: 100, domain: 'Commerce, Finance & Economics' },
      { name: 'Business Communication', maxMarks: 100, domain: 'Communication & Humanities' },
    ],
  },
  {
    id: 'ug-lifesci',
    label: 'UG · B.Sc Life Sciences / Biotech',
    educationLevel: 'Undergraduate',
    courseName: 'B.Sc Biotechnology & Life Sciences',
    subjects: [
      { name: 'Cell & Molecular Biology', maxMarks: 100, domain: 'Life Sciences & Healthcare' },
      { name: 'Biochemistry', maxMarks: 100, domain: 'Life Sciences & Healthcare' },
      { name: 'Biostatistics & Bioinformatics', maxMarks: 100, domain: 'Quantitative & Mathematics' },
      { name: 'Genetics & Immunology', maxMarks: 100, domain: 'Life Sciences & Healthcare' },
      { name: 'Scientific Writing', maxMarks: 100, domain: 'Communication & Humanities' },
    ],
  },
  {
    id: 'ug-design',
    label: 'UG · B.Des / Media & Design',
    educationLevel: 'Undergraduate',
    courseName: 'B.Des Interaction & Product Design',
    subjects: [
      { name: 'Visual Design & Typography', maxMarks: 100, domain: 'Design, Media & Arts' },
      { name: 'Human-Computer Interaction', maxMarks: 100, domain: 'Design, Media & Arts' },
      { name: 'Design Research & Ethnography', maxMarks: 100, domain: 'Communication & Humanities' },
      { name: 'Front-End Prototyping', maxMarks: 100, domain: 'Computing & Programming' },
    ],
  },
  {
    id: 'pg-mba',
    label: 'PG · MBA / Management',
    educationLevel: 'Postgraduate',
    courseName: 'MBA Strategy & Business Analytics',
    subjects: [
      { name: 'Quantitative Decision Modeling', maxMarks: 100, domain: 'Quantitative & Mathematics' },
      { name: 'Corporate Finance & Valuation', maxMarks: 100, domain: 'Commerce, Finance & Economics' },
      { name: 'Strategic Management', maxMarks: 100, domain: 'Commerce, Finance & Economics' },
      { name: 'Business Intelligence & SQL', maxMarks: 100, domain: 'Computing & Programming' },
      { name: 'Organizational Leadership', maxMarks: 100, domain: 'Communication & Humanities' },
    ],
  },
];

export function inferSubjectDomain(subjectName: string): SubjectDomain {
  const lower = subjectName.toLowerCase();
  if (
    /(math|calculus|algebra|statistic|probability|quantitative|discrete|geometry|trigonometry|numerical)/.test(
      lower
    )
  ) {
    return 'Quantitative & Mathematics';
  }
  if (
    /(python|java|c\+\+|programming|coding|algorithm|data structure|database|dbms|sql|software|operating system|network|machine learning|artificial intelligence|\bai\b|cloud|cyber|web|computer)/.test(
      lower
    )
  ) {
    return 'Computing & Programming';
  }
  if (
    /(physics|thermodynamic|mechanic|circuit|electronic|electrical|civil|cad|vlsi|robotics|control|engineering|workshop)/.test(
      lower
    )
  ) {
    return 'Engineering & Applied Tech';
  }
  if (
    /(account|finance|economic|commerce|business|marketing|management|tax|audit|banking|entrepreneur|strategy|valuation)/.test(
      lower
    )
  ) {
    return 'Commerce, Finance & Economics';
  }
  if (
    /(biology|biochem|chemistry|anatomy|physiology|genetics|biotech|pharma|clinical|microbiology|ecology|health|medical|botany|zoology)/.test(
      lower
    )
  ) {
    return 'Life Sciences & Healthcare';
  }
  if (
    /(design|ui|ux|graphic|typography|media|animation|fine art|architecture|illustration|hci|visual|film)/.test(
      lower
    )
  ) {
    return 'Design, Media & Arts';
  }
  if (
    /(english|literature|communication|history|psychology|sociology|political|geography|law|ethics|philosophy|hindi|language|writing)/.test(
      lower
    )
  ) {
    return 'Communication & Humanities';
  }
  return 'General / Interdisciplinary';
}

export function getDefaultMaxForSystem(system: GradingSystem): number {
  const opt = GRADING_SYSTEM_OPTIONS.find((g) => g.id === system);
  return opt?.defaultMax ?? 100;
}

export function letterToPercentage(grade: string): number | null {
  const clean = grade.trim().toUpperCase();
  const match = LETTER_GRADE_SCALE.find((item) => item.grade === clean);
  return match ? match.percentage : null;
}

export function validateSubjectEntry(
  name: string,
  maxMarks: number,
  obtainedMarks: number,
  gradingSystem: GradingSystem
): string | null {
  const cleanName = name.trim();
  if (!cleanName) {
    return 'Subject name is required.';
  }
  if (cleanName.length > 80) {
    return 'Subject name must be 80 characters or fewer.';
  }
  if (!Number.isFinite(maxMarks) || maxMarks <= 0) {
    return 'Maximum marks must be greater than 0.';
  }
  if (!Number.isFinite(obtainedMarks) || obtainedMarks < 0) {
    return 'Obtained marks cannot be negative.';
  }
  if (obtainedMarks > maxMarks) {
    return `Obtained marks (${obtainedMarks}) cannot exceed maximum marks (${maxMarks}).`;
  }
  if (gradingSystem === 'percentage' && maxMarks > 100) {
    return 'Percentage scheme maximum cannot exceed 100.';
  }
  if (gradingSystem === 'cgpa10' && maxMarks > 10) {
    return '10-point CGPA scheme maximum cannot exceed 10.';
  }
  if (gradingSystem === 'gpa4' && maxMarks > 4) {
    return '4-point GPA scheme maximum cannot exceed 4.';
  }
  return null;
}

function getStatusLabel(percentage: number): AnalyzedSubject['statusLabel'] {
  if (percentage >= 80) return 'Strong';
  if (percentage >= 65) return 'Solid';
  return 'Needs Improvement';
}

export function analyzeAcademicRecords(terms: AcademicTermRecord[]): AcademicAnalysisSummary {
  const sortedTerms = [...terms].sort((a, b) => a.termOrder - b.termOrder);

  if (sortedTerms.length === 0) {
    return {
      hasRecords: false,
      termCount: 0,
      subjectCount: 0,
      latestEducationLevel: 'Undergraduate',
      latestCourseName: 'Not specified',
      cumulativeTotalObtained: 0,
      cumulativeTotalMaximum: 0,
      cumulativePercentage: 0,
      cumulativeAverageSubjectScore: 0,
      indicativeCgpa10: 0,
      indicativeGpa4: 0,
      trendDirection: 'No Data',
      trendDeltaPercent: 0,
      terms: [],
      strongestSubjects: [],
      improvementSubjects: [],
      domainAverages: {},
      strongestDomains: [],
    };
  }

  const allSubjectsAnalyzed: AnalyzedSubject[] = [];
  let cumulativeTotalObtained = 0;
  let cumulativeTotalMaximum = 0;
  let cumulativeWeightedPercentSum = 0;
  let cumulativeWeightCount = 0;

  const analyzedTerms: AnalyzedTerm[] = sortedTerms.map((term) => {
    const rawPercents = term.subjects.map((sub) => {
      const safeMax = sub.maxMarks > 0 ? sub.maxMarks : 100;
      const clampedObtained = Math.min(safeMax, Math.max(0, sub.obtainedMarks));
      return {
        sub,
        pct: Math.round((clampedObtained / safeMax) * 1000) / 10,
        obtained: clampedObtained,
        max: safeMax,
      };
    });

    const totalObtained = Math.round(rawPercents.reduce((s, r) => s + r.obtained, 0) * 100) / 100;
    const totalMaximum = Math.round(rawPercents.reduce((s, r) => s + r.max, 0) * 100) / 100;

    const averageSubjectPercentage =
      rawPercents.length > 0
        ? Math.round((rawPercents.reduce((s, r) => s + r.pct, 0) / rawPercents.length) * 10) / 10
        : 0;

    const overallPercentage =
      totalMaximum > 0
        ? Math.round((totalObtained / totalMaximum) * 1000) / 10
        : averageSubjectPercentage;

    cumulativeTotalObtained += totalObtained;
    cumulativeTotalMaximum += totalMaximum;
    cumulativeWeightedPercentSum += overallPercentage * Math.max(1, rawPercents.length);
    cumulativeWeightCount += Math.max(1, rawPercents.length);

    const analyzedSubjects: AnalyzedSubject[] = rawPercents.map((item) => {
      const entry: AnalyzedSubject = {
        ...item.sub,
        obtainedMarks: item.obtained,
        maxMarks: item.max,
        percentage: item.pct,
        statusLabel: getStatusLabel(item.pct),
        deltaFromTermAverage: Math.round((item.pct - averageSubjectPercentage) * 10) / 10,
        termLabel: term.termLabel,
      };
      allSubjectsAnalyzed.push(entry);
      return entry;
    });

    const sortedDesc = [...analyzedSubjects].sort((a, b) => b.percentage - a.percentage);
    const strongestSubjects = sortedDesc.slice(0, 3);
    const improvementSubjects = [...analyzedSubjects]
      .filter((s) => s.percentage < 72 || s.deltaFromTermAverage < -4)
      .sort((a, b) => a.percentage - b.percentage)
      .slice(0, 3);

    return {
      termId: term.termId,
      termLabel: term.termLabel,
      termOrder: term.termOrder,
      educationLevel: term.educationLevel,
      courseName: term.courseName,
      gradingSystem: term.gradingSystem,
      totalObtained,
      totalMaximum,
      overallPercentage,
      averageSubjectPercentage,
      indicativeCgpa10: Math.round((overallPercentage / 9.5) * 100) / 100 > 10
        ? 10
        : Math.round((overallPercentage / 10) * 100) / 100,
      indicativeGpa4: Math.round((overallPercentage / 25) * 100) / 100,
      subjects: analyzedSubjects,
      strongestSubjects,
      improvementSubjects:
        improvementSubjects.length > 0
          ? improvementSubjects
          : [...analyzedSubjects].sort((a, b) => a.percentage - b.percentage).slice(0, 2),
    };
  });

  const nonEmptyTerms = analyzedTerms.filter((t) => t.subjects.length > 0);
  const cumulativePercentage =
    cumulativeTotalMaximum > 0
      ? Math.round((cumulativeTotalObtained / cumulativeTotalMaximum) * 1000) / 10
      : cumulativeWeightCount > 0
      ? Math.round((cumulativeWeightedPercentSum / cumulativeWeightCount) * 10) / 10
      : 0;

  const cumulativeAverageSubjectScore =
    allSubjectsAnalyzed.length > 0
      ? Math.round(
          (allSubjectsAnalyzed.reduce((sum, s) => sum + s.percentage, 0) /
            allSubjectsAnalyzed.length) *
            10
        ) / 10
      : 0;

  let trendDirection: AcademicAnalysisSummary['trendDirection'] = 'Single Term';
  let trendDeltaPercent = 0;
  if (nonEmptyTerms.length >= 2) {
    const first = nonEmptyTerms[0].overallPercentage;
    const latest = nonEmptyTerms[nonEmptyTerms.length - 1].overallPercentage;
    trendDeltaPercent = Math.round((latest - first) * 10) / 10;
    if (trendDeltaPercent >= 2) trendDirection = 'Improving';
    else if (trendDeltaPercent <= -2) trendDirection = 'Needs Attention';
    else trendDirection = 'Steady';
  } else if (nonEmptyTerms.length === 0) {
    trendDirection = 'No Data';
  }

  // Domain averages across all subjects
  const domainBuckets = new Map<SubjectDomain, number[]>();
  for (const sub of allSubjectsAnalyzed) {
    const list = domainBuckets.get(sub.domain) ?? [];
    list.push(sub.percentage);
    domainBuckets.set(sub.domain, list);
  }

  const domainAverages: Partial<Record<SubjectDomain, number>> = {};
  const strongestDomains: { domain: SubjectDomain; average: number; subjectCount: number }[] = [];
  for (const [domain, scores] of domainBuckets.entries()) {
    const avg = Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;
    domainAverages[domain] = avg;
    strongestDomains.push({ domain, average: avg, subjectCount: scores.length });
  }
  strongestDomains.sort((a, b) => b.average - a.average);

  const strongestSubjects = [...allSubjectsAnalyzed]
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 4);

  const weakFiltered = [...allSubjectsAnalyzed]
    .filter((s) => s.percentage < 72 || s.deltaFromTermAverage < -4)
    .sort((a, b) => a.percentage - b.percentage);

  const improvementSubjects =
    weakFiltered.length > 0
      ? weakFiltered.slice(0, 4)
      : [...allSubjectsAnalyzed].sort((a, b) => a.percentage - b.percentage).slice(0, 2);

  const latestTerm = sortedTerms[sortedTerms.length - 1];

  return {
    hasRecords: allSubjectsAnalyzed.length > 0,
    termCount: sortedTerms.length,
    subjectCount: allSubjectsAnalyzed.length,
    latestEducationLevel: latestTerm.educationLevel,
    latestCourseName: latestTerm.courseName,
    cumulativeTotalObtained: Math.round(cumulativeTotalObtained * 100) / 100,
    cumulativeTotalMaximum: Math.round(cumulativeTotalMaximum * 100) / 100,
    cumulativePercentage,
    cumulativeAverageSubjectScore,
    indicativeCgpa10: Math.round((cumulativePercentage / 10) * 100) / 100,
    indicativeGpa4: Math.round((cumulativePercentage / 25) * 100) / 100,
    trendDirection,
    trendDeltaPercent,
    terms: analyzedTerms,
    strongestSubjects,
    improvementSubjects,
    domainAverages,
    strongestDomains,
  };
}

export async function parseMarksheetFile(
  file: File,
  gradingSystem: GradingSystem
): Promise<{ subjects: AcademicSubject[]; errors: string[]; skippedRows: number }> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    return {
      subjects: [],
      errors: ['The uploaded file does not contain any readable worksheet.'],
      skippedRows: 0,
    };
  }

  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });

  if (!rows || rows.length === 0) {
    return {
      subjects: [],
      errors: ['No rows found in the uploaded marksheet. Expected columns: Subject, Max Marks, Obtained Marks.'],
      skippedRows: 0,
    };
  }

  const pickField = (row: Record<string, unknown>, candidates: string[]): unknown => {
    const entries = Object.entries(row);
    for (const candidate of candidates) {
      const found = entries.find(([key]) =>
        key.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().includes(candidate)
      );
      if (found && String(found[1]).trim() !== '') return found[1];
    }
    return '';
  };

  const parsed: AcademicSubject[] = [];
  const errors: string[] = [];
  let skippedRows = 0;

  rows.slice(0, 25).forEach((row, index) => {
    const rowNum = index + 2;
    const rawName = String(
      pickField(row, ['subject', 'course', 'paper', 'module', 'title', 'name']) || ''
    ).trim();
    const rawMax = pickField(row, ['max', 'maximum', 'total', 'out of']);
    const rawObtained = pickField(row, ['obtained', 'scored', 'marks', 'score', 'gpa', 'cgpa', 'percentage']);
    const rawGrade = String(pickField(row, ['grade', 'letter']) || '').trim();
    const rawDomain = String(pickField(row, ['domain', 'stream', 'category']) || '').trim();

    if (!rawName) {
      skippedRows += 1;
      errors.push(`Row ${rowNum}: Missing subject name.`);
      return;
    }

    const defaultMax = getDefaultMaxForSystem(gradingSystem);
    let maxMarks = rawMax !== '' ? Number(rawMax) : defaultMax;
    let obtainedMarks = rawObtained !== '' ? Number(rawObtained) : NaN;
    let letterGrade: string | undefined;

    if (gradingSystem === 'letter' && rawGrade) {
      const mappedPct = letterToPercentage(rawGrade);
      if (mappedPct === null) {
        skippedRows += 1;
        errors.push(`Row ${rowNum} (${rawName}): Unrecognized letter grade "${rawGrade}".`);
        return;
      }
      letterGrade = rawGrade.toUpperCase();
      maxMarks = 100;
      obtainedMarks = mappedPct;
    }

    if (Number.isNaN(maxMarks) || Number.isNaN(obtainedMarks)) {
      skippedRows += 1;
      errors.push(`Row ${rowNum} (${rawName}): Missing numeric marks.`);
      return;
    }

    const err = validateSubjectEntry(rawName, maxMarks, obtainedMarks, gradingSystem);
    if (err) {
      skippedRows += 1;
      errors.push(`Row ${rowNum} (${rawName}): ${err}`);
      return;
    }

    const matchedDomain = SUBJECT_DOMAINS.find(
      (d) => d.toLowerCase() === rawDomain.toLowerCase()
    );

    parsed.push({
      id: `sub-${Date.now()}-${index}`,
      name: rawName.slice(0, 80),
      maxMarks: Math.round(maxMarks * 100) / 100,
      obtainedMarks: Math.round(obtainedMarks * 100) / 100,
      ...(letterGrade ? { letterGrade } : {}),
      domain: matchedDomain ?? inferSubjectDomain(rawName),
    });
  });

  return { subjects: parsed, errors, skippedRows };
}

export function generateSampleMarksheetCsv(gradingSystem: GradingSystem): string {
  if (gradingSystem === 'cgpa10') {
    return [
      'Subject,Max Marks,Obtained Marks,Domain',
      'Mathematics,10,9.0,Quantitative & Mathematics',
      'Programming & Data Structures,10,9.2,Computing & Programming',
      'Database Systems,10,8.4,Computing & Programming',
      'Technical Communication,10,8.1,Communication & Humanities',
    ].join('\n');
  }
  if (gradingSystem === 'gpa4') {
    return [
      'Subject,Max Marks,Obtained Marks,Domain',
      'Statistics & Probability,4,3.7,Quantitative & Mathematics',
      'Software Engineering,4,3.8,Computing & Programming',
      'Financial Accounting,4,3.2,Commerce, Finance & Economics',
      'Communication & Writing,4,3.5,Communication & Humanities',
    ].join('\n');
  }
  if (gradingSystem === 'letter') {
    return [
      'Subject,Letter Grade,Domain',
      'Applied Mathematics,A+,Quantitative & Mathematics',
      'Python Programming,O,Computing & Programming',
      'Economics,B+,Commerce, Finance & Economics',
      'Communication Skills,A,Communication & Humanities',
    ].join('\n');
  }
  return [
    'Subject,Max Marks,Obtained Marks,Domain',
    'Mathematics,100,88,Quantitative & Mathematics',
    'Computer Science,100,92,Computing & Programming',
    'Physics,100,79,Engineering & Applied Tech',
    'English Communication,100,84,Communication & Humanities',
    'Economics,100,61,Commerce, Finance & Economics',
  ].join('\n');
}

export function getCareerCategoryRelevantDomains(category: CareerCategory): SubjectDomain[] {
  switch (category) {
    case 'Artificial Intelligence':
    case 'Data Science':
      return ['Computing & Programming', 'Quantitative & Mathematics'];
    case 'Software Development':
    case 'Cybersecurity':
    case 'Cloud Computing':
      return ['Computing & Programming', 'Engineering & Applied Tech', 'Quantitative & Mathematics'];
    case 'Business Analytics':
    case 'Finance':
    case 'Entrepreneurship':
      return ['Commerce, Finance & Economics', 'Quantitative & Mathematics', 'Communication & Humanities'];
    case 'Design':
      return ['Design, Media & Arts', 'Communication & Humanities', 'Computing & Programming'];
    case 'Healthcare Technology':
      return ['Life Sciences & Healthcare', 'Computing & Programming', 'Quantitative & Mathematics'];
    default:
      return ['General / Interdisciplinary'];
  }
}
