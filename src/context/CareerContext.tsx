import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  CAREER_CATALOG,
  COURSE_CATALOG,
  DEMO_ACADEMIC_TERMS,
  DEMO_ASSESSMENT_ANSWERS,
  DEMO_DIMENSION_SCORES,
  DEMO_USER_PROFILE,
} from '../data/careerCatalog';
import {
  auth,
  clearChatMessages,
  deleteAcademicTerm,
  ensureUserAccount,
  loadAcademicTerms,
  loadAllCourseProgress,
  loadAllRoadmapProgress,
  loadAssessments,
  loadChatMessages,
  loadUserProfile,
  saveAcademicTerm,
  saveAssessmentRecord,
  saveChatMessage,
  saveCourseProgress,
  saveRoadmapProgress,
  saveUserProfile,
  signInWithGoogle,
  signOutUser,
} from '../lib/firebase';
import { analyzeAcademicRecords } from '../ml/academicAnalyzer';
import {
  analyzeSkillGap,
  computeDimensionScores,
  generateCareerRecommendations,
} from '../ml/careerEngine';
import type {
  AcademicAnalysisSummary,
  AcademicTermRecord,
  AppRoute,
  CareerRecommendation,
  ChatMessage,
  CourseProgress,
  DimensionScores,
  RoadmapProgress,
  SkillGapAnalysis,
  UserProfile,
} from '../types/career';

interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface CareerContextValue {
  route: AppRoute;
  setRoute: (route: AppRoute) => void;
  firebaseUser: User | null;
  authLoading: boolean;
  dataLoading: boolean;
  isDemoMode: boolean;
  onboardingComplete: boolean;
  assessmentCompleted: boolean;
  profile: UserProfile;
  answers: Record<string, number>;
  dimensionScores: DimensionScores;
  recommendations: CareerRecommendation[];
  recommendationsLoading: boolean;
  selectedCareerId: string;
  setSelectedCareerId: (careerId: string) => void;
  selectedSkillGap: SkillGapAnalysis;
  roadmapProgressMap: Record<string, RoadmapProgress>;
  courseProgressMap: Record<string, CourseProgress>;
  chatMessages: ChatMessage[];
  chatLoading: boolean;
  chatError: string | null;
  geminiConfigured: boolean | null;
  academicTerms: AcademicTermRecord[];
  academicAnalysis: AcademicAnalysisSummary;
  toast: ToastMessage | null;
  dismissToast: () => void;
  notify: (type: ToastMessage['type'], text: string) => void;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  enterDemoMode: (targetRoute?: AppRoute) => void;
  saveProfileData: (nextProfile: UserProfile) => Promise<void>;
  submitAssessmentAnswers: (nextAnswers: Record<string, number>) => Promise<void>;
  saveAcademicTermRecord: (term: AcademicTermRecord) => Promise<void>;
  deleteAcademicTermRecord: (termId: string) => Promise<void>;
  toggleRoadmapMilestone: (careerId: string, milestoneId: string) => Promise<void>;
  updateCourseTracking: (
    courseId: string,
    status: CourseProgress['status'],
    progressPercent: number
  ) => Promise<void>;
  sendCounselorMessage: (text: string) => Promise<void>;
  resetCounselorChat: () => Promise<void>;
}

const CareerContext = createContext<CareerContextValue | null>(null);

const EMPTY_PROFILE: UserProfile = {
  uid: '',
  fullName: '',
  email: '',
  ageRange: '18–22',
  educationLevel: 'Undergraduate (B.Tech / B.E.)',
  degree: 'B.Tech',
  specialization: 'Computer Science & Engineering',
  academicPerformance: '',
  technicalSkills: [],
  softSkills: [],
  interests: [],
  hobbies: [],
  careerGoals: '',
  preferredWorkEnvironment: 'Hybrid Product Team',
  consentAccepted: false,
};

const DEFAULT_DIMENSIONS: DimensionScores = {
  technical: 70,
  analytical: 70,
  creativity: 70,
  communication: 70,
  leadership: 70,
  problemSolving: 70,
  teamwork: 70,
  business: 70,
  autonomy: 70,
};

