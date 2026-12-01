import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardCheck } from 'lucide-react';
import { ASSESSMENT_QUESTIONS } from '../data/careerCatalog';
import { useCareer } from '../context/CareerContext';

const LIKERT_OPTIONS = [
  { value: 1, label: 'Strongly Disagree' },
  { value: 2, label: 'Disagree' },
  { value: 3, label: 'Neutral' },
  { value: 4, label: 'Agree' },
  { value: 5, label: 'Strongly Agree' },
];

export function AssessmentView() {
  const { answers, submitAssessmentAnswers } = useCareer();
  const [localAnswers, setLocalAnswers] = useState<Record<string, number>>(() => ({ ...answers }));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const total = ASSESSMENT_QUESTIONS.length;
  const currentQuestion = ASSESSMENT_QUESTIONS[currentIndex];
  const answeredCount = ASSESSMENT_QUESTIONS.filter((q) => typeof localAnswers[q.id] === 'number').length;
  const progressPercent = Math.round((answeredCount / total) * 100);

  const selectAnswer = (value: number) => {
    setValidationError(null);
    setLocalAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }));
    if (currentIndex < total - 1) {
      setTimeout(() => {
        setCurrentIndex((idx) => Math.min(total - 1, idx + 1));
      }, 150);
    }
  };

  const handleSubmit = async () => {
    const firstUnanswered = ASSESSMENT_QUESTIONS.findIndex((q) => typeof localAnswers[q.id] !== 'number');
    if (firstUnanswered !== -1) {
      setCurrentIndex(firstUnanswered);
      setValidationError(`Please answer Question ${firstUnanswered + 1} before submitting.`);
      return;
    }

    setSubmitting(true);
    try {
      await submitAssessmentAnswers(localAnswers);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Career DNA & Aptitude Assessment</h2>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-600">
            {answeredCount} of {total} answered · {progressPercent}%
          </span>
        </div>

        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {ASSESSMENT_QUESTIONS.map((q, idx) => {
            const isAnswered = typeof localAnswers[q.id] === 'number';
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setValidationError(null);
                  setCurrentIndex(idx);
                }}
                aria-label={`Jump to question ${idx + 1}`}
                className={`w-8 h-8 rounded-lg text-xs font-mono tabular-nums font-medium transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-blue-600 text-white border border-blue-600'
                    : isAnswered
                    ? 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100'
                    : 'bg-slate-50 text-slate-500 border border-slate-200 hover:text-slate-900'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-blue-600 font-semibold">
            <span>{currentQuestion.dimensionLabel}</span>
            <span className="font-mono tabular-nums text-slate-500">
              Question {currentIndex + 1} / {total}
            </span>
          </div>
          <h3 className="text-xl font-semibold text-slate-900 leading-snug">
            {currentQuestion.prompt}
          </h3>
          <p className="text-sm text-slate-600">{currentQuestion.helperText}</p>
        </div>

        <div className="space-y-2.5">
          {LIKERT_OPTIONS.map((option) => {
            const selected = localAnswers[currentQuestion.id] === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => selectAnswer(option.value)}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  selected
                    ? 'bg-blue-50 border-blue-600 text-slate-900'
                    : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-mono tabular-nums font-semibold ${
                      selected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {option.value}
                  </span>
                  <span className="text-sm font-medium">{option.label}</span>
                </div>
                {selected && <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />}
              </button>
            );
          })}
        </div>

        {validationError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {validationError}
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-slate-200">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => {
              setValidationError(null);
              setCurrentIndex((idx) => Math.max(0, idx - 1));
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-slate-50 disabled:opacity-40 border border-slate-300 text-sm font-medium text-slate-700 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </button>

          {currentIndex < total - 1 ? (
            <button
              type="button"
              onClick={() => {
                setValidationError(null);
                setCurrentIndex((idx) => Math.min(total - 1, idx + 1));
              }}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-sm font-medium text-white transition-colors cursor-pointer"
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-sm font-semibold text-white transition-colors cursor-pointer"
            >
              {submitting ? 'Calculating Matches...' : 'Submit & View Career Matches'}
              <CheckCircle2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
