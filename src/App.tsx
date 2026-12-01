/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AcademicAnalyzerView } from './components/AcademicAnalyzerView';
import { AssessmentView } from './components/AssessmentView';
import { AuthView } from './components/AuthView';
import { CareerDnaView } from './components/CareerDnaView';
import { CounselorView } from './components/CounselorView';
import { CoursesView } from './components/CoursesView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { InsightsView } from './components/InsightsView';
import { LandingPage } from './components/LandingPage';
import { OnboardingView } from './components/OnboardingView';
import { ProgressView } from './components/ProgressView';
import { RecommendationsView } from './components/RecommendationsView';
import { ReportView } from './components/ReportView';
import { RoadmapView } from './components/RoadmapView';
import { SidebarLayout } from './components/SidebarLayout';
import { SkillGapView } from './components/SkillGapView';
import { CareerProvider, useCareer } from './context/CareerContext';

function AppRouter() {
  const { route, authLoading, dataLoading } = useCareer();

  if (authLoading || dataLoading) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-6">
        <div className="space-y-3 text-center">
          <div className="w-10 h-10 mx-auto rounded-xl bg-slate-900 border-2 border-blue-600 animate-spin" />
          <p className="text-sm font-medium text-slate-600">Loading CareerPath AI workspace...</p>
        </div>
      </div>
    );
  }

  if (route === 'landing') {
    return <LandingPage />;
  }

  if (route === 'auth') {
    return <AuthView />;
  }

  const renderWorkspacePage = () => {
    switch (route) {
      case 'onboarding':
        return <OnboardingView />;
      case 'assessment':
        return <AssessmentView />;
      case 'academics':
        return <AcademicAnalyzerView />;
      case 'career-dna':
        return <CareerDnaView />;
      case 'recommendations':
        return <RecommendationsView />;
      case 'skill-gap':
        return <SkillGapView />;
      case 'roadmap':
        return <RoadmapView />;
      case 'counselor':
        return <CounselorView />;
      case 'courses':
        return <CoursesView />;
      case 'insights':
        return <InsightsView />;
      case 'report':
        return <ReportView />;
      case 'progress':
      default:
        return <ProgressView />;
    }
  };

  return <SidebarLayout>{renderWorkspacePage()}</SidebarLayout>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <CareerProvider>
        <AppRouter />
      </CareerProvider>
    </ErrorBoundary>
  );
}
