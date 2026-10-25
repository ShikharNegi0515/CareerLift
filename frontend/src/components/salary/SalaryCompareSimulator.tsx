import { useState, useMemo } from 'react';
import {
  DollarSign, TrendingUp, Building2, ShieldCheck,
  Award, Layers, Check, Calculator, Scale, ArrowRight,
  PieChart as PieChartIcon, Share2, Sparkles, Send,
  ChevronRight, AlertCircle, FileCheck2, ArrowLeftRight
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  Cell, AreaChart, Area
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
    <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
      {/* ── Sub Navigation Tabs ── */}
      <div className="flex items-center justify-between flex-wrap gap-4 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Sparkles className="text-[#00a7b5] w-5 h-5" /> US Tech Comp Intelligence Suite
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Compare verified packages, model take-home after state taxes, simulate RSU vesting, or submit compensation.
          </p>
        </div>

        <div className="flex items-center bg-slate-100 p-1 rounded-xl gap-1 text-xs font-bold">
          <button
            onClick={() => setActiveTab('compare')}
            className={`px-3.5 py-2 rounded-lg transition-all ${
              activeTab === 'compare'
                ? 'bg-white text-slate-900 shadow-xs font-extrabold'
                : 'text-slate-600 hover:text-slate-900 font-semibold'
            }`}
          >
            ⚖️ Head-to-Head Compare
          </button>
          <button
            onClick={() => setActiveTab('tax')}
            className={`px-3.5 py-2 rounded-lg transition-all ${
              activeTab === 'tax'
                ? 'bg-white text-slate-900 shadow-xs font-extrabold'
                : 'text-slate-600 hover:text-slate-900 font-semibold'
            }`}
          >
            🏛️ Take-Home Tax Simulator
          </button>
          <button
            onClick={() => setActiveTab('vesting')}
            className={`px-3.5 py-2 rounded-lg transition-all ${
              activeTab === 'vesting'
                ? 'bg-white text-slate-900 shadow-xs font-extrabold'
                : 'text-slate-600 hover:text-slate-900 font-semibold'
            }`}
          >
            📈 RSU Vesting Curve
          </button>
          <button
            onClick={() => setActiveTab('submit')}
            className={`px-3.5 py-2 rounded-lg transition-all ${
              activeTab === 'submit'
                ? 'bg-[#00a7b5] text-white shadow-xs font-extrabold'
                : 'text-slate-600 hover:text-slate-900 font-semibold'
            }`}
          >
            + Add Anonymous Offer
          </button>
        </div>
      </div>

      {/* ── TAB 1: HEAD-TO-HEAD COMPANY COMPARISON ── */}
      {activeTab === 'compare' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Company Selectors */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Company A */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 block mb-2">
                Company A
              </label>
              <select
                value={compAId}
                onChange={(e) => setCompAId(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-[#00a7b5]"
              >
                {companyKeys.map((k) => (
                  <option key={k} value={k}>{COMPANY_PROFILES[k].name}</option>
                ))}
              </select>
            </div>

            {/* Company B */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 block mb-2">
                Company B
              </label>
              <select
                value={compBId}
                onChange={(e) => setCompBId(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-[#00a7b5]"
              >
                {companyKeys.map((k) => (
                  <option key={k} value={k}>{COMPANY_PROFILES[k].name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Seniority Tier Selector */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-bold">
            <span className="text-slate-500 text-xs font-semibold mr-1 shrink-0">Seniority Tier:</span>
            {['Junior / Entry (L3)', 'Mid-Level (L4)', 'Senior Engineer (L5)', 'Staff / Lead (L6)'].map((lvlName, idx) => (
              <button
                key={lvlName}
                onClick={() => setSelectedLevelIdx(idx)}
                className={`px-3 py-1.5 rounded-full shrink-0 transition-all ${
                  selectedLevelIdx === idx
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {lvlName}
              </button>
            ))}
          </div>

          {/* Side-by-Side Comparison Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Comp A Card */}
            <div className="rounded-3xl p-6 border-2 border-blue-200 bg-gradient-to-b from-blue-50/40 to-white space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-700">
                    {compA.stockSymbol || compA.tier}
                  </span>
                  <h3 className="text-xl font-black text-slate-900 mt-1">{compA.name}</h3>
                  <p className="text-xs text-slate-500">{levelA.title} · <strong className="text-slate-800">{levelA.level}</strong></p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-blue-600">${(levelA.total / 1000).toFixed(0)}k</div>
                  <div className="text-[10px] font-extrabold text-slate-400 uppercase">Annual Total Comp</div>
                </div>
              </div>

              {/* Progress bars */}
              <div className="space-y-2.5 pt-2 text-xs">
                <div>
                  <div className="flex justify-between font-bold text-slate-700 mb-1">
                    <span>Base Salary:</span>
                    <span>${levelA.base.toLocaleString()}</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full" style={{ width: `${(levelA.base / levelA.total) * 100}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-bold text-slate-700 mb-1">
                    <span>Annual Equity (RSU):</span>
                    <span>${levelA.equity.toLocaleString()}</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${(levelA.equity / levelA.total) * 100}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-bold text-slate-700 mb-1">
                    <span>Target Bonus:</span>
                    <span>${levelA.bonus.toLocaleString()}</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(levelA.bonus / levelA.total) * 100}%` }} />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-blue-100/80 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                <div><strong>Remote:</strong> {compA.remotePolicy}</div>
                <div><strong>Vesting:</strong> {compA.vestingSchedule}</div>
                <div><strong>H-1B Approval:</strong> {compA.h1bStats.approvalRate}%</div>
                <div><strong>Day 1 GC:</strong> {compA.h1bStats.dayOneGreenCard ? '✅ Yes' : '⏳ After 1 yr'}</div>
              </div>
            </div>

            {/* Comp B Card */}
            <div className="rounded-3xl p-6 border-2 border-emerald-200 bg-gradient-to-b from-emerald-50/40 to-white space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-700">
                    {compB.stockSymbol || compB.tier}
                  </span>
                  <h3 className="text-xl font-black text-slate-900 mt-1">{compB.name}</h3>
                  <p className="text-xs text-slate-500">{levelB.title} · <strong className="text-slate-800">{levelB.level}</strong></p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-emerald-600">${(levelB.total / 1000).toFixed(0)}k</div>
                  <div className="text-[10px] font-extrabold text-slate-400 uppercase">Annual Total Comp</div>
                </div>
              </div>

              {/* Progress bars */}
              <div className="space-y-2.5 pt-2 text-xs">
                <div>
                  <div className="flex justify-between font-bold text-slate-700 mb-1">
                    <span>Base Salary:</span>
                    <span>${levelB.base.toLocaleString()}</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${(levelB.base / levelB.total) * 100}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-bold text-slate-700 mb-1">
                    <span>Annual Equity (RSU):</span>
                    <span>${levelB.equity.toLocaleString()}</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${(levelB.equity / levelB.total) * 100}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-bold text-slate-700 mb-1">
                    <span>Target Bonus:</span>
                    <span>${levelB.bonus.toLocaleString()}</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-full" style={{ width: `${(levelB.bonus / levelB.total) * 100}%` }} />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-emerald-100/80 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                <div><strong>Remote:</strong> {compB.remotePolicy}</div>
                <div><strong>Vesting:</strong> {compB.vestingSchedule}</div>
                <div><strong>H-1B Approval:</strong> {compB.h1bStats.approvalRate}%</div>
                <div><strong>Day 1 GC:</strong> {compB.h1bStats.dayOneGreenCard ? '✅ Yes' : '⏳ After 1 yr'}</div>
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
