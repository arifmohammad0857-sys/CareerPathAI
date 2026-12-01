import { CAREER_CATALOG } from '../data/careerCatalog.ts';
import { getCareerCategoryRelevantDomains } from './academicAnalyzer.ts';
import type {
  AcademicAnalysisSummary,
  CareerDefinition,
  CareerRecommendation,
  DimensionKey,
  DimensionScores,
  SkillGapAnalysis,
  SkillGapItem,
  UserProfile,
} from '../types/career.ts';

/**
 * Future Python FastAPI + Scikit-learn integration contract.
 * When a trained dataset and model artifact are available, this interface
 * swaps cleanly to remote model inference without altering UI components.
 */
export const ML_ARCHITECTURE_SPEC = {
  activeEngine: 'Deterministic Weighted + Cosine + TF-IDF Engine (v1)',
  honestyStatement:
    'Compatibility scores represent transparent weighted alignment across your skills, psychometric Career DNA vector, TF-IDF interest overlap, education, and (when provided) modest academic domain signals—never fabricated probabilities or assumptions that high marks alone define career fit.',
  supportedScikitLearnPipelines: [
    {
      name: 'Random Forest Classifier',
      role: 'Multi-class career family prediction from structured skill & trait features',
      status: 'Adapter Ready (Awaiting labeled training dataset)',
    },
    {
      name: 'K-Nearest Neighbors (KNN)',
      role: 'Profile similarity lookup against historical graduate outcomes',
      status: 'Adapter Ready (Awaiting anonymized alumni vectors)',
    },
    {
      name: 'Cosine Similarity (9D Trait Vector)',
      role: 'Measures angular alignment between assessment dimensions and role profiles',
      status: 'Active in TypeScript & FastAPI-compatible',
    },
    {
      name: 'TF-IDF Text Similarity',
      role: 'Matches free-text career goals, interests, and degree keywords against role corpora',
      status: 'Active in TypeScript & FastAPI-compatible',
    },
  ],
};

function normalizeToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9+#]+/g, ' ').trim();
}

