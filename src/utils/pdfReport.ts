import { jsPDF } from 'jspdf';
import { DIMENSION_LABELS } from '../data/careerCatalog';
import type {
  AcademicAnalysisSummary,
  CareerRecommendation,
  CourseItem,
  CourseProgress,
  DimensionKey,
  DimensionScores,
  RoadmapProgress,
  SkillGapAnalysis,
  UserProfile,
} from '../types/career';

interface CareerReportInput {
  profile: UserProfile;
  dimensionScores: DimensionScores;
  recommendations: CareerRecommendation[];
  skillGap: SkillGapAnalysis;
  roadmapProgress?: RoadmapProgress;
  recommendedCourses: CourseItem[];
  courseProgress: Record<string, CourseProgress>;
  isDemoMode: boolean;
}

export function generateCareerReportPDF(input: CareerReportInput): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 46;
  const maxWidth = pageWidth - margin * 2;
  let y = 52;

  const ensureSpace = (needed = 48) => {
    if (y + needed > pageHeight - 50) {
      doc.addPage();
      y = 52;
    }
  };

  const addSectionTitle = (title: string) => {
    ensureSpace(44);
    y += 10;
    doc.setFillColor(14, 21, 38);
    doc.roundedRect(margin, y - 14, maxWidth, 24, 4, 4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(96, 165, 250);
    doc.text(title.toUpperCase(), margin + 10, y + 2);
    y += 22;
    doc.setTextColor(30, 41, 59);
  };

  const addParagraph = (text: string, fontSize = 10, color: [number, number, number] = [30, 41, 59]) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxWidth);
    for (const line of lines) {
      ensureSpace(16);
      doc.text(line, margin, y);
      y += 14;
    }
  };

  // Header Banner
  doc.setFillColor(7, 11, 20);
  doc.rect(0, 0, pageWidth, 96, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(255, 255, 255);
  doc.text('CareerPath AI — Career Guidance Report', margin, 44);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  const subtitle = `Discover Your Potential. Build Your Future. · Generated ${new Date().toLocaleDateString()}${
    input.isDemoMode ? ' · DEMO PROFILE' : ''
  }`;
  doc.text(subtitle, margin, 66);

  y = 118;

  // 1. Personal Profile
  addSectionTitle('1. Personal & Academic Profile');
  addParagraph(`Name: ${input.profile.fullName}`);
  addParagraph(
    `Education: ${input.profile.educationLevel} · ${input.profile.degree} (${input.profile.specialization}) · Academic Record: ${input.profile.academicPerformance}`
  );
  addParagraph(`Preferred Work Environment: ${input.profile.preferredWorkEnvironment}`);
  addParagraph(`Technical Skills: ${input.profile.technicalSkills.join(', ') || 'None specified'}`);
  addParagraph(`Soft Skills & Interests: ${[...input.profile.softSkills, ...input.profile.interests].join(', ') || 'None specified'}`);
  if (input.profile.careerGoals) {
    addParagraph(`Career Goals: ${input.profile.careerGoals}`);
  }

  // 2. Assessment Summary
  addSectionTitle('2. Career DNA Trait Summary');
  const dims = Object.keys(input.dimensionScores) as DimensionKey[];
  for (let i = 0; i < dims.length; i += 2) {
    ensureSpace(18);
    const k1 = dims[i];
    const k2 = dims[i + 1];
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.text(`${DIMENSION_LABELS[k1]}: ${input.dimensionScores[k1]}/100`, margin, y);
    if (k2) {
      doc.text(`${DIMENSION_LABELS[k2]}: ${input.dimensionScores[k2]}/100`, margin + maxWidth / 2, y);
    }
    y += 16;
  }

  // 3. Top 5 Recommended Careers
  addSectionTitle('3. Top Five Recommended Careers (Explainable Alignment)');
  addParagraph(
    'Note: Scores reflect transparent weighted alignment across skills, Career DNA traits, TF-IDF interests, education, and optional academic domain fit—never statistical probabilities.',
    9,
    [100, 116, 139]
  );
  y += 4;

  input.recommendations.slice(0, 5).forEach((rec, idx) => {
    ensureSpace(64);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(`${idx + 1}. ${rec.career.title} (${rec.compatibilityScore}% Weighted Alignment)`, margin, y);
    y += 14;
    addParagraph(
      `Category: ${rec.career.category} · Skill Match: ${rec.breakdown.skillMatch}% · Trait Cosine: ${rec.breakdown.traitCosineSimilarity}% · Interest Match: ${rec.breakdown.tfidfInterestMatch}%`,
      9,
      [71, 85, 105]
    );
    addParagraph(rec.matchReasons[0] || rec.career.shortTagline, 9.5);
    y += 4;
  });

  // 4. Skill Gap Analysis
  addSectionTitle(`4. Skill Gap Analysis — ${input.skillGap.careerTitle}`);
  addParagraph(
    `Estimated Skill Readiness: ${input.skillGap.readinessPercent}% · Strengths: ${
      input.skillGap.strengths.join(', ') || 'Building core foundations'
    } · Priority Missing Skills: ${input.skillGap.missingSkills.join(', ') || 'None'}`
  );
  for (const action of input.skillGap.improvementActions) {
    addParagraph(`• ${action}`, 9.5);
  }

  // 5. Personalized Learning Roadmap
  const focusCareer = input.recommendations[0]?.career;
  if (focusCareer) {
    addSectionTitle(`5. Personalized Learning Roadmap — ${focusCareer.title}`);
    const completedSet = new Set(input.roadmapProgress?.completedMilestones ?? []);
    for (const step of focusCareer.roadmap) {
      const done = completedSet.has(step.id) ? '[COMPLETED]' : '[PENDING]';
      addParagraph(`${step.step}. ${step.title} (${step.duration}) ${done} — Deliverable: ${step.deliverable}`, 9.5);
    }
  }

  // 6. Recommended Courses
  addSectionTitle('6. Recommended Courses & Certifications');
  for (const course of input.recommendedCourses.slice(0, 6)) {
    const status = input.courseProgress[course.id]?.status;
    const statusLabel = status ? ` · Status: ${status.replace('_', ' ')}` : '';
    addParagraph(
      `• ${course.title} (${course.provider} · ${course.platform}) — ${course.difficulty}, ${course.duration}, ${course.pricing}${statusLabel}`,
      9.5
    );
  }

  const safeSlug = input.profile.fullName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  doc.save(`careerpath-ai-report-${safeSlug || 'profile'}.pdf`);
}

