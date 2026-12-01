import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  AcademicTermRecord,
  AssessmentRecord,
  ChatMessage,
  CourseProgress,
  DimensionScores,
  RoadmapProgress,
  UserProfile,
} from '../types/career';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

function clampString(val: string | undefined, max: number, fallback = ''): string {
  const clean = (val ?? fallback).trim();
  return clean.slice(0, max);
}

function clampStringList(list: string[] | undefined, maxItems: number): string[] {
  if (!Array.isArray(list)) return [];
  return list
    .map((s) => s.trim().slice(0, 80))
    .filter((s) => s.length > 0)
    .slice(0, maxItems);
}

export async function ensureUserAccount(user: User, onboardingComplete = false): Promise<boolean> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName: clampString(user.displayName || user.email?.split('@')[0], 100, 'Student'),
        onboardingComplete,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return onboardingComplete;
    }
    return Boolean(snap.data()?.onboardingComplete);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}/private/profile`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'private', 'profile'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: data.uid,
      fullName: data.fullName,
      email: data.email,
      ageRange: data.ageRange,
      educationLevel: data.educationLevel,
      degree: data.degree,
      specialization: data.specialization,
      academicPerformance: data.academicPerformance,
      technicalSkills: Array.isArray(data.technicalSkills) ? data.technicalSkills : [],
      softSkills: Array.isArray(data.softSkills) ? data.softSkills : [],
      interests: Array.isArray(data.interests) ? data.interests : [],
      hobbies: Array.isArray(data.hobbies) ? data.hobbies : [],
      careerGoals: data.careerGoals ?? '',
      preferredWorkEnvironment: data.preferredWorkEnvironment ?? 'Hybrid Product Team',
      consentAccepted: Boolean(data.consentAccepted),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserProfile(uid: string, profile: UserProfile): Promise<void> {
  const profilePath = `users/${uid}/private/profile`;
  const accountPath = `users/${uid}`;
  try {
    const sanitizedProfile = {
      uid,
      fullName: clampString(profile.fullName, 100, 'Student'),
      email: clampString(profile.email, 160, 'student@example.com'),
      ageRange: clampString(profile.ageRange, 32, '18–22'),
      educationLevel: clampString(profile.educationLevel, 60, 'Undergraduate'),
      degree: clampString(profile.degree, 100, 'B.Tech'),
      specialization: clampString(profile.specialization, 100, 'Computer Science'),
      academicPerformance: clampString(profile.academicPerformance, 40, 'Not specified'),
      technicalSkills: clampStringList(profile.technicalSkills, 30),
      softSkills: clampStringList(profile.softSkills, 20),
      interests: clampStringList(profile.interests, 20),
      hobbies: clampStringList(profile.hobbies, 20),
      careerGoals: clampString(profile.careerGoals, 800, ''),
      preferredWorkEnvironment: clampString(profile.preferredWorkEnvironment, 60, 'Hybrid Product Team'),
      consentAccepted: Boolean(profile.consentAccepted),
      updatedAt: serverTimestamp(),
    };

    const profileRef = doc(db, 'users', uid, 'private', 'profile');
    const existingProfile = await getDoc(profileRef);
    if (existingProfile.exists()) {
      await updateDoc(profileRef, sanitizedProfile);
    } else {
      await setDoc(profileRef, sanitizedProfile);
    }

    const accountRef = doc(db, 'users', uid);
    const existingAccount = await getDoc(accountRef);
    if (existingAccount.exists()) {
      await updateDoc(accountRef, {
        displayName: sanitizedProfile.fullName,
        onboardingComplete: true,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(accountRef, {
        uid,
        displayName: sanitizedProfile.fullName,
        onboardingComplete: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${profilePath} | ${accountPath}`);
  }
}