function tokenize(text: string): string[] {
  return normalizeToken(text)
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

export function computeDimensionScores(answers: Record<string, number>): DimensionScores {
  const buckets: Record<DimensionKey, number[]> = {
    technical: [],
    analytical: [],
    creativity: [],
    communication: [],
    leadership: [],
    problemSolving: [],
    teamwork: [],
    business: [],
    autonomy: [],
  };

  const questionMap: Record<string, DimensionKey> = {
    q1: 'technical',
    q2: 'technical',
    q3: 'analytical',
    q4: 'analytical',
    q5: 'creativity',
    q6: 'creativity',
    q7: 'communication',
    q8: 'communication',
    q9: 'leadership',
    q10: 'leadership',
    q11: 'problemSolving',
    q12: 'problemSolving',
    q13: 'teamwork',
    q14: 'teamwork',
    q15: 'business',
    q16: 'business',
    q17: 'autonomy',
    q18: 'autonomy',
  };

  for (const [qId, score] of Object.entries(answers)) {
    const dim = questionMap[qId];
    if (dim && typeof score === 'number' && score >= 1 && score <= 5) {
      buckets[dim].push(score);
    }
  }

  const result = {} as DimensionScores;
  for (const dim of Object.keys(buckets) as DimensionKey[]) {
    const vals = buckets[dim];
    if (vals.length === 0) {
      result[dim] = 60;
    } else {
      const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
      result[dim] = Math.round((avg / 5) * 100);
    }
  }
  return result;
}

function cosineSimilarity(a: DimensionScores, b: DimensionScores): number {
  const keys = Object.keys(a) as DimensionKey[];
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (const k of keys) {
    dot += a[k] * b[k];
    magA += a[k] * a[k];
    magB += b[k] * b[k];
  }
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

function computeTfIdfSimilarity(userText: string, careers: CareerDefinition[]): Record<string, number> {
  const userTokens = tokenize(userText);
  if (userTokens.length === 0) {
    return Object.fromEntries(careers.map((c) => [c.id, 50]));
  }

  const docs = careers.map((c) => ({
    id: c.id,
    tokens: tokenize(
      `${c.title} ${c.category} ${c.shortTagline} ${c.description} ${c.interestKeywords.join(' ')}`
    ),
  }));

  const allDocs = [...docs.map((d) => d.tokens), userTokens];
  const vocab = new Set<string>();
  for (const tokens of allDocs) {
    for (const t of tokens) vocab.add(t);
  }

  const df: Record<string, number> = {};
  for (const term of vocab) {
    let count = 0;
    for (const tokens of allDocs) {
      if (tokens.includes(term)) count += 1;
    }
    df[term] = count;
  }

  const N = allDocs.length;
  const toVector = (tokens: string[]): Map<string, number> => {
    const tf: Record<string, number> = {};
    for (const t of tokens) tf[t] = (tf[t] || 0) + 1;
    const vec = new Map<string, number>();
    for (const [term, count] of Object.entries(tf)) {
      const idf = Math.log((N + 1) / ((df[term] || 0) + 1)) + 1;
      vec.set(term, (count / tokens.length) * idf);
    }
    return vec;
  };

  const userVec = toVector(userTokens);
  const scores: Record<string, number> = {};

  for (const doc of docs) {
    const docVec = toVector(doc.tokens);
    let dot = 0;
    let magU = 0;
    let magD = 0;
    for (const [term, val] of userVec.entries()) {
      magU += val * val;
      if (docVec.has(term)) dot += val * (docVec.get(term) || 0);
    }
    for (const val of docVec.values()) magD += val * val;
    const sim = magU === 0 || magD === 0 ? 0 : dot / (Math.sqrt(magU) * Math.sqrt(magD));
    // Scale TF-IDF cosine into an intuitive 35..100 alignment range
    scores[doc.id] = Math.min(100, Math.round(35 + sim * 165));
  }

  return scores;
}

function skillsMatch(userSkills: string[], career: CareerDefinition) {
  const normalizedUser = userSkills.map(normalizeToken);
  const matched: string[] = [];
  const missing: string[] = [];
  let earnedWeight = 0;
  let totalWeight = 0;

  for (const req of career.requiredSkills) {
    const weight = req.importance === 'Core' ? 3 : req.importance === 'Important' ? 2 : 1;
    totalWeight += weight;

    const reqTokens = tokenize(req.name);
    const isHit = normalizedUser.some((us) => {
      if (!us) return false;
      if (normalizeToken(req.name).includes(us) || us.includes(normalizeToken(req.name))) return true;
      return reqTokens.some((rt) => rt.length > 2 && us.includes(rt));
    });

    if (isHit) {
      matched.push(req.name);
      earnedWeight += weight;
    } else {
      missing.push(req.name);
    }
  }

  const score = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 50;
  return { score, matched, missing };
}

function educationEnvironmentMatch(profile: UserProfile, career: CareerDefinition): number {
  let score = 55;
  const degreeText = normalizeToken(`${profile.educationLevel} ${profile.degree} ${profile.specialization}`);
  const degreeHit = career.preferredDegrees.some((deg) => degreeText.includes(normalizeToken(deg)));
  if (degreeHit) score += 25;

  const envHit = career.preferredEnvironments.some(
    (env) => normalizeToken(env) === normalizeToken(profile.preferredWorkEnvironment)
  );
  if (envHit) score += 20;

  return Math.min(100, score);
}

function computeAcademicDomainFit(
  career: CareerDefinition,
  academicSummary?: AcademicAnalysisSummary
): number | undefined {
  if (!academicSummary || !academicSummary.hasRecords) return undefined;
  const relevantDomains = getCareerCategoryRelevantDomains(career.category);
  const matchingScores = relevantDomains
    .map((dom) => academicSummary.domainAverages[dom])
    .filter((v): v is number => typeof v === 'number');

  if (matchingScores.length === 0) {
    // User studied unrelated domains; assign neutral baseline rather than penalty
    return 55;
  }
  const avgRelevant =
    matchingScores.reduce((acc, v) => acc + v, 0) / matchingScores.length;
  // Normalize into 45..95 range so academic performance supports without dominating
  return Math.min(95, Math.max(45, Math.round(avgRelevant)));
}

export function generateCareerRecommendations(
  profile: UserProfile,
  dimensionScores: DimensionScores,
  academicSummary?: AcademicAnalysisSummary
): CareerRecommendation[] {
  const combinedUserSkills = [...profile.technicalSkills, ...profile.softSkills];
  const userText = `${profile.interests.join(' ')} ${profile.hobbies.join(' ')} ${profile.specialization} ${profile.careerGoals}`;
  const tfidfScores = computeTfIdfSimilarity(userText, CAREER_CATALOG);

  const recommendations: CareerRecommendation[] = CAREER_CATALOG.map((career) => {
    const skillInfo = skillsMatch(combinedUserSkills, career);
    const rawCosine = cosineSimilarity(dimensionScores, career.targetDimensions);
    const traitCosineSimilarity = Math.min(100, Math.max(40, Math.round(rawCosine * 100)));
    const tfidfInterestMatch = tfidfScores[career.id] ?? 50;
    const educationEnvironmentFit = educationEnvironmentMatch(profile, career);
    const academicFit = computeAcademicDomainFit(career, academicSummary);

    // Keep academic signal capped at 8% so high marks alone never override interests, skills & Career DNA
    const compatibilityScore =
      typeof academicFit === 'number'
        ? Math.round(
            skillInfo.score * 0.32 +
              traitCosineSimilarity * 0.33 +
              tfidfInterestMatch * 0.18 +
              educationEnvironmentFit * 0.09 +
              academicFit * 0.08
          )
        : Math.round(
            skillInfo.score * 0.35 +
              traitCosineSimilarity * 0.35 +
              tfidfInterestMatch * 0.2 +
              educationEnvironmentFit * 0.1
          );

    const matchReasons: string[] = [];
    if (skillInfo.matched.length > 0) {
      matchReasons.push(
        `Direct skill overlap in ${skillInfo.matched.slice(0, 3).join(', ')} (${skillInfo.score}% weighted skill match).`
      );
    } else {
      matchReasons.push(`Transferable foundation from your ${profile.specialization || profile.degree} background.`);
    }

    const topTraits = (Object.keys(dimensionScores) as DimensionKey[])
      .filter((k) => dimensionScores[k] >= 75 && career.targetDimensions[k] >= 75)
      .slice(0, 2);
    if (topTraits.length > 0) {
      matchReasons.push(
        `Strong Career DNA alignment (${traitCosineSimilarity}% cosine similarity) on ${topTraits.join(' & ')}.`
      );
    }

    if (tfidfInterestMatch >= 65) {
      matchReasons.push(
        `High TF-IDF interest alignment (${tfidfInterestMatch}%) with your goals and selected focus areas.`
      );
    }

    if (typeof academicFit === 'number' && academicFit >= 75) {
      matchReasons.push(
        `Academic coursework performance (${academicFit}% domain average) complements your core skills and interests.`
      );
    }

    return {
      career,
      compatibilityScore,
      breakdown: {
        skillMatch: skillInfo.score,
        traitCosineSimilarity,
        tfidfInterestMatch,
        educationEnvironmentFit,
        ...(typeof academicFit === 'number' ? { academicFit } : {}),
      },
      matchedSkills: skillInfo.matched,
      missingSkills: skillInfo.missing,
      matchReasons,
      engineLabel: 'Weighted Profile Alignment (Heuristic v1)',
    };
  });

  return recommendations.sort((a, b) => b.compatibilityScore - a.compatibilityScore);
}

export function analyzeSkillGap(
  profile: UserProfile,
  career: CareerDefinition,
  dimensionScores: DimensionScores
): SkillGapAnalysis {
  const userSkillsNorm = [...profile.technicalSkills, ...profile.softSkills].map(normalizeToken);
  const strengths: string[] = [];
  const missingSkills: string[] = [];
  const items: SkillGapItem[] = [];

  for (const req of career.requiredSkills) {
    const reqNorm = normalizeToken(req.name);
    const reqTokens = tokenize(req.name);
    const hasSkill = userSkillsNorm.some(
      (us) => us === reqNorm || reqNorm.includes(us) || us.includes(reqNorm) || reqTokens.some((rt) => rt.length > 2 && us.includes(rt))
    );

    // Estimate current level from skill presence + technical/analytical baseline
    const baseline = Math.round(((dimensionScores.technical + dimensionScores.analytical) / 200) * 2 + 1);
    const currentLevel = hasSkill ? Math.min(req.targetLevel, Math.max(3, baseline)) : 1;
    const gap = Math.max(0, req.targetLevel - currentLevel);

    if (hasSkill && gap <= 1) {
      strengths.push(req.name);
    } else if (!hasSkill) {
      missingSkills.push(req.name);
    }

    items.push({
      skill: req.name,
      importance: req.importance,
      currentLevel,
      requiredLevel: req.targetLevel,
      gap,
      recommendation:
        gap === 0
          ? 'Target proficiency met — reinforce through production projects.'
          : hasSkill
          ? `Advance from intermediate to level ${req.targetLevel}/5 via guided implementation.`
          : `Priority gap: start foundational coursework and build 1 mini-project in ${req.name}.`,
    });
  }

  const totalRequired = items.reduce((acc, i) => acc + i.requiredLevel, 0);
  const totalCurrent = items.reduce((acc, i) => acc + i.currentLevel, 0);
  const readinessPercent = totalRequired > 0 ? Math.round((totalCurrent / totalRequired) * 100) : 0;

  const improvementActions = items
    .filter((i) => i.gap > 0)
    .sort((a, b) => b.gap - a.gap)
    .slice(0, 4)
    .map((i) => `${i.skill} (${i.importance}): ${i.recommendation}`);

  return {
    careerId: career.id,
    careerTitle: career.title,
    readinessPercent,
    strengths,
    missingSkills,
    items,
    improvementActions,
  };
}
