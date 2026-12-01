import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Bot, Send, Trash2, User } from 'lucide-react';
import { useCareer } from '../context/CareerContext';

const STARTER_PROMPTS = [
  'Which career suits me best based on my profile?',
  'What should I learn after B.Tech CSE?',
  'How can I become an AI engineer?',
  'Which certifications should I complete?',
  'What skills are currently in demand?',
  'Should I choose a job or higher studies?',
];

export function CounselorView() {
  const {
    profile,
    recommendations,
    chatMessages,
    chatLoading,
    chatError,
    geminiConfigured,
    sendCounselorMessage,
    resetCounselorChat,
  } = useCareer();

  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatLoading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || chatLoading) return;
    const text = input;
    setInput('');
    await sendCounselorMessage(text);
  };

  const topMatch = recommendations[0];

  return (
    <div className="grid lg:grid-cols-12 gap-6 h-[calc(100vh-11rem)] min-h-[540px]">
      {/* Left Context Panel */}
      <div className="lg:col-span-4 space-y-4 overflow-y-auto pr-1">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-blue-600 text-xs font-semibold">
            <Bot className="w-4 h-4" />
            <span>Active Profile Context</span>
          </div>
          <div className="text-base font-semibold text-slate-900">{profile.fullName || 'Student'}</div>
          <div className="text-xs text-slate-500 leading-relaxed">
            {profile.degree} · {profile.specialization}
          </div>
          <div className="pt-2.5 border-t border-slate-100 space-y-1.5 text-xs">
            <div className="text-slate-600">
              <span className="text-slate-900 font-medium">Top Match: </span>
              {topMatch ? `${topMatch.career.title} (${topMatch.compatibilityScore}%)` : 'Pending'}
            </div>
            <div className="text-slate-600">
              <span className="text-slate-900 font-medium">Skills: </span>
              {profile.technicalSkills.slice(0, 5).join(', ') || 'None added'}
            </div>
            <div className="text-slate-600">
              <span className="text-slate-900 font-medium">Skill Gaps: </span>
              {topMatch?.missingSkills.slice(0, 4).join(', ') || 'None'}
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">Suggested Questions</h3>
          <div className="space-y-2">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={chatLoading}
                onClick={() => void sendCounselorMessage(prompt)}
                className="w-full text-left px-3 py-2.5 rounded-lg bg-slate-50 hover:bg-blue-50/70 border border-slate-200 hover:border-blue-300 text-xs text-slate-700 hover:text-slate-900 transition-colors cursor-pointer disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Chat Stream */}
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">AI Career Mentor</h2>
            <p className="text-xs text-slate-500">
              Contextualized to your education, Career DNA traits, and skill gaps.
            </p>
          </div>
          {chatMessages.length > 0 && (
            <button
              type="button"
              onClick={resetCounselorChat}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Chat
            </button>
          )}
        </div>

        {geminiConfigured === false && (
          <div className="m-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>
              Gemini API key is not configured on the server yet. Add <code className="font-mono">GEMINI_API_KEY</code> in Settings &gt; Secrets to enable live AI mentor responses.
            </span>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {chatMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-3 py-10">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                <Bot className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                Ask Anything About Your Career Path
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Select a suggested question on the left or ask about career transitions, certifications, portfolio projects, or higher studies vs. full-time roles.
              </p>
            </div>
          ) : (
            chatMessages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-4 h-4 text-blue-400" />
                    </div>
                  )}
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-50 border border-slate-200 text-slate-800'
                    }`}
                  >
                    {msg.content}
                  </div>
                  {isUser && (
                    <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-4 h-4 text-slate-600" />
                    </div>
                  )}
                </div>
              );
            })
          )}

          {chatLoading && (
            <div className="flex gap-3 items-start">
              <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-blue-400" />
              </div>
              <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
                Analyzing your profile and preparing tailored advice...
              </div>
            </div>
          )}

          {chatError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{chatError}</span>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSend} className="p-4 border-t border-slate-200 bg-slate-50/50 flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={1500}
            placeholder="Ask about your career matches, skills to learn, or certifications..."
            className="flex-1 bg-white border border-slate-200 focus:border-blue-600 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || chatLoading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