export async function saveAssessmentRecord(
  uid: string,
  assessmentId: string,
  answers: Record<string, number>,
  dimensionScores: DimensionScores,
  topCareerId: string,
  topScore: number
): Promise<void> {
  const path = `users/${uid}/assessments/${assessmentId}`;
  try {
    const ref = doc(db, 'users', uid, 'assessments', assessmentId);
    const snap = await getDoc(ref);
    const clampedScore = Math.max(0, Math.min(100, Math.round(topScore)));

    if (snap.exists()) {
      await updateDoc(ref, {
        answers,
        dimensionScores,
        topCareerId: clampString(topCareerId, 64, 'ai-ml-engineer'),
        topScore: clampedScore,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid,
        assessmentId,
        answers,
        dimensionScores,
        topCareerId: clampString(topCareerId, 64, 'ai-ml-engineer'),
        topScore: clampedScore,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadAssessments(uid: string): Promise<AssessmentRecord[]> {
  const path = `users/${uid}/assessments`;
  try {
    const q = query(collection(db, 'users', uid, 'assessments'), where('uid', '==', uid));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          uid: data.uid,
          assessmentId: data.assessmentId,
          answers: data.answers ?? {},
          dimensionScores: data.dimensionScores,
          topCareerId: data.topCareerId,
          topScore: data.topScore,
          updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() ?? '',
        };
      })
      .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveRoadmapProgress(
  uid: string,
  progress: RoadmapProgress
): Promise<void> {
  const path = `users/${uid}/roadmaps/${progress.careerId}`;
  try {
    const ref = doc(db, 'users', uid, 'roadmaps', progress.careerId);
    const snap = await getDoc(ref);
    const payload = {
      uid,
      careerId: clampString(progress.careerId, 64),
      careerTitle: clampString(progress.careerTitle, 100),
      completedMilestones: clampStringList(progress.completedMilestones, 20),
      totalMilestones: Math.max(1, Math.min(30, Math.round(progress.totalMilestones))),
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await updateDoc(ref, {
        careerTitle: payload.careerTitle,
        completedMilestones: payload.completedMilestones,
        totalMilestones: payload.totalMilestones,
        updatedAt: payload.updatedAt,
      });
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadAllRoadmapProgress(uid: string): Promise<Record<string, RoadmapProgress>> {
  const path = `users/${uid}/roadmaps`;
  try {
    const q = query(collection(db, 'users', uid, 'roadmaps'), where('uid', '==', uid));
    const snap = await getDocs(q);
    const map: Record<string, RoadmapProgress> = {};
    for (const d of snap.docs) {
      const data = d.data();
      map[d.id] = {
        uid: data.uid,
        careerId: data.careerId,
        careerTitle: data.careerTitle,
        completedMilestones: Array.isArray(data.completedMilestones) ? data.completedMilestones : [],
        totalMilestones: data.totalMilestones ?? 1,
      };
    }
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCourseProgress(
  uid: string,
  progress: CourseProgress
): Promise<void> {
  const path = `users/${uid}/courses/${progress.courseId}`;
  try {
    const ref = doc(db, 'users', uid, 'courses', progress.courseId);
    const snap = await getDoc(ref);
    const payload = {
      uid,
      courseId: clampString(progress.courseId, 64),
      status: progress.status,
      progressPercent: Math.max(0, Math.min(100, Math.round(progress.progressPercent))),
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await updateDoc(ref, {
        status: payload.status,
        progressPercent: payload.progressPercent,
        updatedAt: payload.updatedAt,
      });
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadAllCourseProgress(uid: string): Promise<Record<string, CourseProgress>> {
  const path = `users/${uid}/courses`;
  try {
    const q = query(collection(db, 'users', uid, 'courses'), where('uid', '==', uid));
    const snap = await getDocs(q);
    const map: Record<string, CourseProgress> = {};
    for (const d of snap.docs) {
      const data = d.data();
      map[d.id] = {
        uid: data.uid,
        courseId: data.courseId,
        status: data.status,
        progressPercent: data.progressPercent ?? 0,
      };
    }
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveChatMessage(
  uid: string,
  role: 'user' | 'assistant',
  content: string
): Promise<string> {
  const path = `users/${uid}/chatMessages`;
  try {
    const docRef = await addDoc(collection(db, 'users', uid, 'chatMessages'), {
      uid,
      role,
      content: clampString(content, 6000, ' '),
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadChatMessages(uid: string): Promise<ChatMessage[]> {
  const path = `users/${uid}/chatMessages`;
  try {
    const q = query(collection(db, 'users', uid, 'chatMessages'), where('uid', '==', uid));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          uid: data.uid,
          role: data.role,
          content: data.content,
          createdAt: data.createdAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
        };
      })
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function clearChatMessages(uid: string, messageIds: string[]): Promise<void> {
  const path = `users/${uid}/chatMessages`;
  try {
    await Promise.all(
      messageIds.map((id) => deleteDoc(doc(db, 'users', uid, 'chatMessages', id)))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveAcademicTerm(uid: string, term: AcademicTermRecord): Promise<void> {
  const cleanTermId = clampString(
    term.termId.replace(/[^a-zA-Z0-9_-]/g, '-'),
    128,
    `term-${Date.now()}`
  );
  const path = `users/${uid}/academics/${cleanTermId}`;
  try {
    const cleanSubjects = (Array.isArray(term.subjects) ? term.subjects : [])
      .slice(0, 25)
      .map((sub, idx) => {
        const safeMax = Number.isFinite(sub.maxMarks) && sub.maxMarks > 0 ? Math.round(sub.maxMarks * 100) / 100 : 100;
        const safeObtained = Number.isFinite(sub.obtainedMarks)
          ? Math.max(0, Math.min(safeMax, Math.round(sub.obtainedMarks * 100) / 100))
          : 0;
        const cleanSub: Record<string, unknown> = {
          id: clampString(sub.id, 64, `sub-${idx + 1}`),
          name: clampString(sub.name, 80, `Subject ${idx + 1}`),
          maxMarks: safeMax,
          obtainedMarks: safeObtained,
          domain: clampString(sub.domain, 60, 'General / Interdisciplinary'),
        };
        if (typeof sub.letterGrade === 'string' && sub.letterGrade.trim()) {
          cleanSub.letterGrade = clampString(sub.letterGrade, 8);
        }
        return cleanSub;
      });

    const allowedSystems = ['marks', 'percentage', 'cgpa10', 'gpa4', 'letter'];
    const gradingSystem = allowedSystems.includes(term.gradingSystem) ? term.gradingSystem : 'marks';
    const termOrder = Math.max(1, Math.min(30, Math.round(Number(term.termOrder) || 1)));

    const ref = doc(db, 'users', uid, 'academics', cleanTermId);
    const snap = await getDoc(ref);
    const mutableFields = {
      educationLevel: clampString(term.educationLevel, 60, 'Undergraduate'),
      courseName: clampString(term.courseName, 100, 'General Studies'),
      termLabel: clampString(term.termLabel, 60, `Term ${termOrder}`),
      termOrder,
      gradingSystem,
      subjects: cleanSubjects,
      updatedAt: serverTimestamp(),
    };

    if (snap.exists()) {
      await updateDoc(ref, mutableFields);
    } else {
      await setDoc(ref, {
        uid,
        termId: cleanTermId,
        ...mutableFields,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadAcademicTerms(uid: string): Promise<AcademicTermRecord[]> {
  const path = `users/${uid}/academics`;
  try {
    const q = query(collection(db, 'users', uid, 'academics'), where('uid', '==', uid));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          uid: data.uid,
          termId: data.termId || d.id,
          educationLevel: data.educationLevel || 'Undergraduate',
          courseName: data.courseName || 'General Studies',
          termLabel: data.termLabel || 'Term 1',
          termOrder: typeof data.termOrder === 'number' ? data.termOrder : 1,
          gradingSystem: data.gradingSystem || 'marks',
          subjects: Array.isArray(data.subjects) ? data.subjects : [],
          updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() ?? '',
        } as AcademicTermRecord;
      })
      .sort((a, b) => a.termOrder - b.termOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteAcademicTerm(uid: string, termId: string): Promise<void> {
  const cleanTermId = clampString(termId.replace(/[^a-zA-Z0-9_-]/g, '-'), 128);
  if (!cleanTermId) return;
  const path = `users/${uid}/academics/${cleanTermId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'academics', cleanTermId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