interface AcademicReportInput {
  studentName: string;
  analysis: AcademicAnalysisSummary;
  topRecommendations: CareerRecommendation[];
  isDemoMode: boolean;
}

export function generateAcademicReportPDF(input: AcademicReportInput): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 46;
  const maxWidth = pageWidth - margin * 2;
  let y = 52;

  const ensureSpace = (needed = 48) => {
    if (y + needed > pageHeight - 50) {
      doc.addPage();
      y = 52;
    }
  };

  const addSectionTitle = (title: string) => {
    ensureSpace(44);
    y += 10;
    doc.setFillColor(15, 23, 42);
    doc.roundedRect(margin, y - 14, maxWidth, 24, 4, 4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(96, 165, 250);
    doc.text(title.toUpperCase(), margin + 10, y + 2);
    y += 22;
    doc.setTextColor(30, 41, 59);
  };

  const addParagraph = (text: string, fontSize = 10, color: [number, number, number] = [30, 41, 59]) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxWidth);
    for (const line of lines) {
      ensureSpace(16);
      doc.text(line, margin, y);
      y += 14;
    }
  };

  // Navy Header
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 96, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.setTextColor(255, 255, 255);
  doc.text('CareerPath AI — Academic Performance Report', margin, 44);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `${input.studentName || 'Student'} · ${input.analysis.latestEducationLevel} · ${input.analysis.latestCourseName}${
      input.isDemoMode ? ' · DEMO DATA' : ''
    }`,
    margin,
    66
  );

  y = 118;

  // 1. Cumulative Summary
  addSectionTitle('1. Cumulative Academic Summary');
  addParagraph(
    `Terms Recorded: ${input.analysis.termCount} · Total Subjects: ${input.analysis.subjectCount} · Cumulative Total: ${input.analysis.cumulativeTotalObtained} / ${input.analysis.cumulativeTotalMaximum}`
  );
  addParagraph(
    `Overall Percentage: ${input.analysis.cumulativePercentage}% · Subject Average: ${input.analysis.cumulativeAverageSubjectScore}% · Indicative CGPA: ${input.analysis.indicativeCgpa10}/10 (${input.analysis.indicativeGpa4}/4.0)`
  );
  addParagraph(
    `Multi-Term Trend: ${input.analysis.trendDirection}${
      input.analysis.termCount >= 2
        ? ` (${input.analysis.trendDeltaPercent >= 0 ? '+' : ''}${input.analysis.trendDeltaPercent}% from first to latest term)`
        : ''
    }`
  );

  // 2. Strongest & Improvement Areas
  addSectionTitle('2. Strongest Subjects & Areas for Improvement');
  addParagraph('Strongest Subjects:', 10, [15, 23, 42]);
  for (const s of input.analysis.strongestSubjects) {
    addParagraph(
      `• ${s.name} (${s.termLabel}) — ${s.obtainedMarks}/${s.maxMarks} (${s.percentage}%) · Domain: ${s.domain}`,
      9.5
    );
  }
  y += 4;
  addParagraph('Subjects Requiring Improvement:', 10, [15, 23, 42]);
  for (const s of input.analysis.improvementSubjects) {
    addParagraph(
      `• ${s.name} (${s.termLabel}) — ${s.obtainedMarks}/${s.maxMarks} (${s.percentage}%) · ${s.deltaFromTermAverage >= 0 ? '+' : ''}${s.deltaFromTermAverage}% vs term average`,
      9.5
    );
  }

  // 3. Term-by-Term & Subject Breakdown
  for (const term of input.analysis.terms) {
    addSectionTitle(`3. ${term.termLabel} — ${term.courseName} (${term.overallPercentage}%)`);
    addParagraph(
      `Total: ${term.totalObtained}/${term.totalMaximum} · Average Subject Score: ${term.averageSubjectPercentage}% · Indicative CGPA: ${term.indicativeCgpa10}/10`,
      9.5,
      [71, 85, 105]
    );
    for (const sub of term.subjects) {
      const scoreText = sub.letterGrade
        ? `${sub.letterGrade} (~${sub.percentage}%)`
        : `${sub.obtainedMarks}/${sub.maxMarks} (${sub.percentage}%)`;
      addParagraph(`• ${sub.name} [${sub.domain}] — ${scoreText} · Status: ${sub.statusLabel}`, 9.5);
    }
  }

  // 4. Connection to Career DNA & Recommendations
  addSectionTitle('4. Academic Domain Insights & Career Alignment');
  addParagraph(
    'Academic performance reflects preparation in studied subjects and is kept separate from Career Assessment. CareerPath AI uses academic domains as one modest signal alongside your skills, interests, work preferences, and Career DNA traits—high marks alone do not dictate career suitability.',
    9,
    [100, 116, 139]
  );
  y += 4;
  for (const dom of input.analysis.strongestDomains.slice(0, 4)) {
    addParagraph(`• ${dom.domain}: ${dom.average}% average across ${dom.subjectCount} subject(s)`, 9.5);
  }
  if (input.topRecommendations.length > 0) {
    y += 4;
    addParagraph(
      `Current Top Aligned Career Paths: ${input.topRecommendations
        .slice(0, 3)
        .map((r) => `${r.career.title} (${r.compatibilityScore}%)`)
        .join(' · ')}`,
      9.5
    );
  }

  const safeSlug = (input.studentName || 'student')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  doc.save(`careerpath-ai-academic-report-${safeSlug || 'profile'}.pdf`);
}
