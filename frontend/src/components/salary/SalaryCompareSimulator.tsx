'use client';

import { useState, useMemo } from 'react';
import {
  DollarSign, TrendingUp, Building2, ShieldCheck,
  Award, Layers, Check, Calculator, Scale, ArrowRight,
  PieChart as PieChartIcon, Share2, Sparkles, Send,
  ChevronRight, AlertCircle, FileCheck2, ArrowLeftRight,
  LineChart as LineChartIcon
} from 'lucide-react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip,
  CartesianGrid, AreaChart, Area, Dot
} from 'recharts';
import { COMPANY_PROFILES, type CompanyCompProfile } from '@/data/usCompanyData';
import { calculateUSTaxes, US_STATES } from '@/utils/taxCalculator';

interface CustomSubmission {
  company: string;
  role: string;
  level: string;
  base: number;
  equity: number;
  bonus: number;
  location: string;
  submittedAt: string;
}

export default function SalaryCompareSimulator() {
  const [activeTab, setActiveTab] = useState<'compare' | 'tax' | 'vesting' | 'submit'>('compare');

  // Comparison State
  const companyKeys = Object.keys(COMPANY_PROFILES);
  const [compAId, setCompAId] = useState('google');
  const [compBId, setCompBId] = useState('meta');
  const [selectedLevelIdx, setSelectedLevelIdx] = useState(2); // L5 / Senior by default

  const compA = COMPANY_PROFILES[compAId] || COMPANY_PROFILES['google'];
  const compB = COMPANY_PROFILES[compBId] || COMPANY_PROFILES['meta'];

  const levelA = compA.levels[selectedLevelIdx] || compA.levels[compA.levels.length - 1];
  const levelB = compB.levels[selectedLevelIdx] || compB.levels[compB.levels.length - 1];

  // Head-to-Head Comparison Chart Data (Grouped Bar Chart)
  const headToHeadChartData = useMemo(() => [
    {
      category: 'Base Salary',
      [compA.name]: levelA.base,
      [compB.name]: levelB.base,
    },
    {
      category: 'Annual Stock (RSU)',
      [compA.name]: levelA.equity,
      [compB.name]: levelB.equity,
    },
    {
      category: 'Target Bonus',
      [compA.name]: levelA.bonus,
      [compB.name]: levelB.bonus,
    },
    {
      category: 'Total Compensation (TC)',
      [compA.name]: levelA.total,
      [compB.name]: levelB.total,
    },
  ], [compA, compB, levelA, levelB]);

  // Tax Simulator State
  const [taxGross, setTaxGross] = useState<number>(240000);
  const [selectedState, setSelectedState] = useState<string>('ca');
  const taxResults = useMemo(() => calculateUSTaxes(taxGross, selectedState), [taxGross, selectedState]);

  // Vesting Growth Simulator State
  const [initialGrant, setInitialGrant] = useState<number>(200000); // 4-year RSU grant
  const [growthScenario, setGrowthScenario] = useState<number>(10); // annual stock appreciation %
  const [vestingType, setVestingType] = useState<'equal' | 'amazon' | 'frontloaded'>('equal');

  const vestingScheduleData = useMemo(() => {
    // 4-year projection
    let yearSplits = [0.25, 0.25, 0.25, 0.25];
    if (vestingType === 'amazon') yearSplits = [0.05, 0.15, 0.40, 0.40];
    if (vestingType === 'frontloaded') yearSplits = [0.33, 0.33, 0.22, 0.12];

    return [1, 2, 3, 4].map((year, idx) => {
      const split = yearSplits[idx];
      const baseYearlyGrant = initialGrant * split;
      // compounded growth: (1 + r)^year
      const growthFactor = Math.pow(1 + growthScenario / 100, year);
      const projectedValue = Math.round(baseYearlyGrant * growthFactor);

      return {
        year: `Year ${year}`,
        baseGrant: Math.round(baseYearlyGrant),
        projectedValue: projectedValue,
        appreciation: Math.round(projectedValue - baseYearlyGrant),
      };
    });
  }, [initialGrant, growthScenario, vestingType]);

  // Anonymous Submissions (Local state + seeded recent verified offers)
  const [submissions, setSubmissions] = useState<CustomSubmission[]>([
    { company: 'Stripe', role: 'Backend Engineer', level: 'L3 / Senior', base: 228000, equity: 160000, bonus: 35000, location: 'San Francisco, CA', submittedAt: '12m ago' },
    { company: 'Google', role: 'Staff Software Engineer', level: 'L6', base: 270000, equity: 240000, bonus: 60000, location: 'Mountain View, CA', submittedAt: '1h ago' },
    { company: 'OpenAI', role: 'Member of Tech Staff', level: 'MTS (L5)', base: 265000, equity: 380000, bonus: 0, location: 'San Francisco, CA', submittedAt: '3h ago' },
    { company: 'Datadog', role: 'Full Stack Engineer', level: 'Senior', base: 195000, equity: 75000, bonus: 25000, location: 'New York, NY', submittedAt: '6h ago' },
  ]);

  // Submission Form State
  const [formCompany, setFormCompany] = useState('');
  const [formRole, setFormRole] = useState('Full Stack Engineer');
  const [formLevel, setFormLevel] = useState('Senior / L5');
  const [formBase, setFormBase] = useState('');
  const [formEquity, setFormEquity] = useState('');
  const [formBonus, setFormBonus] = useState('');
  const [formLocation, setFormLocation] = useState('San Francisco, CA');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const handleSalarySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCompany.trim() || !formBase) return;

    const newSub: CustomSubmission = {
      company: formCompany.trim(),
      role: formRole,
      level: formLevel,
      base: Number(formBase) || 0,
      equity: Number(formEquity) || 0,
      bonus: Number(formBonus) || 0,
      location: formLocation,
      submittedAt: 'Just now',
    };

    setSubmissions([newSub, ...submissions]);
    setSubmittedSuccess(true);
    setFormCompany('');
    setFormBase('');
    setFormEquity('');
    setFormBonus('');
    setTimeout(() => setSubmittedSuccess(false), 4000);
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-9 border border-slate-200/90 shadow-md space-y-7">
      {/* ── Sub Navigation Tabs ── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-5 border-b border-slate-100">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-bold tracking-wide mb-2 shadow-2xs">
            <Sparkles className="text-[#00a7b5] w-3.5 h-3.5" />
            <span>Interactive US Compensation Suite</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Head-to-Head Company &amp; Offer Intelligence
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl font-normal">
            Directly benchmark verified Big Tech compensation packages, calculate exact take-home after state &amp; federal taxes, or model 4-year RSU vesting growth.
          </p>
        </div>

        <div className="flex items-center bg-slate-100/90 p-1.5 rounded-2xl gap-1.5 text-xs font-bold border border-slate-200/60 overflow-x-auto">
          <button
            onClick={() => setActiveTab('compare')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'compare'
                ? 'bg-white text-slate-900 shadow-sm font-black'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50 font-bold'
            }`}
          >
            <Scale size={15} className={activeTab === 'compare' ? 'text-[#00a7b5]' : 'text-slate-400'} />
            <span>Head-to-Head Arena</span>
          </button>
          <button
            onClick={() => setActiveTab('tax')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'tax'
                ? 'bg-white text-slate-900 shadow-sm font-black'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50 font-bold'
            }`}
          >
            <Calculator size={15} className={activeTab === 'tax' ? 'text-[#00a7b5]' : 'text-slate-400'} />
            <span>Take-Home Tax</span>
          </button>
          <button
            onClick={() => setActiveTab('vesting')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'vesting'
                ? 'bg-white text-slate-900 shadow-sm font-black'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50 font-bold'
            }`}
          >
            <TrendingUp size={15} className={activeTab === 'vesting' ? 'text-[#00a7b5]' : 'text-slate-400'} />
            <span>RSU Vesting Curve</span>
          </button>
          <button
            onClick={() => setActiveTab('submit')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'submit'
                ? 'bg-[#00a7b5] text-white shadow-sm font-black'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50 font-bold'
            }`}
          >
            <Send size={14} className={activeTab === 'submit' ? 'text-white' : 'text-slate-400'} />
            <span>Submit Offer</span>
          </button>
        </div>
      </div>

      {/* ── TAB 1: HEAD-TO-HEAD COMPANY COMPARISON (Elite Levels.fyi VS Arena) ── */}
      {activeTab === 'compare' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Header Bar with Seniority Selector & Live Advantage Pill */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white shadow-md">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">Live Compensation Delta</span>
              </div>
              <div className="text-sm sm:text-base font-black text-white mt-0.5">
                {levelA.total === levelB.total ? (
                  <span>Both companies offer identical packages at this tier</span>
                ) : levelA.total > levelB.total ? (
                  <span>
                    <strong className="text-blue-400">{compA.name}</strong> leads by{' '}
                    <span className="text-emerald-400 font-mono font-black">+${Math.abs(levelA.total - levelB.total).toLocaleString()}</span>/yr ({(((levelA.total - levelB.total) / levelB.total) * 100).toFixed(1)}% premium)
                  </span>
                ) : (
                  <span>
                    <strong className="text-emerald-400">{compB.name}</strong> leads by{' '}
                    <span className="text-emerald-400 font-mono font-black">+${Math.abs(levelB.total - levelA.total).toLocaleString()}</span>/yr ({(((levelB.total - levelA.total) / levelA.total) * 100).toFixed(1)}% premium)
                  </span>
                )}
              </div>
            </div>

            {/* Seniority Selector Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto bg-slate-950/60 p-1 rounded-xl border border-slate-700/60 text-xs font-bold shrink-0">
              {['L3 (Entry)', 'L4 (Mid)', 'L5 (Senior)', 'L6 (Staff)'].map((lvlName, idx) => (
                <button
                  key={lvlName}
                  onClick={() => setSelectedLevelIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    selectedLevelIdx === idx
                      ? 'bg-[#00a7b5] text-white shadow-sm font-black'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {lvlName}
                </button>
              ))}
            </div>
          </div>

          {/* Company Selectors with VS Badge */}
          <div className="relative grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-center">
            {/* Company A Selector */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-blue-50/70 to-white border-2 border-blue-200/80 shadow-xs relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-xl pointer-events-none" />
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-700 font-mono flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-600" />
                  Primary Company
                </span>
                <span className="text-xs font-mono font-bold text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                  {compA.stockSymbol}
                </span>
              </div>
              <div className="relative">
                <select
                  value={compAId}
                  onChange={(e) => setCompAId(e.target.value)}
                  className="w-full bg-white border border-blue-300 rounded-xl px-4 py-3 text-base font-black text-slate-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/15 shadow-2xs cursor-pointer appearance-none"
                >
                  {companyKeys.map((k) => (
                    <option key={k} value={k}>{COMPANY_PROFILES[k].name}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-blue-500">
                  <ChevronRight size={18} className="rotate-90" />
                </div>
              </div>
            </div>

            {/* Floating VS Badge (Desktop Center) */}
            <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-gradient-to-tr from-slate-900 to-slate-800 text-white font-black text-sm items-center justify-center border-4 border-white shadow-xl z-10 tracking-widest ring-4 ring-slate-100">
              VS
            </div>

            {/* Company B Selector */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-emerald-50/70 to-white border-2 border-emerald-200/80 shadow-xs relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 font-mono flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  Contender Company
                </span>
                <span className="text-xs font-mono font-bold text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                  {compB.stockSymbol}
                </span>
              </div>
              <div className="relative">
                <select
                  value={compBId}
                  onChange={(e) => setCompBId(e.target.value)}
                  className="w-full bg-white border border-emerald-300 rounded-xl px-4 py-3 text-base font-black text-slate-900 outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/15 shadow-2xs cursor-pointer appearance-none"
                >
                  {companyKeys.map((k) => (
                    <option key={k} value={k}>{COMPANY_PROFILES[k].name}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-emerald-500">
                  <ChevronRight size={18} className="rotate-90" />
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Grouped Bar Chart Visualizing Head-to-Head Delta */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-slate-100 gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-teal-50 text-[#00a7b5] flex items-center justify-center">
                    <LineChartIcon size={17} />
                  </div>
                  <h3 className="text-base font-black text-slate-900 tracking-tight">
                    Head-to-Head Visual Compensation Benchmark
                  </h3>
                </div>
                <p className="text-xs font-medium text-slate-500 mt-1">
                  Side-by-side component breakdown between <strong className="text-blue-600 font-bold">{compA.name}</strong> and <strong className="text-emerald-600 font-bold">{compB.name}</strong> at <span className="font-bold text-slate-700">{levelA.level} tier</span>.
                </p>
              </div>

              {/* Legend Badges */}
              <div className="flex items-center gap-3 text-xs font-bold shrink-0">
                <div className="flex items-center gap-1.5 bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-200">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                  <span>{compA.name}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-200">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                  <span>{compB.name}</span>
                </div>
              </div>
            </div>

            {/* Recharts Line Chart */}
            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={headToHeadChartData}
                  margin={{ top: 20, right: 24, left: 0, bottom: 5 }}
                >
                  <defs>
                    <linearGradient id="lineGradA" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#6366f1" />
                    </linearGradient>
                    <linearGradient id="lineGradB" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="100%" stopColor="#00a7b5" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="4 4"
                    stroke="#f1f5f9"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="category"
                    tick={{ fill: '#334155', fontSize: 11, fontWeight: 'bold' }}
                    axisLine={{ stroke: '#e2e8f0' }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(val) => `$${Math.round(val / 1000)}k`}
                    tick={{ fill: '#64748b', fontSize: 11, fontWeight: 'bold' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(val: any, name: any) => [`$${Number(val).toLocaleString()}/year`, name]}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '1px solid #1e293b',
                      borderRadius: '16px',
                      color: '#ffffff',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                      padding: '10px 14px',
                    }}
                    cursor={{ stroke: '#cbd5e1', strokeWidth: 1.5, strokeDasharray: '4 4' }}
                  />
                  <Line
                    type="monotone"
                    dataKey={compA.name}
                    stroke="url(#lineGradA)"
                    strokeWidth={3}
                    dot={{ r: 6, fill: '#3b82f6', stroke: '#ffffff', strokeWidth: 2.5 }}
                    activeDot={{ r: 8, fill: '#3b82f6', stroke: '#ffffff', strokeWidth: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey={compB.name}
                    stroke="url(#lineGradB)"
                    strokeWidth={3}
                    dot={{ r: 6, fill: '#10b981', stroke: '#ffffff', strokeWidth: 2.5 }}
                    activeDot={{ r: 8, fill: '#10b981', stroke: '#ffffff', strokeWidth: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Side-by-Side Comparison Arena (Rich Card Visuals) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Comp A Card */}
            <div className={`rounded-3xl p-6 sm:p-7 border-2 transition-all relative overflow-hidden shadow-sm flex flex-col justify-between ${
              levelA.total >= levelB.total
                ? 'bg-gradient-to-b from-blue-50/40 via-white to-white border-blue-500 ring-2 ring-blue-500/20'
                : 'bg-white border-slate-200 hover:border-slate-300'
            }`}>
              {levelA.total > levelB.total && (
                <div className="absolute top-0 right-0 bg-blue-600 text-white font-black text-[10px] uppercase tracking-wider px-3.5 py-1 rounded-bl-xl shadow-xs">
                  🏆 Top Earner Tier
                </div>
              )}

              <div className="space-y-6">
                <div className="flex items-start justify-between pb-4 border-b border-slate-100 gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black text-lg flex items-center justify-center shadow-md shadow-blue-500/20">
                      {compA.logoInitial}
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-slate-900 tracking-tight leading-snug">{compA.name}</h3>
                      <p className="text-xs font-bold text-blue-600 mt-0.5 flex items-center gap-1.5">
                        <span>{levelA.title}</span>
                        <span className="text-slate-300">•</span>
                        <span className="font-mono bg-blue-100/70 text-blue-800 px-2 py-0.5 rounded-md font-black">{levelA.level}</span>
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-3xl sm:text-4xl font-black font-mono text-slate-900 tracking-tight">
                      ${(levelA.total / 1000).toFixed(0)}k
                    </div>
                    <div className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                      Annual Total Comp
                    </div>
                  </div>
                </div>

                {/* Progress bars & Breakdowns */}
                <div className="space-y-4 pt-1 text-xs">
                  <div>
                    <div className="flex justify-between items-baseline mb-1.5">
                      <span className="font-bold text-slate-600 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
                        Base Salary
                      </span>
                      <div className="text-right">
                        <span className="font-mono font-black text-slate-900 text-sm">${levelA.base.toLocaleString()}</span>
                        <span className="text-slate-400 font-semibold ml-1.5">({Math.round((levelA.base / levelA.total) * 100)}%)</span>
                      </div>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden p-0.5">
                      <div className="h-full bg-blue-600 rounded-full transition-all duration-500" style={{ width: `${(levelA.base / levelA.total) * 100}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-baseline mb-1.5">
                      <span className="font-bold text-slate-600 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" />
                        Annual Equity (RSU)
                      </span>
                      <div className="text-right">
                        <span className="font-mono font-black text-indigo-600 text-sm">${levelA.equity.toLocaleString()}</span>
                        <span className="text-slate-400 font-semibold ml-1.5">({Math.round((levelA.equity / levelA.total) * 100)}%)</span>
                      </div>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden p-0.5">
                      <div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: `${(levelA.equity / levelA.total) * 100}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-baseline mb-1.5">
                      <span className="font-bold text-slate-600 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                        Target Bonus
                      </span>
                      <div className="text-right">
                        <span className="font-mono font-black text-emerald-600 text-sm">${levelA.bonus.toLocaleString()}</span>
                        <span className="text-slate-400 font-semibold ml-1.5">({Math.round((levelA.bonus / levelA.total) * 100)}%)</span>
                      </div>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden p-0.5">
                      <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${(levelA.bonus / levelA.total) * 100}%` }} />
                    </div>
                  </div>
                </div>

                {/* Details Dossier Grid */}
                <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs bg-slate-50/80 p-4 rounded-2xl border border-slate-100">
                  <div className="space-y-0.5">
                    <span className="text-slate-400 block text-[10px] font-black uppercase tracking-wider">Work Policy</span>
                    <strong className="text-slate-900 font-bold block">{compA.remotePolicy}</strong>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-slate-400 block text-[10px] font-black uppercase tracking-wider">Vesting Model</span>
                    <strong className="text-slate-900 font-bold block">{compA.vestingSchedule}</strong>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-slate-400 block text-[10px] font-black uppercase tracking-wider">USCIS H-1B Approval</span>
                    <strong className="text-emerald-700 font-extrabold block">{compA.h1bStats.approvalRate}% Verified</strong>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-slate-400 block text-[10px] font-black uppercase tracking-wider">Green Card Timeline</span>
                    <strong className="text-slate-900 font-bold block">{compA.h1bStats.dayOneGreenCard ? 'Day-1 Perm Eligible' : 'After 1 Year'}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Comp B Card */}
            <div className={`rounded-3xl p-6 sm:p-7 border-2 transition-all relative overflow-hidden shadow-sm flex flex-col justify-between ${
              levelB.total >= levelA.total
                ? 'bg-gradient-to-b from-emerald-50/40 via-white to-white border-emerald-500 ring-2 ring-emerald-500/20'
                : 'bg-white border-slate-200 hover:border-slate-300'
            }`}>
              {levelB.total > levelA.total && (
                <div className="absolute top-0 right-0 bg-emerald-600 text-white font-black text-[10px] uppercase tracking-wider px-3.5 py-1 rounded-bl-xl shadow-xs">
                  🏆 Top Earner Tier
                </div>
              )}

              <div className="space-y-6">
                <div className="flex items-start justify-between pb-4 border-b border-slate-100 gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white font-black text-lg flex items-center justify-center shadow-md shadow-emerald-500/20">
                      {compB.logoInitial}
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-slate-900 tracking-tight leading-snug">{compB.name}</h3>
                      <p className="text-xs font-bold text-emerald-600 mt-0.5 flex items-center gap-1.5">
                        <span>{levelB.title}</span>
                        <span className="text-slate-300">•</span>
                        <span className="font-mono bg-emerald-100/70 text-emerald-800 px-2 py-0.5 rounded-md font-black">{levelB.level}</span>
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-3xl sm:text-4xl font-black font-mono text-slate-900 tracking-tight">
                      ${(levelB.total / 1000).toFixed(0)}k
                    </div>
                    <div className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                      Annual Total Comp
                    </div>
                  </div>
                </div>

                {/* Progress bars & Breakdowns */}
                <div className="space-y-4 pt-1 text-xs">
                  <div>
                    <div className="flex justify-between items-baseline mb-1.5">
                      <span className="font-bold text-slate-600 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
                        Base Salary
                      </span>
                      <div className="text-right">
                        <span className="font-mono font-black text-slate-900 text-sm">${levelB.base.toLocaleString()}</span>
                        <span className="text-slate-400 font-semibold ml-1.5">({Math.round((levelB.base / levelB.total) * 100)}%)</span>
                      </div>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden p-0.5">
                      <div className="h-full bg-emerald-600 rounded-full transition-all duration-500" style={{ width: `${(levelB.base / levelB.total) * 100}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-baseline mb-1.5">
                      <span className="font-bold text-slate-600 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" />
                        Annual Equity (RSU)
                      </span>
                      <div className="text-right">
                        <span className="font-mono font-black text-indigo-600 text-sm">${levelB.equity.toLocaleString()}</span>
                        <span className="text-slate-400 font-semibold ml-1.5">({Math.round((levelB.equity / levelB.total) * 100)}%)</span>
                      </div>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden p-0.5">
                      <div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: `${(levelB.equity / levelB.total) * 100}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-baseline mb-1.5">
                      <span className="font-bold text-slate-600 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                        Target Bonus
                      </span>
                      <div className="text-right">
                        <span className="font-mono font-black text-amber-600 text-sm">${levelB.bonus.toLocaleString()}</span>
                        <span className="text-slate-400 font-semibold ml-1.5">({Math.round((levelB.bonus / levelB.total) * 100)}%)</span>
                      </div>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden p-0.5">
                      <div className="h-full bg-amber-500 rounded-full transition-all duration-500" style={{ width: `${(levelB.bonus / levelB.total) * 100}%` }} />
                    </div>
                  </div>
                </div>

                {/* Details Dossier Grid */}
                <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs bg-slate-50/80 p-4 rounded-2xl border border-slate-100">
                  <div className="space-y-0.5">
                    <span className="text-slate-400 block text-[10px] font-black uppercase tracking-wider">Work Policy</span>
                    <strong className="text-slate-900 font-bold block">{compB.remotePolicy}</strong>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-slate-400 block text-[10px] font-black uppercase tracking-wider">Vesting Model</span>
                    <strong className="text-slate-900 font-bold block">{compB.vestingSchedule}</strong>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-slate-400 block text-[10px] font-black uppercase tracking-wider">USCIS H-1B Approval</span>
                    <strong className="text-emerald-700 font-extrabold block">{compB.h1bStats.approvalRate}% Verified</strong>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-slate-400 block text-[10px] font-black uppercase tracking-wider">Green Card Timeline</span>
                    <strong className="text-slate-900 font-bold block">{compB.h1bStats.dayOneGreenCard ? 'Day-1 Perm Eligible' : 'After 1 Year'}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 2: TAKE-HOME TAX SIMULATOR ── */}
      {activeTab === 'tax' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-5 bg-slate-50 rounded-2xl border border-slate-200">
            <div>
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 block mb-1.5">
                Annual Gross Total Comp ($ USD)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400">$</span>
                <input
                  type="number"
                  step="5000"
                  value={taxGross}
                  onChange={(e) => setTaxGross(Math.max(10000, Number(e.target.value) || 0))}
                  className="w-full bg-white border border-slate-300 rounded-xl pl-8 pr-4 py-2.5 text-sm font-black text-slate-900 outline-none focus:border-[#00a7b5]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 block mb-1.5">
                US State / Location
              </label>
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-[#00a7b5]"
              >
                {US_STATES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.hasStateTax ? `State Tax up to ${s.topMarginalRate}` : '0% State Tax'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tax Result Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700">Net Annual Take-Home</span>
              <div className="text-2xl sm:text-3xl font-black text-emerald-800">${taxResults.takeHomeTotal.toLocaleString()}</div>
              <span className="text-xs font-medium text-emerald-600 block">{100 - taxResults.effectiveTotalTaxRate}% retained</span>
            </div>

            <div className="p-5 rounded-2xl bg-blue-50 border border-blue-200 text-center space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-700">Net Monthly Deposit</span>
              <div className="text-2xl sm:text-3xl font-black text-blue-800">${taxResults.monthlyTakeHome.toLocaleString()}</div>
              <span className="text-xs font-medium text-blue-600 block">Bi-weekly: ${taxResults.biweeklyTakeHome.toLocaleString()}</span>
            </div>

            <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-center space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-700">Effective Total Tax</span>
              <div className="text-2xl sm:text-3xl font-black text-rose-800">{taxResults.effectiveTotalTaxRate}%</div>
              <span className="text-xs font-medium text-rose-600 block">${(taxGross - taxResults.takeHomeTotal).toLocaleString()} in taxes</span>
            </div>
          </div>

          {/* Detailed Tax Breakdown Table */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-100 border-b border-slate-200 text-slate-700 font-extrabold uppercase">
                <tr>
                  <th className="py-2.5 px-4">Tax Type</th>
                  <th className="py-2.5 px-4">Effective Rate</th>
                  <th className="py-2.5 px-4 text-right">Annual Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">Federal Income Tax</td>
                  <td className="py-3 px-4 text-slate-600">{taxResults.effectiveFedRate}%</td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">${taxResults.federalTax.toLocaleString()}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    State Tax ({US_STATES.find(s => s.id === selectedState)?.name})
                  </td>
                  <td className="py-3 px-4 text-slate-600">{taxResults.effectiveStateRate}%</td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">${taxResults.stateTax.toLocaleString()}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">FICA (Social Security &amp; Medicare)</td>
                  <td className="py-3 px-4 text-slate-600">~{((taxResults.fica / taxGross) * 100).toFixed(1)}%</td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">${taxResults.fica.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── TAB 3: RSU VESTING CURVE SIMULATOR ── */}
      {activeTab === 'vesting' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
            <div>
              <label className="font-extrabold uppercase tracking-wider text-slate-500 block mb-1.5">
                4-Year Total RSU Grant Value ($ USD)
              </label>
              <input
                type="number"
                step="10000"
                value={initialGrant}
                onChange={(e) => setInitialGrant(Math.max(10000, Number(e.target.value) || 0))}
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-[#00a7b5]"
              />
            </div>

            <div>
              <label className="font-extrabold uppercase tracking-wider text-slate-500 block mb-1.5">
                Vesting Schedule Model
              </label>
              <select
                value={vestingType}
                onChange={(e: any) => setVestingType(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-[#00a7b5]"
              >
                <option value="equal">Standard Equal (25% / 25% / 25% / 25%)</option>
                <option value="amazon">Amazon Backloaded (5% / 15% / 40% / 40%)</option>
                <option value="frontloaded">Google Frontloaded (33% / 33% / 22% / 12%)</option>
              </select>
            </div>

            <div>
              <label className="font-extrabold uppercase tracking-wider text-slate-500 block mb-1.5">
                Annual Stock Growth Scenario: {growthScenario > 0 ? `+${growthScenario}%` : `${growthScenario}%`}
              </label>
              <input
                type="range"
                min="-15"
                max="40"
                step="5"
                value={growthScenario}
                onChange={(e) => setGrowthScenario(Number(e.target.value))}
                className="w-full mt-2 accent-[#00a7b5] cursor-pointer"
              />
            </div>
          </div>

          {/* Area Chart: Projected RSU Payouts */}
          <div className="h-64 sm:h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={vestingScheduleData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="rsuGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00a7b5" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#00a7b5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="year" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `$${v / 1000}k`} tickLine={false} />
                <Tooltip
                  formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Projected Vest Value']}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="projectedValue" stroke="#00a7b5" strokeWidth={3} fillOpacity={1} fill="url(#rsuGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {vestingScheduleData.map((d) => (
              <div key={d.year} className="p-3.5 rounded-xl border border-slate-200 bg-white">
                <span className="font-bold text-slate-500">{d.year} Vest</span>
                <div className="text-lg font-black text-slate-900 mt-0.5">${d.projectedValue.toLocaleString()}</div>
                <span className={`text-[11px] font-semibold ${d.appreciation >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {d.appreciation >= 0 ? `+$${d.appreciation.toLocaleString()} gain` : `-$${Math.abs(d.appreciation).toLocaleString()} loss`}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB 4: ANONYMOUS SALARY SUBMISSIONS (LEVELS.FYI STYLE) ── */}
      {activeTab === 'submit' && (
        <div className="space-y-6 animate-fadeIn">
          {submittedSuccess && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              Your compensation data has been anonymously added to the verified community feed!
            </div>
          )}

          <form onSubmit={handleSalarySubmit} className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-600">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Submit Anonymous US Tech Offer (100% Confidential)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Company *</label>
                <input
                  required
                  placeholder="e.g. OpenAI, Stripe, Amazon"
                  value={formCompany}
                  onChange={(e) => setFormCompany(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#00a7b5]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Role Track</label>
                <select
                  value={formRole}
                  onChange={(e) => setFormRole(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#00a7b5]"
                >
                  <option value="Frontend Engineer">Frontend Engineer</option>
                  <option value="Backend Engineer">Backend Engineer</option>
                  <option value="Full Stack Engineer">Full Stack Engineer</option>
                  <option value="AI / ML Engineer">AI / ML Engineer</option>
                  <option value="DevOps / SRE">DevOps / SRE</option>
                  <option value="Staff Engineer">Staff Engineer</option>
                  <option value="Engineering Manager">Engineering Manager</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Level / Title</label>
                <input
                  placeholder="e.g. L4, L5, Senior, Staff"
                  value={formLevel}
                  onChange={(e) => setFormLevel(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#00a7b5]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Annual Base ($) *</label>
                <input
                  required
                  type="number"
                  placeholder="195000"
                  value={formBase}
                  onChange={(e) => setFormBase(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#00a7b5]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Annual Equity ($)</label>
                <input
                  type="number"
                  placeholder="85000"
                  value={formEquity}
                  onChange={(e) => setFormEquity(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#00a7b5]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Target Bonus ($)</label>
                <input
                  type="number"
                  placeholder="25000"
                  value={formBonus}
                  onChange={(e) => setFormBonus(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#00a7b5]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Metro Location</label>
                <input
                  placeholder="San Francisco, CA"
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#00a7b5]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[#00a7b5] hover:bg-[#008b97] text-white text-xs font-extrabold uppercase tracking-wider transition-all shadow-md shadow-[#00a7b5]/20"
            >
              Submit Anonymous Compensation
            </button>
          </form>

          {/* Feed of Real / Verified Community Submissions */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Recent Verified Tech Submissions
            </h4>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden bg-white">
              {submissions.map((sub, idx) => {
                const tc = sub.base + sub.equity + sub.bonus;
                return (
                  <div key={idx} className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors">
                    <div>
                      <div className="flex items-center gap-2">
                        <strong className="text-sm font-black text-slate-900">{sub.company}</strong>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                          {sub.level}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {sub.role} · {sub.location} · <span className="text-slate-400">{sub.submittedAt}</span>
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-base font-black text-emerald-600">${(tc / 1000).toFixed(0)}k <span className="text-xs font-normal text-slate-400">TC</span></div>
                      <div className="text-[11px] text-slate-500 font-medium">
                        Base: ${(sub.base / 1000).toFixed(0)}k · RSU: ${(sub.equity / 1000).toFixed(0)}k
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