export function CareerProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<AppRoute>('landing');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(true);

  const [onboardingComplete, setOnboardingComplete] = useState(true);
  const [assessmentCompleted, setAssessmentCompleted] = useState(true);

  const [profile, setProfile] = useState<UserProfile>(DEMO_USER_PROFILE);
  const [answers, setAnswers] = useState<Record<string, number>>(DEMO_ASSESSMENT_ANSWERS);
  const [dimensionScores, setDimensionScores] = useState<DimensionScores>(DEMO_DIMENSION_SCORES);
  const [academicTerms, setAcademicTerms] = useState<AcademicTermRecord[]>(DEMO_ACADEMIC_TERMS);

  const academicAnalysis = useMemo(() => analyzeAcademicRecords(academicTerms), [academicTerms]);

  const [recommendations, setRecommendations] = useState<CareerRecommendation[]>(() =>
    generateCareerRecommendations(
      DEMO_USER_PROFILE,
      DEMO_DIMENSION_SCORES,
      analyzeAcademicRecords(DEMO_ACADEMIC_TERMS)
    )
  );
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);
  const [selectedCareerId, setSelectedCareerId] = useState<string>('ai-ml-engineer');

  const [roadmapProgressMap, setRoadmapProgressMap] = useState<Record<string, RoadmapProgress>>({
    'ai-ml-engineer': {
      uid: DEMO_USER_PROFILE.uid,
      careerId: 'ai-ml-engineer',
      careerTitle: 'AI / Machine Learning Engineer',
      completedMilestones: ['ai-1', 'ai-2'],
      totalMilestones: 9,
    },
  });

  const [courseProgressMap, setCourseProgressMap] = useState<Record<string, CourseProgress>>({
    'c-cs50p': {
      uid: DEMO_USER_PROFILE.uid,
      courseId: 'c-cs50p',
      status: 'completed',
      progressPercent: 100,
    },
    'c-ml-spec': {
      uid: DEMO_USER_PROFILE.uid,
      courseId: 'c-ml-spec',
      status: 'in_progress',
      progressPercent: 45,
    },
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback((type: ToastMessage['type'], text: string) => {
    setToast({ id: Date.now(), type, text });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Check server health / Gemini availability
  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        if (typeof data?.geminiConfigured === 'boolean') {
          setGeminiConfigured(data.geminiConfigured);
        }
      })
      .catch(() => {
        setGeminiConfigured(null);
      });
  }, []);

  const fetchServerRecommendations = useCallback(
    async (prof: UserProfile, dims: DimensionScores, summary?: AcademicAnalysisSummary) => {
      setRecommendationsLoading(true);
      try {
        const res = await fetch('/api/ml/recommend', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            profile: prof,
            dimensionScores: dims,
            academicSummary: summary?.hasRecords ? summary : undefined,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data?.recommendations) && data.recommendations.length > 0) {
            setRecommendations(data.recommendations);
            setSelectedCareerId((prev) =>
              data.recommendations.some((r: CareerRecommendation) => r.career.id === prev)
                ? prev
                : data.recommendations[0].career.id
            );
            return;
          }
        }
        const local = generateCareerRecommendations(prof, dims, summary);
        setRecommendations(local);
      } catch {
        const local = generateCareerRecommendations(prof, dims, summary);
        setRecommendations(local);
      } finally {
        setRecommendationsLoading(false);
      }
    },
    []
  );

  // Sync Firebase auth user
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        setIsDemoMode(false);
        setDataLoading(true);
        try {
          const isOnboarded = await ensureUserAccount(user, false);
          const [
            loadedProfile,
            loadedAssessments,
            loadedRoadmaps,
            loadedCourses,
            loadedChat,
            loadedAcademics,
          ] = await Promise.all([
            loadUserProfile(user.uid),
            loadAssessments(user.uid),
            loadAllRoadmapProgress(user.uid),
            loadAllCourseProgress(user.uid),
            loadChatMessages(user.uid),
            loadAcademicTerms(user.uid),
          ]);

          setAcademicTerms(loadedAcademics);
          const loadedAcademicSummary = analyzeAcademicRecords(loadedAcademics);

          if (loadedProfile) {
            setProfile(loadedProfile);
            setOnboardingComplete(true);
          } else {
            setProfile({
              ...EMPTY_PROFILE,
              uid: user.uid,
              fullName: user.displayName || '',
              email: user.email || '',
            });
            setOnboardingComplete(isOnboarded);
          }

          if (loadedAssessments.length > 0) {
            const latest = loadedAssessments[0];
            setAnswers(latest.answers);
            setDimensionScores(latest.dimensionScores);
            setAssessmentCompleted(true);
            await fetchServerRecommendations(
              loadedProfile || { ...EMPTY_PROFILE, uid: user.uid, email: user.email || '' },
              latest.dimensionScores,
              loadedAcademicSummary
            );
          } else {
            setAnswers({});
            setDimensionScores(DEFAULT_DIMENSIONS);
            setAssessmentCompleted(false);
            await fetchServerRecommendations(
              loadedProfile || { ...EMPTY_PROFILE, uid: user.uid, email: user.email || '' },
              DEFAULT_DIMENSIONS,
              loadedAcademicSummary
            );
          }

          setRoadmapProgressMap(loadedRoadmaps);
          setCourseProgressMap(loadedCourses);
          setChatMessages(loadedChat);
        } catch (err) {
          console.error('Error hydrating user workspace:', err);
          notify('error', 'Signed in, but some cloud records could not be loaded.');
        } finally {
          setDataLoading(false);
          setAuthLoading(false);
        }
      } else {
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, [fetchServerRecommendations, notify]);

  const loginWithGoogle = useCallback(async () => {
    try {
      const user = await signInWithGoogle();
      setIsDemoMode(false);
      notify('success', `Signed in as ${user.displayName || user.email}.`);
      const existingProfile = await loadUserProfile(user.uid);
      if (existingProfile) {
        setRoute('progress');
      } else {
        setRoute('onboarding');
      }
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Sign-in was cancelled or blocked.';
      if (!msg.includes('popup-closed-by-user')) {
        notify('error', `Google sign-in failed: ${msg}`);
      }
    }
  }, [notify]);

  const enterDemoMode = useCallback(
    (targetRoute: AppRoute = 'recommendations') => {
      setIsDemoMode(true);
      setProfile(DEMO_USER_PROFILE);
      setAnswers(DEMO_ASSESSMENT_ANSWERS);
      setDimensionScores(DEMO_DIMENSION_SCORES);
      setAcademicTerms(DEMO_ACADEMIC_TERMS);
      setOnboardingComplete(true);
      setAssessmentCompleted(true);
      setRecommendations(
        generateCareerRecommendations(
          DEMO_USER_PROFILE,
          DEMO_DIMENSION_SCORES,
          analyzeAcademicRecords(DEMO_ACADEMIC_TERMS)
        )
      );
      setSelectedCareerId('ai-ml-engineer');
      setRoadmapProgressMap({
        'ai-ml-engineer': {
          uid: DEMO_USER_PROFILE.uid,
          careerId: 'ai-ml-engineer',
          careerTitle: 'AI / Machine Learning Engineer',
          completedMilestones: ['ai-1', 'ai-2'],
          totalMilestones: 9,
        },
      });
      setCourseProgressMap({
        'c-cs50p': {
          uid: DEMO_USER_PROFILE.uid,
          courseId: 'c-cs50p',
          status: 'completed',
          progressPercent: 100,
        },
        'c-ml-spec': {
          uid: DEMO_USER_PROFILE.uid,
          courseId: 'c-ml-spec',
          status: 'in_progress',
          progressPercent: 45,
        },
      });
      setRoute(targetRoute);
      notify('info', 'Demo Mode active with a sample B.Tech CSE student profile.');
    },
    [notify]
  );

  const logout = useCallback(async () => {
    try {
      await signOutUser();
      enterDemoMode('landing');
      notify('info', 'Signed out cleanly.');
    } catch {
      notify('error', 'Failed to sign out.');
    }
  }, [enterDemoMode, notify]);

  const saveProfileData = useCallback(
    async (nextProfile: UserProfile) => {
      const uid = firebaseUser?.uid || DEMO_USER_PROFILE.uid;
      const merged: UserProfile = {
        ...nextProfile,
        uid,
        email: nextProfile.email || firebaseUser?.email || DEMO_USER_PROFILE.email,
      };
      setProfile(merged);
      setOnboardingComplete(true);
      await fetchServerRecommendations(merged, dimensionScores, academicAnalysis);

      if (firebaseUser && !isDemoMode) {
        await saveUserProfile(firebaseUser.uid, merged);
        notify('success', 'Profile saved to your cloud workspace.');
      } else {
        notify('success', 'Profile updated in Demo Mode session.');
      }
    },
    [academicAnalysis, dimensionScores, fetchServerRecommendations, firebaseUser, isDemoMode, notify]
  );

  const submitAssessmentAnswers = useCallback(
    async (nextAnswers: Record<string, number>) => {
      const computed = computeDimensionScores(nextAnswers);
      setAnswers(nextAnswers);
      setDimensionScores(computed);
      setAssessmentCompleted(true);

      const recs = generateCareerRecommendations(profile, computed, academicAnalysis);
      setRecommendations(recs);
      const top = recs[0];
      if (top) setSelectedCareerId(top.career.id);

      await fetchServerRecommendations(profile, computed, academicAnalysis);

      if (firebaseUser && !isDemoMode && top) {
        await saveAssessmentRecord(
          firebaseUser.uid,
          'latest',
          nextAnswers,
          computed,
          top.career.id,
          top.compatibilityScore
        );
        notify('success', 'Assessment saved and career matches recalculated.');
      } else {
        notify('success', 'Assessment completed. Career matches updated.');
      }
      setRoute('recommendations');
    },
    [academicAnalysis, fetchServerRecommendations, firebaseUser, isDemoMode, notify, profile]
  );

  const saveAcademicTermRecord = useCallback(
    async (term: AcademicTermRecord) => {
      const uid = firebaseUser?.uid || DEMO_USER_PROFILE.uid;
      const cleanTerm: AcademicTermRecord = {
        ...term,
        uid,
        termId: term.termId.replace(/[^a-zA-Z0-9_-]/g, '-') || `term-${Date.now()}`,
      };

      const exists = academicTerms.some((t) => t.termId === cleanTerm.termId);
      const nextTerms = (
        exists
          ? academicTerms.map((t) => (t.termId === cleanTerm.termId ? cleanTerm : t))
          : [...academicTerms, cleanTerm]
      ).sort((a, b) => a.termOrder - b.termOrder);

      setAcademicTerms(nextTerms);
      const nextSummary = analyzeAcademicRecords(nextTerms);

      if (firebaseUser && !isDemoMode) {
        await saveAcademicTerm(firebaseUser.uid, cleanTerm);
        notify('success', `${cleanTerm.termLabel} saved to your cloud workspace.`);
      } else {
        notify('success', `${cleanTerm.termLabel} updated in Demo Mode session.`);
      }

      await fetchServerRecommendations(profile, dimensionScores, nextSummary);
    },
    [academicTerms, dimensionScores, fetchServerRecommendations, firebaseUser, isDemoMode, notify, profile]
  );

  const deleteAcademicTermRecord = useCallback(
    async (termId: string) => {
      const nextTerms = academicTerms
        .filter((t) => t.termId !== termId)
        .sort((a, b) => a.termOrder - b.termOrder);
      setAcademicTerms(nextTerms);
      const nextSummary = analyzeAcademicRecords(nextTerms);

      if (firebaseUser && !isDemoMode) {
        await deleteAcademicTerm(firebaseUser.uid, termId);
        notify('info', 'Academic term deleted from your cloud workspace.');
      } else {
        notify('info', 'Academic term removed from Demo Mode session.');
      }

      await fetchServerRecommendations(profile, dimensionScores, nextSummary);
    },
    [academicTerms, dimensionScores, fetchServerRecommendations, firebaseUser, isDemoMode, notify, profile]
  );

  const toggleRoadmapMilestone = useCallback(
    async (careerId: string, milestoneId: string) => {
      const career = CAREER_CATALOG.find((c) => c.id === careerId);
      if (!career) return;

      const current = roadmapProgressMap[careerId] ?? {
        uid: firebaseUser?.uid || DEMO_USER_PROFILE.uid,
        careerId,
        careerTitle: career.title,
        completedMilestones: [],
        totalMilestones: career.roadmap.length,
      };

      const exists = current.completedMilestones.includes(milestoneId);
      const updatedList = exists
        ? current.completedMilestones.filter((id) => id !== milestoneId)
        : [...current.completedMilestones, milestoneId];

      const nextProgress: RoadmapProgress = {
        ...current,
        completedMilestones: updatedList,
        totalMilestones: career.roadmap.length,
      };

      setRoadmapProgressMap((prev) => ({ ...prev, [careerId]: nextProgress }));

      if (firebaseUser && !isDemoMode) {
        await saveRoadmapProgress(firebaseUser.uid, nextProgress);
      }
    },
    [firebaseUser, isDemoMode, roadmapProgressMap]
  );

  const updateCourseTracking = useCallback(
    async (courseId: string, status: CourseProgress['status'], progressPercent: number) => {
      const course = COURSE_CATALOG.find((c) => c.id === courseId);
      if (!course) return;

      const next: CourseProgress = {
        uid: firebaseUser?.uid || DEMO_USER_PROFILE.uid,
        courseId,
        status,
        progressPercent,
      };
      setCourseProgressMap((prev) => ({ ...prev, [courseId]: next }));

      if (firebaseUser && !isDemoMode) {
        await saveCourseProgress(firebaseUser.uid, next);
      }
      notify('success', `Updated "${course.title}" status.`);
    },
    [firebaseUser, isDemoMode, notify]
  );

  const sendCounselorMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setChatError(null);
      setChatLoading(true);

      const uid = firebaseUser?.uid || DEMO_USER_PROFILE.uid;
      const userMsg: ChatMessage = {
        id: `local-user-${Date.now()}`,
        uid,
        role: 'user',
        content: trimmed,
        createdAt: new Date().toISOString(),
      };
      setChatMessages((prev) => [...prev, userMsg]);

      try {
        if (firebaseUser && !isDemoMode) {
          void saveChatMessage(firebaseUser.uid, 'user', trimmed);
        }

        const academicSummaryNote = academicAnalysis.hasRecords
          ? `${academicAnalysis.latestEducationLevel} (${academicAnalysis.latestCourseName}) · Cumulative ${academicAnalysis.cumulativePercentage}% across ${academicAnalysis.termCount} terms (${academicAnalysis.trendDirection}) · Strongest subjects: ${academicAnalysis.strongestSubjects
              .slice(0, 3)
              .map((s) => `${s.name} (${s.percentage}%)`)
              .join(', ')} · Needs improvement: ${academicAnalysis.improvementSubjects
              .slice(0, 3)
              .map((s) => `${s.name} (${s.percentage}%)`)
              .join(', ')} · Top domains: ${academicAnalysis.strongestDomains
              .slice(0, 2)
              .map((d) => `${d.domain} (${d.average}%)`)
              .join(', ')}`
          : undefined;

        const res = await fetch('/api/counselor/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            history: chatMessages.slice(-10).map((m) => ({ role: m.role, content: m.content })),
            profile,
            dimensionScores,
            topCareers: recommendations.slice(0, 5).map((r) => ({
              title: r.career.title,
              score: r.compatibilityScore,
              missingSkills: r.missingSkills,
            })),
            academicContext: academicSummaryNote,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          const errMessage = data?.error || 'AI Counsellor could not respond right now.';
          setChatError(errMessage);
          return;
        }

        const replyText = String(data.reply || '').trim();
        const assistantMsg: ChatMessage = {
          id: `local-ai-${Date.now()}`,
          uid,
          role: 'assistant',
          content: replyText,
          createdAt: new Date().toISOString(),
        };
        setChatMessages((prev) => [...prev, assistantMsg]);

        if (firebaseUser && !isDemoMode) {
          void saveChatMessage(firebaseUser.uid, 'assistant', replyText);
        }
      } catch {
        setChatError('Network error while contacting the AI career counsellor.');
      } finally {
        setChatLoading(false);
      }
    },
    [academicAnalysis, chatMessages, dimensionScores, firebaseUser, isDemoMode, profile, recommendations]
  );

  const resetCounselorChat = useCallback(async () => {
    const ids = chatMessages.map((m) => m.id).filter((id) => !id.startsWith('local-'));
    setChatMessages([]);
    setChatError(null);
    if (firebaseUser && !isDemoMode && ids.length > 0) {
      await clearChatMessages(firebaseUser.uid, ids);
    }
    notify('info', 'Conversation cleared.');
  }, [chatMessages, firebaseUser, isDemoMode, notify]);

  const selectedSkillGap = useMemo(() => {
    const career = CAREER_CATALOG.find((c) => c.id === selectedCareerId) || CAREER_CATALOG[0];
    return analyzeSkillGap(profile, career, dimensionScores);
  }, [dimensionScores, profile, selectedCareerId]);

  const value: CareerContextValue = {
    route,
    setRoute,
    firebaseUser,
    authLoading,
    dataLoading,
    isDemoMode,
    onboardingComplete,
    assessmentCompleted,
    profile,
    answers,
    dimensionScores,
    recommendations,
    recommendationsLoading,
    selectedCareerId,
    setSelectedCareerId,
    selectedSkillGap,
    roadmapProgressMap,
    courseProgressMap,
    chatMessages,
    chatLoading,
    chatError,
    geminiConfigured,
    academicTerms,
    academicAnalysis,
    toast,
    dismissToast,
    notify,
    loginWithGoogle,
    logout,
    enterDemoMode,
    saveProfileData,
    submitAssessmentAnswers,
    saveAcademicTermRecord,
    deleteAcademicTermRecord,
    toggleRoadmapMilestone,
    updateCourseTracking,
    sendCounselorMessage,
    resetCounselorChat,
  };

  return <CareerContext.Provider value={value}>{children}</CareerContext.Provider>;
}

export function useCareer() {
  const ctx = useContext(CareerContext);
  if (!ctx) throw new Error('useCareer must be used within CareerProvider');
  return ctx;
}
