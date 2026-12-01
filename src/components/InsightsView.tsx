import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, GitCompare, Info, TrendingUp } from 'lucide-react';
import { CAREER_CATALOG, INSIGHTS_SKILLS, INSIGHTS_SOURCES_NOTE } from '../data/careerCatalog';
import { useCareer } from '../context/CareerContext';

export function InsightsView() {
  const { setSelectedCareerId, setRoute } = useCareer();
  const [compareA, setCompareA] = useState(CAREER_CATALOG[0].id);
  const [compareB, setCompareB] = useState(CAREER_CATALOG[2].id);

  const careerA = CAREER_CATALOG.find((c) => c.id === compareA) || CAREER_CATALOG[0];
  const careerB = CAREER_CATALOG.find((c) => c.id === compareB) || CAREER_CATALOG[1];

  return (
    <div className="space-y-6">
      {/* Data Source & Transparency Notice */}
      <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-5 flex items-start gap-3">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <p className="text-xs text-slate-700 leading-relaxed">{INSIGHTS_SOURCES_NOTE}</p>
      </div>

      {/* In-Demand Skills Chart + Emerging Fields */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 text-blue-600 text-xs font-semibold mb-1">
                <BarChart3 className="w-4 h-4" />
                <span>In-Demand Technical Capabilities</span>
              </div>
              <h2 className="text-lg font-bold text-slate-900">Market Demand Index (0–100)</h2>
            </div>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={INSIGHTS_SKILLS} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} />
                <YAxis
                  type="category"
                  dataKey="skill"
                  width={185}
                  tick={{ fill: '#1e293b', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#0f172a',
                  }}
                />
                <Bar dataKey="demandIndex" fill="#2563eb" radius={[0, 6, 6, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-blue-600 text-xs font-semibold">
            <TrendingUp className="w-4 h-4" />
            <span>Fastest-Growing Skill Clusters</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900">Emerging Career Fields</h3>
          <div className="space-y-3">
            {[
              {
                title: 'Applied Generative AI & RAG Systems',
                note: '+48% YoY demand · Production LLM evaluation, structured outputs, and inference cost tuning.',
              },
              {
                title: 'Clinical AI & HealthTech Interoperability',
                note: '+29% YoY demand · Privacy-preserving clinical pipelines and FHIR-compliant analytics.',
              },
              {
                title: 'Cloud Security & Zero-Trust DevSecOps',
                note: '+31% YoY demand · Automated SAST/DAST guardrails, IAM hardening, and threat detection.',
              },
              {
                title: 'MLOps & Scalable AI Infrastructure',
                note: '+29% YoY demand · Containerized model serving, monitoring, and reproducible training.',
              },
            ].map((item) => (
              <div key={item.title} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="text-sm font-semibold text-slate-900">{item.title}</div>
                <div className="text-xs text-slate-600 leading-relaxed">{item.note}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Side-by-Side Career Comparison */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-900 font-semibold text-base">
            <GitCompare className="w-4 h-4 text-blue-600" />
            <span>Side-by-Side Career Comparison</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={compareA}
              onChange={(e) => setCompareA(e.target.value)}
              aria-label="Select first career to compare"
              className="bg-white border border-slate-200 focus:border-blue-600 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
            >
              {CAREER_CATALOG.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            <span className="text-xs text-slate-500">vs.</span>
            <select
              value={compareB}
              onChange={(e) => setCompareB(e.target.value)}
              aria-label="Select second career to compare"
              className="bg-white border border-slate-200 focus:border-blue-600 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none"
            >
              {CAREER_CATALOG.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {[careerA, careerB].map((c) => (
            <div key={c.id} className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-medium text-blue-600">{c.category}</div>
                  <h4 className="text-base font-bold text-slate-900">{c.title}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCareerId(c.id);
                    setRoute('roadmap');
                  }}
                  className="text-xs font-semibold text-blue-600 hover:underline shrink-0 cursor-pointer"
                >
                  View Roadmap →
                </button>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{c.description}</p>
              <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-slate-200 text-xs">
                <div>
                  <div className="text-slate-500">Indicative India Range</div>
                  <div className="font-mono tabular-nums text-slate-900 font-semibold mt-0.5">
                    {c.indicativeSalaryIndia}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Indicative Global Range</div>
                  <div className="font-mono tabular-nums text-slate-900 font-semibold mt-0.5">
                    {c.indicativeSalaryGlobal}
                  </div>
                </div>
              </div>
              <div className="text-xs text-slate-600">
                <span className="text-slate-900 font-medium">Core Skills: </span>
                {c.requiredSkills.map((s) => s.name).join(', ')}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Indicative Compensation & Role Directory Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">
            Career Benchmarks & Indicative Salary Ranges
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Indicative India</th>
                <th className="px-4 py-3 font-medium">Indicative Global</th>
                <th className="px-6 py-3 font-medium">Outlook</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {CAREER_CATALOG.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5 font-medium text-slate-900">{c.title}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">{c.category}</td>
                  <td className="px-4 py-3.5 text-xs font-mono tabular-nums text-blue-600 font-medium">
                    {c.indicativeSalaryIndia}
                  </td>
                  <td className="px-4 py-3.5 text-xs font-mono tabular-nums text-slate-800 font-medium">
                    {c.indicativeSalaryGlobal}
                  </td>
                  <td className="px-6 py-3.5 text-xs text-slate-500">{c.demandOutlook}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
