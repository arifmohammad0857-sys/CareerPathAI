import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bot,
  Building2,
  Check,
  Compass,
  Dna,
  FileDown,
  GraduationCap,
  Layers,
  Mail,
  Map,
  Send,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useCareer } from '../context/CareerContext';

export function LandingPage() {
  const { setRoute, enterDemoMode, firebaseUser } = useCareer();
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Contact / Partnership Inquiry form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactOrg, setContactOrg] = useState('');
  const [contactTopic, setContactTopic] = useState<'College Partnership' | 'Student Support' | 'General Inquiry'>('College Partnership');
  const [contactMessage, setContactMessage] = useState('');
  const [contactLoading, setContactLoading] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactSuccess, setContactSuccess] = useState<string | null>(null);

  const handleOpenApp = () => {
    if (firebaseUser) {
      setRoute('progress');
    } else {
      setRoute('auth');
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError(null);
    setContactSuccess(null);
    setContactLoading(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contactName,
          email: contactEmail,
          organization: contactOrg,
          planInterest: contactTopic,
          message: contactMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setContactError(data?.error || 'Please check your inquiry details and try again.');
        return;
      }
      setContactSuccess(
        `Inquiry recorded (${data.referenceId}). Thank you, ${data.summary.name} — our team reviews ${data.summary.planInterest} requests promptly.`
      );
      setContactName('');
      setContactEmail('');
      setContactOrg('');
      setContactMessage('');
    } catch {
      setContactError('Unable to submit right now. Please try again shortly.');
    } finally {
      setContactLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setRoute('landing')}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white">
              <Compass className="w-4 h-4 text-blue-400" />
            </span>
            CareerPath AI
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#problem-solution" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Solution
            </a>
            <a href="#features" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            <a href="#partnerships" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Partnerships
            </a>
            <a href="#about" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              About
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleOpenApp}
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {firebaseUser ? 'Open Dashboard' : 'Get Started'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 pt-16 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="text-xs font-semibold tracking-wide text-blue-600">
                AI & Education Technology · Career Intelligence Platform
              </div>

              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12]">
                Discover Your Potential. Build Your Future.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                CareerPath AI helps university students, graduates, and institutions replace guesswork with explainable career matching, Career DNA diagnostics, skill gap analysis, and contextual AI mentorship.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={handleOpenApp}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Launch Career Platform
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => enterDemoMode('progress')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore Interactive Demo
                </button>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-200 max-w-lg">
                <div>
                  <div className="text-xl font-bold text-slate-900 font-mono tabular-nums">10</div>
                  <div className="text-xs text-slate-500 mt-0.5">Career Domains</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-slate-900 font-mono tabular-nums">9</div>
                  <div className="text-xs text-slate-500 mt-0.5">Career DNA Traits</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-slate-900 font-mono tabular-nums">100%</div>
                  <div className="text-xs text-slate-500 mt-0.5">Explainable Scoring</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="relative w-full min-h-[320px] lg:min-h-[430px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-900">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_career_architecture_1796102910379.jpg"
                    alt="CareerPath AI workspace and career analytics"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-slate-900 flex flex-col items-center justify-center p-8 text-center">
                    <Compass className="w-12 h-12 text-blue-400 mb-3" />
                    <p className="text-sm font-medium text-white">CareerPath AI Platform</p>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-100">
                  <span className="font-medium">Career DNA · Skill Gap Diagnostics · AI Mentor</span>
                  <span className="text-blue-300 font-medium">Built for Students & Campuses</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Problem & Solution */}
        <section id="problem-solution" className="border-t border-slate-200 bg-slate-50">
          <div className="max-w-7xl mx-auto px-6 py-20 space-y-12">
            <div className="max-w-2xl space-y-3">
              <div className="text-xs font-semibold text-blue-600">Problem & Solution</div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Closing the Gap Between Degrees and Employability
              </h2>
              <p className="text-slate-600 text-base leading-relaxed">
                Higher education equips students with foundational coursework, yet millions graduate without clarity on which roles fit their strengths or which skills employers expect.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-4">
                <div className="text-xs font-semibold text-slate-500">The Customer Problem</div>
                <h3 className="text-xl font-bold text-slate-900">
                  Fragmented Guidance and Unexplained Advice
                </h3>
                <ul className="space-y-3 text-sm text-slate-600 leading-relaxed">
                  <li className="flex items-start gap-2.5">
                    <span className="text-slate-400 font-bold">•</span>
                    <span>Generic online quizzes output job titles with zero explanation of skill overlap or personality fit.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-slate-400 font-bold">•</span>
                    <span>Students spend semesters taking unaligned courses without knowing their exact skill gaps.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-slate-400 font-bold">•</span>
                    <span>College placement cells lack scalable, individualized readiness telemetry across large student cohorts.</span>
                  </li>
                </ul>
              </div>

              <div className="bg-slate-900 text-white rounded-2xl p-8 space-y-4">
                <div className="text-xs font-semibold text-blue-400">The CareerPath AI Solution</div>
                <h3 className="text-xl font-bold text-white">
                  Explainable Career Intelligence + AI Mentorship
                </h3>
                <ul className="space-y-3 text-sm text-slate-300 leading-relaxed">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                    <span>Combines weighted skill overlap, 9-dimension Career DNA cosine similarity, and TF-IDF interest matching.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                    <span>Translates gaps into step-by-step learning roadmaps, verified courses, and a measurable Career Readiness Score.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                    <span>Provides an always-available Gemini AI Career Mentor grounded in each student’s live profile.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Product Features & Unique Value Proposition */}
        <section id="features" className="max-w-7xl mx-auto px-6 py-20 space-y-12">
          <div className="max-w-2xl space-y-3">
            <div className="text-xs font-semibold text-blue-600">Product Capabilities</div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              One Unified Workspace from Self-Discovery to Job Readiness
            </h2>
            <p className="text-slate-600 text-base">
              Every module shares a live student profile so recommendations, skill gaps, roadmaps, and AI advice stay synchronized.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Dna,
                title: 'Career DNA Profiling',
                desc: 'Maps 9 cognitive, technical, creative, leadership, and work-style dimensions into a clear behavioral archetype.',
              },
              {
                icon: Layers,
                title: 'Explainable Recommendations',
                desc: 'Ranks top-fit roles with transparent factor weights (skills, trait cosine, TF-IDF interests, education)—never a black box.',
              },
              {
                icon: Target,
                title: 'Skill Gap Diagnostics',
                desc: 'Benchmarks current skills against target role expectations with visual bar charts and prioritized closure actions.',
              },
              {
                icon: Map,
                title: 'Persistent Learning Roadmaps',
                desc: 'Generates milestone-by-milestone study plans with durations, deliverables, and persistent progress tracking.',
              },
              {
                icon: Bot,
                title: 'Contextual AI Career Mentor',
                desc: 'Answers career, certification, and higher-studies questions using the student’s actual skills and gap profile.',
              },
              {
                icon: FileDown,
                title: 'Readiness Score & PDF Report',
                desc: 'Tracks holistic Career Readiness and exports a clean, multi-page PDF report for mentors and interviews.',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 hover:border-blue-200 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{feat.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="border-t border-slate-200 bg-slate-50">
          <div className="max-w-7xl mx-auto px-6 py-20 space-y-12">
            <div className="max-w-2xl space-y-2">
              <div className="text-xs font-semibold text-blue-600">How It Works</div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Four Steps to an Actionable Career Plan
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  step: '01. Academic & Skill Intake',
                  desc: 'Students enter degree, specialization, technical skills, soft skills, hobbies, and work-style goals.',
                },
                {
                  step: '02. Career DNA Assessment',
                  desc: 'An 18-item interactive assessment scores 9 behavioral and analytical dimensions.',
                },
                {
                  step: '03. Explainable Matching',
                  desc: 'The matching engine ranks 10 career domains and isolates exact skill gaps for each target role.',
                },
                {
                  step: '04. Roadmap & Mentorship',
                  desc: 'Learners check off roadmap milestones, consult the AI Mentor, and track their Readiness Score.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-2.5"
                >
                  <h3 className="text-base font-semibold text-slate-900">{item.step}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Target Audience / Customer Segments */}
        <section className="max-w-7xl mx-auto px-6 py-20 space-y-10">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs font-semibold text-blue-600">Customer Segments</div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Built for Learners and Higher-Education Ecosystems
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: GraduationCap,
                segment: 'Undergraduate & Graduate Students',
                detail:
                  'B.Tech, B.Sc, and MBA learners seeking structured direction before campus placements or postgraduate applications.',
              },
              {
                icon: Users,
                segment: 'Early-Career Job Seekers',
                detail:
                  'Recent graduates and career switchers identifying high-growth roles in AI, Data, Cloud, Cybersecurity, and Product.',
              },
              {
                icon: Building2,
                segment: 'Colleges & Placement Cells',
                detail:
                  'Universities scaling individualized career counselling and tracking batch-level skill readiness before recruitment cycles.',
              },
            ].map((seg) => {
              const Icon = seg.icon;
              return (
                <div
                  key={seg.segment}
                  className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3"
                >
                  <Icon className="w-6 h-6 text-blue-600" />
                  <h3 className="text-base font-semibold text-slate-900">{seg.segment}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{seg.detail}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* College Partnerships & Scalability */}
        <section id="partnerships" className="border-t border-slate-200 bg-slate-50">
          <div className="max-w-7xl mx-auto px-6 py-20 space-y-12">
            <div className="grid lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-6 space-y-4">
                <div className="text-xs font-semibold text-blue-600">College Partnerships</div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                  Empowering Training & Placement Cells at Scale
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Universities partner with CareerPath AI to give every first-year through final-year student structured career guidance from day one—identifying cohort-wide skill gaps before campus hiring season begins.
                </p>
                <div className="grid sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1">
                    <div className="text-sm font-semibold text-slate-900">Batch Readiness Telemetry</div>
                    <p className="text-xs text-slate-600">Track department preparedness across AI, Cloud, Software, and Analytics.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1">
                    <div className="text-sm font-semibold text-slate-900">Curriculum Alignment</div>
                    <p className="text-xs text-slate-600">Spot recurring technical gaps across student cohorts to guide workshops.</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-8 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-600">
                <TrendingUp className="w-4 h-4" />
                <span>Scalability & Future Roadmap</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                Built to Evolve from Heuristic Transparency to Trained Outcome Models
              </h3>
              <ul className="space-y-3 text-sm text-slate-600 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <BarChart3 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900">Python FastAPI + Scikit-learn Microservice:</strong> Modular ML scoring adapter ready to train Random Forest & KNN models on anonymized alumni placement outcomes.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Layers className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900">LMS & NPTEL Integrations:</strong> Sync student coursework and certifications directly into verified skill profiles.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Building2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900">Multi-Campus Expansion:</strong> Multi-tenant institutional dashboards enabling regional engineering universities to benchmark placement outcomes.
                  </span>
                </li>
              </ul>
              </div>
            </div>
          </div>
        </section>

        {/* About the Startup */}
        <section id="about" className="border-t border-slate-200 bg-white">
          <div className="max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7 space-y-3">
              <div className="text-xs font-semibold text-blue-600">About CareerPath AI</div>
              <h2 className="text-2xl font-bold text-slate-900">
                Transparent Career Technology Designed for Clarity
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                CareerPath AI is an early-stage Artificial Intelligence and Education Technology venture built to eliminate career uncertainty for students. We separate deterministic, explainable matching algorithms from generative AI coaching—so learners always understand why a career is recommended and exactly how to prepare for it.
              </p>
            </div>
            <div className="md:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-3">
              <div className="text-xs font-semibold text-slate-500">Venture Snapshot</div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-xs text-slate-500">Industry</div>
                  <div className="font-semibold text-slate-900">AI & EdTech</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Audience</div>
                  <div className="font-semibold text-slate-900">Students & Campuses</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Core Engine</div>
                  <div className="font-semibold text-slate-900">Explainable ML + Gemini</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Stage</div>
                  <div className="font-semibold text-slate-900">Functional MVP</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact & Campus Pilot Section */}
        <section id="contact" className="border-t border-slate-200 bg-slate-50">
          <div className="max-w-7xl mx-auto px-6 py-20">
            <div className="grid lg:grid-cols-12 gap-10">
              <div className="lg:col-span-5 space-y-4">
                <div className="text-xs font-semibold text-blue-600">Contact & Partnerships</div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                  Connect With the CareerPath AI Team
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Interested in piloting CareerPath AI for your college placement cell, testing with a student cohort, or discussing startup partnerships? Send an inquiry below.
                </p>
                <div className="pt-2 space-y-2 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-blue-600" />
                    <span>partnerships@careerpath.ai (Demo Contact)</span>
                  </div>
                </div>
              </div>

            <form
              onSubmit={handleContactSubmit}
              className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4"
            >
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700" htmlFor="contactName">
                    Full Name
                  </label>
                  <input
                    id="contactName"
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Your name"
                    className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700" htmlFor="contactEmail">
                    Email Address
                  </label>
                  <input
                    id="contactEmail"
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="you@university.edu"
                    className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700" htmlFor="contactOrg">
                    College / Organization
                  </label>
                  <input
                    id="contactOrg"
                    type="text"
                    value={contactOrg}
                    onChange={(e) => setContactOrg(e.target.value)}
                    placeholder="University or company name"
                    className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700" htmlFor="contactTopic">
                    Inquiry Topic
                  </label>
                  <select
                    id="contactTopic"
                    value={contactTopic}
                    onChange={(e) =>
                      setContactTopic(
                        e.target.value as 'College Partnership' | 'Student Support' | 'General Inquiry'
                      )
                    }
                    className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 outline-none"
                  >
                    <option value="College Partnership">College Partnership / Campus Pilot</option>
                    <option value="Student Support">Student Access & Feedback</option>
                    <option value="General Inquiry">General Inquiry</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700" htmlFor="contactMessage">
                  Message
                </label>
                <textarea
                  id="contactMessage"
                  rows={3}
                  required
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Tell us about your student cohort or inquiry..."
                  className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 outline-none"
                />
              </div>

              {contactError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {contactError}
                </div>
              )}

              {contactSuccess && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                  {contactSuccess}
                </div>
              )}

              <button
                type="submit"
                disabled={contactLoading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {contactLoading ? 'Submitting...' : 'Send Inquiry'}
              </button>
            </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-900">CareerPath AI</span>
            <span aria-hidden="true">·</span>
            <span>Discover Your Potential. Build Your Future.</span>
          </div>
          <div className="flex items-center gap-6">
            <button type="button" onClick={handleOpenApp} className="hover:text-slate-900 cursor-pointer">
              Sign In
            </button>
            <button
              type="button"
              onClick={() => enterDemoMode('progress')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Product Demo
            </button>
            <a href="#contact" className="hover:text-slate-900">
              Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
