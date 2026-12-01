export type DimensionKey =
  | 'technical'
  | 'analytical'
  | 'creativity'
  | 'communication'
  | 'leadership'
  | 'problemSolving'
  | 'teamwork'
  | 'business'
  | 'autonomy';

export type DimensionScores = Record<DimensionKey, number>;

export type CareerCategory =
  | 'Artificial Intelligence'
  | 'Data Science'
  | 'Software Development'
  | 'Cybersecurity'
  | 'Cloud Computing'
  | 'Business Analytics'
  | 'Finance'
  | 'Entrepreneurship'
  | 'Design'
  | 'Healthcare Technology';

export type WorkEnvironment =
  | 'Remote-First Engineering'
  | 'Hybrid Product Team'
  | 'Research & Academic Lab'
  | 'Fast-Paced Startup'
  | 'Enterprise & Consulting';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  ageRange: string;
  educationLevel: string;
  degree: string;
  specialization: string;
  academicPerformance: string;
  technicalSkills: string[];
  softSkills: string[];
  interests: string[];
  hobbies: string[];
  careerGoals: string;
  preferredWorkEnvironment: WorkEnvironment | string;
  consentAccepted: boolean;
  updatedAt?: string;
}

export interface AssessmentQuestion {
  id: string;
  dimension: DimensionKey;
  dimensionLabel: string;
  prompt: string;
  helperText: string;
}

export interface AssessmentRecord {
  uid: string;
  assessmentId: string;
  answers: Record<string, number>;
  dimensionScores: DimensionScores;
  topCareerId: string;
  topScore: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface LearningMilestone {
  id: string;
  step: number;
  title: string;
  duration: string;
  focus: string;
  deliverable: string;
  topics: string[];
}

export interface CareerSkillRequirement {
  name: string;
  targetLevel: number; // 1 to 5 scale
  importance: 'Core' | 'Important' | 'Bonus';
}

export interface CareerDefinition {
  id: string;
  title: string;
  category: CareerCategory;
  shortTagline: string;
  description: string;
  educationRequirements: string[];
  preferredDegrees: string[];
  preferredEnvironments: WorkEnvironment[];
  requiredSkills: CareerSkillRequirement[];
  targetDimensions: DimensionScores;
  interestKeywords: string[];
  growthOpportunities: string[];
  indicativeSalaryIndia: string;
  indicativeSalaryGlobal: string;
  demandOutlook: string;
  roadmap: LearningMilestone[];
}

export interface MatchScoreBreakdown {
  skillMatch: number;
  traitCosineSimilarity: number;
  tfidfInterestMatch: number;
  educationEnvironmentFit: number;
  academicFit?: number;
}

export interface CareerRecommendation {
  career: CareerDefinition;
  compatibilityScore: number;
  breakdown: MatchScoreBreakdown;
  matchedSkills: string[];
  missingSkills: string[];
  matchReasons: string[];
  engineLabel: string;
}

export interface SkillGapItem {
  skill: string;
  importance: 'Core' | 'Important' | 'Bonus';
  currentLevel: number;
  requiredLevel: number;
  gap: number;
  recommendation: string;
}

export interface SkillGapAnalysis {
  careerId: string;
  careerTitle: string;
  readinessPercent: number;
  strengths: string[];
  missingSkills: string[];
  items: SkillGapItem[];
  improvementActions: string[];
}

export interface RoadmapProgress {
  uid: string;
  careerId: string;
  careerTitle: string;
  completedMilestones: string[];
  totalMilestones: number;
  updatedAt?: string;
}

export interface CourseItem {
  id: string;
  title: string;
  provider: string;
  platform: string;
  pricing: 'Free' | 'Paid' | 'Free Audit / Paid Certificate' | 'Certification';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  categories: CareerCategory[];
  skillsCovered: string[];
  url: string;
  description: string;
}

export interface CourseProgress {
  uid: string;
  courseId: string;
  status: 'saved' | 'in_progress' | 'completed';
  progressPercent: number;
  updatedAt?: string;
}

export interface ChatMessage {
  id: string;
  uid: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface CareerInsightSkill {
  skill: string;
  demandIndex: number;
  yoyGrowth: string;
  category: string;
}

export type AcademicEducationLevel =
  | 'School (Class 9–12)'
  | 'Diploma / Polytechnic'
  | 'Undergraduate'
  | 'Postgraduate'
  | 'Fresh Graduate';

export type GradingSystem = 'marks' | 'percentage' | 'cgpa10' | 'gpa4' | 'letter';

export type SubjectDomain =
  | 'Quantitative & Mathematics'
  | 'Computing & Programming'
  | 'Engineering & Applied Tech'
  | 'Commerce, Finance & Economics'
  | 'Life Sciences & Healthcare'
  | 'Design, Media & Arts'
  | 'Communication & Humanities'
  | 'General / Interdisciplinary';

export interface AcademicSubject {
  id: string;
  name: string;
  maxMarks: number;
  obtainedMarks: number;
  letterGrade?: string;
  credits?: number;
  domain: SubjectDomain;
}

export interface AcademicTermRecord {
  uid: string;
  termId: string;
  educationLevel: AcademicEducationLevel | string;
  courseName: string;
  termLabel: string;
  termOrder: number;
  gradingSystem: GradingSystem;
  subjects: AcademicSubject[];
  updatedAt?: string;
}

export interface AnalyzedSubject extends AcademicSubject {
  percentage: number;
  statusLabel: 'Strong' | 'Solid' | 'Needs Improvement';
  deltaFromTermAverage: number;
  termLabel: string;
}

export interface AnalyzedTerm {
  termId: string;
  termLabel: string;
  termOrder: number;
  educationLevel: string;
  courseName: string;
  gradingSystem: GradingSystem;
  totalObtained: number;
  totalMaximum: number;
  overallPercentage: number;
  averageSubjectPercentage: number;
  indicativeCgpa10: number;
  indicativeGpa4: number;
  subjects: AnalyzedSubject[];
  strongestSubjects: AnalyzedSubject[];
  improvementSubjects: AnalyzedSubject[];
}

export interface AcademicAnalysisSummary {
  hasRecords: boolean;
  termCount: number;
  subjectCount: number;
  latestEducationLevel: string;
  latestCourseName: string;
  cumulativeTotalObtained: number;
  cumulativeTotalMaximum: number;
  cumulativePercentage: number;
  cumulativeAverageSubjectScore: number;
  indicativeCgpa10: number;
  indicativeGpa4: number;
  trendDirection: 'Improving' | 'Steady' | 'Needs Attention' | 'Single Term' | 'No Data';
  trendDeltaPercent: number;
  terms: AnalyzedTerm[];
  strongestSubjects: AnalyzedSubject[];
  improvementSubjects: AnalyzedSubject[];
  domainAverages: Partial<Record<SubjectDomain, number>>;
  strongestDomains: { domain: SubjectDomain; average: number; subjectCount: number }[];
}

export type AppRoute =
  | 'landing'
  | 'auth'
  | 'onboarding'
  | 'assessment'
  | 'academics'
  | 'career-dna'
  | 'recommendations'
  | 'skill-gap'
  | 'roadmap'
  | 'counselor'
  | 'courses'
  | 'insights'
  | 'progress'
  | 'report';
