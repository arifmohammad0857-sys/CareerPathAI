import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  generateCareerRecommendations,
  ML_ARCHITECTURE_SPEC,
} from './src/ml/careerEngine.ts';
import type { AcademicAnalysisSummary, DimensionScores, UserProfile } from './src/types/career.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeStringArray(value: unknown, maxItems: number, maxLen = 80): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .slice(0, maxItems)
    .map((item) => item.trim().slice(0, maxLen));
}

function validateDimensionScores(raw: unknown): DimensionScores | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const keys: (keyof DimensionScores)[] = [
    'technical',
    'analytical',
    'creativity',
    'communication',
    'leadership',
    'problemSolving',
    'teamwork',
    'business',
    'autonomy',
  ];
  const result = {} as DimensionScores;
  for (const key of keys) {
    const val = obj[key];
    if (typeof val !== 'number' || Number.isNaN(val)) return null;
    result[key] = Math.max(0, Math.min(100, Math.round(val)));
  }
  return result;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Basic security headers (avoid X-Frame-Options so AI Studio iframe preview works)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    const ai = getGeminiClient();
    res.json({
      status: 'ok',
      geminiConfigured: Boolean(ai),
      mlEngine: ML_ARCHITECTURE_SPEC.activeEngine,
    });
  });

  app.post('/api/ml/recommend', (req, res) => {
    try {
      const { profile, dimensionScores, academicSummary } = req.body ?? {};
      if (!profile || typeof profile !== 'object') {
        res.status(400).json({ error: 'Valid user profile object is required.' });
        return;
      }

      const validatedScores = validateDimensionScores(dimensionScores);
      if (!validatedScores) {
        res.status(400).json({ error: 'Valid 9-dimension assessment scores are required.' });
        return;
      }

      const cleanProfile: UserProfile = {
        uid: sanitizeString(profile.uid, 128) || 'anonymous',
        fullName: sanitizeString(profile.fullName, 100) || 'Student',
        email: sanitizeString(profile.email, 160),
        ageRange: sanitizeString(profile.ageRange, 32),
        educationLevel: sanitizeString(profile.educationLevel, 60),
        degree: sanitizeString(profile.degree, 100),
        specialization: sanitizeString(profile.specialization, 100),
        academicPerformance: sanitizeString(profile.academicPerformance, 40),
        technicalSkills: sanitizeStringArray(profile.technicalSkills, 30),
        softSkills: sanitizeStringArray(profile.softSkills, 20),
        interests: sanitizeStringArray(profile.interests, 20),
        hobbies: sanitizeStringArray(profile.hobbies, 20),
        careerGoals: sanitizeString(profile.careerGoals, 800),
        preferredWorkEnvironment: sanitizeString(profile.preferredWorkEnvironment, 60),
        consentAccepted: Boolean(profile.consentAccepted),
      };

      const validAcademic =
        academicSummary &&
        typeof academicSummary === 'object' &&
        academicSummary.hasRecords === true
          ? (academicSummary as AcademicAnalysisSummary)
          : undefined;

      const recommendations = generateCareerRecommendations(
        cleanProfile,
        validatedScores,
        validAcademic
      );
      res.json({
        engineMode: 'deterministic-weighted-v1',
        architecture: ML_ARCHITECTURE_SPEC,
        recommendations,
      });
    } catch (error) {
      console.error('ML recommendation error:', error);
      res.status(500).json({ error: 'Failed to compute career recommendations.' });
    }
  });

  app.post('/api/counselor/chat', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to enable live AI career counselling.',
        code: 'GEMINI_NOT_CONFIGURED',
      });
      return;
    }

    try {
      const { message, history, profile, dimensionScores, topCareers, academicContext } = req.body ?? {};
      const userMessage = sanitizeString(message, 2000);
      if (!userMessage) {
        res.status(400).json({ error: 'Message cannot be empty.' });
        return;
      }

      const safeProfile = profile && typeof profile === 'object' ? profile : {};
      const safeSkills = sanitizeStringArray(safeProfile.technicalSkills, 30).join(', ') || 'Not specified yet';
      const safeInterests = sanitizeStringArray(safeProfile.interests, 20).join(', ') || 'Not specified yet';
      const safeGoals = sanitizeString(safeProfile.careerGoals, 800) || 'Exploring career paths';
      const safeDegree = sanitizeString(safeProfile.degree, 100) || 'Undergraduate';
      const safeSpec = sanitizeString(safeProfile.specialization, 100) || 'General';
      const safeName = sanitizeString(safeProfile.fullName, 100) || 'Student';
      const safeAcademicNote = sanitizeString(academicContext, 500);

      const careerSummary = Array.isArray(topCareers)
        ? topCareers
            .slice(0, 5)
            .map(
              (c: { title?: string; score?: number; missingSkills?: string[] }, idx: number) =>
                `${idx + 1}. ${sanitizeString(c?.title, 80)} (${Number(c?.score) || 0}% weighted alignment; skill gaps: ${
                  Array.isArray(c?.missingSkills) ? c.missingSkills.slice(0, 4).join(', ') : 'none'
                })`
            )
            .join('\n')
        : 'Not computed yet';

      const scoreSummary =
        dimensionScores && typeof dimensionScores === 'object'
          ? Object.entries(dimensionScores)
              .slice(0, 9)
              .map(([k, v]) => `${sanitizeString(k, 30)}: ${Number(v) || 0}/100`)
              .join(', ')
          : 'Not assessed yet';

      const systemInstruction = `You are the CareerPath AI Career Mentor — an expert, practical, encouraging career mentor for school, diploma, undergraduate, postgraduate students, and fresh graduates.

Student Context:
- Name: ${safeName}
- Education: ${sanitizeString(safeProfile.educationLevel, 60)} · ${safeDegree} in ${safeSpec}
- Academic Performance: ${sanitizeString(safeProfile.academicPerformance, 40) || 'Not provided'}${
        safeAcademicNote ? `\n- Academic Analyzer Insights: ${safeAcademicNote}` : ''
      }
- Technical Skills: ${safeSkills}
- Interests: ${safeInterests}
- Career Goals: ${safeGoals}
- Preferred Work Environment: ${sanitizeString(safeProfile.preferredWorkEnvironment, 60) || 'Flexible'}
- Assessment Trait Scores: ${scoreSummary}
- Top Heuristic Career Matches:
${careerSummary}

Guidelines:
1. Ground every answer directly in the student's actual profile, skills, assessment scores, academic insights, and career matches above.
2. Be transparent: never assume high academic marks automatically mean career suitability—treat marks as one supporting signal alongside interests, skills, and Career DNA. Never claim compatibility percentages are guaranteed probabilities.
3. Structure answers cleanly using short paragraphs and numbered or bulleted action steps (skills to learn, projects to build, certifications to consider, job vs. higher studies trade-offs).
4. Keep responses concise, practical, and actionable (around 180–320 words unless a deeper breakdown is explicitly requested).`;

      const chatHistory = Array.isArray(history)
        ? history
            .slice(-10)
            .filter(
              (h: { role?: unknown; content?: unknown }) =>
                (h?.role === 'user' || h?.role === 'assistant') && typeof h?.content === 'string' && h.content.trim()
            )
            .map((h: { role: 'user' | 'assistant'; content: string }) => ({
              role: h.role === 'assistant' ? 'model' : 'user',
              parts: [{ text: h.content.trim().slice(0, 2000) }],
            }))
        : [];

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: [
          ...chatHistory,
          { role: 'user', parts: [{ text: userMessage }] },
        ],
        config: {
          systemInstruction,
        },
      });

      const replyText = response.text?.trim();
      if (!replyText) {
        res.status(502).json({ error: 'Gemini returned an empty response. Please try rephrasing your question.' });
        return;
      }

      res.json({ reply: replyText });
    } catch (error: unknown) {
      console.error('Gemini chat error:', error);
      const errMsg = error instanceof Error ? error.message : String(error);
      if (errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'Rate limit reached for the AI counsellor. Please wait a moment and try again.',
        });
        return;
      }
      if (errMsg.includes('403') || errMsg.includes('API_KEY_INVALID') || errMsg.includes('PERMISSION_DENIED')) {
        res.status(403).json({
          error: 'Gemini API authentication failed. Please verify GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      res.status(500).json({
        error: 'Unable to reach the AI career counsellor right now. Please try again shortly.',
      });
    }
  });

  app.post('/api/counselor/study-plan', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
        code: 'GEMINI_NOT_CONFIGURED',
      });
      return;
    }

    try {
      const { careerTitle, missingSkills, specialization } = req.body ?? {};
      const cleanCareer = sanitizeString(careerTitle, 100);
      if (!cleanCareer) {
        res.status(400).json({ error: 'careerTitle is required.' });
        return;
      }
      const cleanGaps = sanitizeStringArray(missingSkills, 10);
      const cleanSpec = sanitizeString(specialization, 100) || 'Computer Science';

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Create a focused 3-project portfolio & interview preparation plan for a ${cleanSpec} student targeting "${cleanCareer}" who needs to strengthen: ${cleanGaps.join(', ') || 'core production readiness'}.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING, description: 'Two-sentence strategic focus summary.' },
              projects: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    objective: { type: Type.STRING },
                    skillsPracticed: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                },
              },
              interviewFocus: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      if (!parsed || typeof parsed.summary !== 'string' || !Array.isArray(parsed.projects)) {
        res.status(502).json({ error: 'Invalid structured study plan returned by AI service.' });
        return;
      }

      res.json(parsed);
    } catch (error) {
      console.error('Gemini study-plan error:', error);
      res.status(500).json({ error: 'Could not generate AI study plan.' });
    }
  });

  app.post('/api/contact', (req, res) => {
    const { name, email, organization, planInterest, message } = req.body ?? {};
    const cleanName = sanitizeString(name, 100);
    const cleanEmail = sanitizeString(email, 160);
    const cleanOrg = sanitizeString(organization, 120);
    const cleanPlan = sanitizeString(planInterest, 40) || 'General Inquiry';
    const cleanMessage = sanitizeString(message, 1500);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanName || !emailRegex.test(cleanEmail) || !cleanMessage) {
      res.status(400).json({
        error: 'Please provide your name, a valid email address, and your inquiry message.',
      });
      return;
    }

    res.json({
      received: true,
      referenceId: `INQ-${Date.now().toString(36).toUpperCase()}`,
      summary: {
        name: cleanName,
        organization: cleanOrg || 'Individual / Student',
        planInterest: cleanPlan,
      },
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerPath AI server listening on http://localhost:${PORT}`);
  });
}

startServer();
