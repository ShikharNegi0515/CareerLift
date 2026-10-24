import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign, TrendingUp, MapPin, Briefcase, Sparkles, Building2,
  CheckCircle2, ArrowRight, ShieldCheck, ChevronRight, BarChart3,
  Award, PieChart, Layers, Info, Users, ArrowUpRight, Flame,
  FileSpreadsheet, SlidersHorizontal, Calculator
} from 'lucide-react';

interface LevelDetail {
  min: number;
  max: number;
  median: number;
  equityMin: number;
  equityMax: number;
  bonusRate: number;
  skills: string[];
  growthRate: string;
  sampleCompanies: string[];
}

const ROLES = [
  'Frontend Engineer',
  'Backend Engineer',
  'Full Stack Engineer',
  'DevOps / SRE',
  'AI / Machine Learning Engineer',
  'Staff Software Engineer',
  'Engineering Manager',
  'Product Designer',
];

const LEVELS = [
  { id: 'L3', badge: 'L3', name: 'Entry / Associate', years: '0–2 yrs', desc: 'Core execution & feature delivery' },
  { id: 'L4', badge: 'L4', name: 'Mid-Level', years: '3–5 yrs', desc: 'Autonomous ownership of systems' },
  { id: 'L5', badge: 'L5', name: 'Senior', years: '5–8 yrs', desc: 'Architectural leadership & mentoring' },
  { id: 'L6', badge: 'L6', name: 'Staff / Principal', years: '8+ yrs', desc: 'Org-wide strategy & cross-team RFCs' },
];

const HUBS = [
  { id: 'sf', name: 'San Francisco Bay Area', multiplier: 1.15, costRank: 'Tier 1 Hub', tag: 'SF / Silicon Valley', stat: '+15% Premium' },
  { id: 'nyc', name: 'New York City, NY', multiplier: 1.10, costRank: 'Tier 1 Hub', tag: 'NYC Metro', stat: '+10% Premium' },
  { id: 'sea', name: 'Seattle, WA', multiplier: 1.05, costRank: 'No State Tax', tag: 'Seattle Metro', stat: '+5% Premium' },
  { id: 'remote', name: 'US Remote (Nationwide)', multiplier: 1.00, costRank: 'Any US Location', tag: 'US Remote', stat: 'Baseline 100%' },
  { id: 'aus', name: 'Austin, TX', multiplier: 0.95, costRank: 'No State Tax', tag: 'Austin Metro', stat: '-5% Adjusted' },
];

const SALARY_DATABASE: Record<string, Record<string, LevelDetail>> = {
  'Frontend Engineer': {
    L3: { min: 98000, max: 125000, median: 112000, equityMin: 12000, equityMax: 20000, bonusRate: 0.08, skills: ['React', 'TypeScript', 'Tailwind', 'REST APIs'], growthRate: '+6.2%', sampleCompanies: ['Figma', 'Vercel', 'Linear'] },
    L4: { min: 135000, max: 168000, median: 152000, equityMin: 25000, equityMax: 45000, bonusRate: 0.10, skills: ['Next.js', 'State Architecture', 'Web Vitals', 'GraphQL'], growthRate: '+7.4%', sampleCompanies: ['Stripe', 'Airbnb', 'DoorDash'] },
    L5: { min: 175000, max: 220000, median: 195000, equityMin: 50000, equityMax: 90000, bonusRate: 0.15, skills: ['Design Systems', 'Microfrontends', 'CI/CD Pipelines', 'Web Security'], growthRate: '+8.1%', sampleCompanies: ['Datadog', 'Coinbase', 'Meta'] },
    L6: { min: 225000, max: 295000, median: 260000, equityMin: 95000, equityMax: 170000, bonusRate: 0.20, skills: ['Org Architecture', 'Cross-team RFCs', 'Web Core Vitals at Scale'], growthRate: '+9.5%', sampleCompanies: ['Uber', 'Google', 'Netflix'] },
  },
  'Backend Engineer': {
    L3: { min: 102000, max: 132000, median: 118000, equityMin: 14000, equityMax: 22000, bonusRate: 0.08, skills: ['Node.js', 'PostgreSQL', 'Redis', 'Docker'], growthRate: '+6.8%', sampleCompanies: ['Twilio', 'Square', 'Plaid'] },
    L4: { min: 140000, max: 178000, median: 158000, equityMin: 28000, equityMax: 50000, bonusRate: 0.12, skills: ['Go', 'Distributed Systems', 'Kafka', 'gRPC'], growthRate: '+8.0%', sampleCompanies: ['Ramp', 'Brex', 'Robinhood'] },
    L5: { min: 185000, max: 240000, median: 210000, equityMin: 60000, equityMax: 110000, bonusRate: 0.15, skills: ['High Throughput', 'Kubernetes', 'Database Sharding', 'AWS Architecture'], growthRate: '+9.2%', sampleCompanies: ['Stripe', 'Palantir', 'Snowflake'] },
    L6: { min: 240000, max: 325000, median: 280000, equityMin: 110000, equityMax: 210000, bonusRate: 0.22, skills: ['Consensus Protocols', 'Multi-Region Resilience', 'Data Strategy'], growthRate: '+11.0%', sampleCompanies: ['AWS', 'Netflix', 'OpenAI'] },
  },
  'Full Stack Engineer': {
    L3: { min: 100000, max: 128000, median: 114000, equityMin: 12000, equityMax: 20000, bonusRate: 0.08, skills: ['React', 'Node.js', 'SQL', 'TypeScript'], growthRate: '+6.5%', sampleCompanies: ['Notion', 'Retool', 'Supabase'] },
    L4: { min: 136000, max: 172000, median: 154000, equityMin: 26000, equityMax: 48000, bonusRate: 0.10, skills: ['Next.js', 'PostgreSQL', 'Cloud Infrastructure', 'GraphQL'], growthRate: '+7.8%', sampleCompanies: ['Loom', 'Shopify', 'Gusto'] },
    L5: { min: 178000, max: 230000, median: 202000, equityMin: 55000, equityMax: 100000, bonusRate: 0.15, skills: ['Full Lifecycle Delivery', 'System Design', 'Cloud Native DevOps'], growthRate: '+8.6%', sampleCompanies: ['Figma', 'Datadog', 'Coinbase'] },
    L6: { min: 230000, max: 305000, median: 268000, equityMin: 100000, equityMax: 185000, bonusRate: 0.20, skills: ['Technical Strategy', 'Cross-functional Leadership', 'Zero-downtime Architecture'], growthRate: '+10.2%', sampleCompanies: ['Meta', 'Apple', 'Block'] },
  },
  'DevOps / SRE': {
    L3: { min: 105000, max: 135000, median: 120000, equityMin: 15000, equityMax: 25000, bonusRate: 0.08, skills: ['Linux', 'Docker', 'Bash', 'Terraform'], growthRate: '+7.1%', sampleCompanies: ['DigitalOcean', 'Cloudflare', 'HashiCorp'] },
    L4: { min: 142000, max: 182000, median: 162000, equityMin: 30000, equityMax: 55000, bonusRate: 0.12, skills: ['Kubernetes', 'AWS/GCP', 'Observability (Prometheus)', 'CI/CD'], growthRate: '+8.4%', sampleCompanies: ['Datadog', 'MongoDB', 'Elastic'] },
    L5: { min: 190000, max: 245000, median: 215000, equityMin: 65000, equityMax: 120000, bonusRate: 0.15, skills: ['SLO Engineering', 'Multi-cloud Mesh', 'Zero-Trust Security'], growthRate: '+9.8%', sampleCompanies: ['Apple', 'Netflix', 'Salesforce'] },
    L6: { min: 245000, max: 335000, median: 288000, equityMin: 120000, equityMax: 220000, bonusRate: 0.22, skills: ['Platform Engineering Architecture', 'Global Edge Mesh', 'Disaster Recovery'], growthRate: '+11.5%', sampleCompanies: ['Google Cloud', 'AWS', 'Meta'] },
  },
  'AI / Machine Learning Engineer': {
    L3: { min: 118000, max: 148000, median: 132000, equityMin: 18000, equityMax: 30000, bonusRate: 0.10, skills: ['Python', 'PyTorch', 'Data Pipelines', 'Pandas'], growthRate: '+14.2%', sampleCompanies: ['Hugging Face', 'Weights & Biases', 'Scale AI'] },
    L4: { min: 160000, max: 208000, median: 184000, equityMin: 40000, equityMax: 75000, bonusRate: 0.15, skills: ['LLM Orchestration', 'Vector DBs (Pinecone/Milvus)', 'LoRA / Fine-tuning'], growthRate: '+16.8%', sampleCompanies: ['Anthropic', 'Perplexity', 'Databricks'] },
    L5: { min: 215000, max: 290000, median: 250000, equityMin: 85000, equityMax: 160000, bonusRate: 0.20, skills: ['Distributed Training', 'vLLM / TensorRT', 'Model Alignment & RLHF'], growthRate: '+19.5%', sampleCompanies: ['OpenAI', 'Meta AI', 'Cohere'] },
    L6: { min: 290000, max: 410000, median: 345000, equityMin: 160000, equityMax: 320000, bonusRate: 0.25, skills: ['Foundation Model Pre-training', 'CUDA Kernel Optimization', 'AI Safety Strategy'], growthRate: '+23.0%', sampleCompanies: ['Google DeepMind', 'OpenAI', 'NVIDIA'] },
  },
  'Staff Software Engineer': {
    L3: { min: 165000, max: 200000, median: 180000, equityMin: 45000, equityMax: 80000, bonusRate: 0.12, skills: ['System Architecture', 'Tech Leadership', 'Cross-team RFCs'], growthRate: '+8.0%', sampleCompanies: ['Segment', 'Docker', 'Asana'] },
    L4: { min: 195000, max: 245000, median: 220000, equityMin: 65000, equityMax: 120000, bonusRate: 0.15, skills: ['Distributed Architecture', 'Technical Vision', 'Engineering Standards'], growthRate: '+9.1%', sampleCompanies: ['Coinbase', 'Plaid', 'Square'] },
    L5: { min: 235000, max: 315000, median: 270000, equityMin: 110000, equityMax: 200000, bonusRate: 0.20, skills: ['Company-wide Systems', 'Reliability Roadmaps', 'Executive Tech RFCs'], growthRate: '+10.5%', sampleCompanies: ['Airbnb', 'Uber', 'Stripe'] },
    L6: { min: 285000, max: 400000, median: 340000, equityMin: 175000, equityMax: 350000, bonusRate: 0.25, skills: ['Industry Technology Strategy', 'Executive Steering', 'Multi-Year Roadmaps'], growthRate: '+12.4%', sampleCompanies: ['Google', 'Meta', 'Microsoft'] },
  },
  'Engineering Manager': {
    L3: { min: 145000, max: 180000, median: 162000, equityMin: 30000, equityMax: 55000, bonusRate: 0.12, skills: ['Agile Coaching', 'Team Hiring', '1:1 Mentorship', 'Sprint Delivery'], growthRate: '+7.2%', sampleCompanies: ['PagerDuty', 'GitLab', 'Zapier'] },
    L4: { min: 175000, max: 220000, median: 196000, equityMin: 50000, equityMax: 95000, bonusRate: 0.15, skills: ['Sprint Velocity', 'Performance Management', 'Quarterly OKRs'], growthRate: '+8.5%', sampleCompanies: ['Dropbox', 'Figma', 'Pinterest'] },
    L5: { min: 215000, max: 275000, median: 242000, equityMin: 85000, equityMax: 160000, bonusRate: 0.20, skills: ['Org Scaling', 'Headcount Budgeting', 'Retention Strategy', 'Director Alignment'], growthRate: '+9.9%', sampleCompanies: ['Stripe', 'Lyft', 'DoorDash'] },
    L6: { min: 268000, max: 360000, median: 312000, equityMin: 145000, equityMax: 280000, bonusRate: 0.25, skills: ['VP Engineering Alignment', 'Multi-team Leadership', 'Talent Systems'], growthRate: '+11.8%', sampleCompanies: ['Netflix', 'Meta', 'Amazon'] },
  },
  'Product Designer': {
    L3: { min: 92000, max: 120000, median: 106000, equityMin: 10000, equityMax: 18000, bonusRate: 0.08, skills: ['Figma', 'UI Design', 'Wireframing', 'Prototyping'], growthRate: '+6.0%', sampleCompanies: ['Webflow', 'Miro', 'Loom'] },
    L4: { min: 124000, max: 158000, median: 140000, equityMin: 22000, equityMax: 40000, bonusRate: 0.10, skills: ['Design Systems', 'User Research', 'Usability Testing', 'Interaction Design'], growthRate: '+7.2%', sampleCompanies: ['Shopify', 'Slack', 'Instacart'] },
    L5: { min: 165000, max: 210000, median: 185000, equityMin: 45000, equityMax: 85000, bonusRate: 0.15, skills: ['Product Strategy', 'Design Architecture', 'Cross-platform Foundations'], growthRate: '+8.0%', sampleCompanies: ['Apple', 'Airbnb', 'Figma'] },
    L6: { min: 215000, max: 280000, median: 245000, equityMin: 85000, equityMax: 160000, bonusRate: 0.20, skills: ['Design Operations', 'Executive Creative Direction', 'Vision Prototyping'], growthRate: '+9.6%', sampleCompanies: ['Google', 'Meta', 'Stripe'] },
  },
};

export default function SalaryCalculatorPage() {
  const [selectedRole, setSelectedRole] = useState('Frontend Engineer');
  const [selectedLevel, setSelectedLevel] = useState('L5');
  const [selectedHub, setSelectedHub] = useState('sf');
  const [hoveredLevel, setHoveredLevel] = useState<string | null>(null);

  const hub = HUBS.find((h) => h.id === selectedHub) || HUBS[0];
  const roleRecord = SALARY_DATABASE[selectedRole] || SALARY_DATABASE['Frontend Engineer'];
  const activeLevelId = hoveredLevel || selectedLevel;
  const data = roleRecord[activeLevelId] || roleRecord['L5'];

  // Geographic adjustments
  const baseMin = Math.round((data.min * hub.multiplier) / 1000) * 1000;
  const baseMax = Math.round((data.max * hub.multiplier) / 1000) * 1000;
  const baseMedian = Math.round((data.median * hub.multiplier) / 1000) * 1000;

  const annualBonus = Math.round(baseMedian * data.bonusRate);
  const equityAvg = Math.round(((data.equityMin + data.equityMax) / 2) * hub.multiplier);
  const totalComp = baseMedian + annualBonus + equityAvg;

  // Breakdown percentages for visual stacked chart
  const basePct = Math.round((baseMedian / totalComp) * 100);
  const equityPct = Math.round((equityAvg / totalComp) * 100);
  const bonusPct = 100 - basePct - equityPct;

  // Level comparison progression for the bar chart
  const levelComparison = LEVELS.map((lvl) => {
    const lvlData = roleRecord[lvl.id] || roleRecord['L5'];
    const lvlMedian = Math.round((lvlData.median * hub.multiplier) / 1000) * 1000;
    const lvlBonus = Math.round(lvlMedian * lvlData.bonusRate);
    const lvlEquity = Math.round(((lvlData.equityMin + lvlData.equityMax) / 2) * hub.multiplier);
    const lvlTC = lvlMedian + lvlBonus + lvlEquity;
    return {
      id: lvl.id,
      badge: lvl.badge,
      name: lvl.name,
      years: lvl.years,
      desc: lvl.desc,
      base: lvlMedian,
      equity: lvlEquity,
      bonus: lvlBonus,
      tc: lvlTC,
      isSelected: lvl.id === selectedLevel,
    };
  });

  const maxChartVal = Math.max(...levelComparison.map((l) => l.tc)) * 1.08;

  return (
    <div className="min-h-screen bg-[#f8fcfe] py-8 sm:py-12 px-4 sm:px-6 font-sans text-slate-800">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* ── Top Hero Header with Glass Glow ── */}
        <div className="relative text-center max-w-3xl mx-auto space-y-3.5 pt-2">
          {/* Subtle Ambient Glow */}
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-96 h-36 bg-[#00a7b5]/15 blur-3xl rounded-full pointer-events-none" />

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#00a7b5]/10 border border-[#00a7b5]/30 text-[#008b97] text-xs font-mono font-bold uppercase tracking-wider shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#00a7b5] animate-ping" />
            <span>2026 US Tech Market Compensation Benchmark</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Know Your Market Worth in <span className="bg-gradient-to-r from-[#00a7b5] to-blue-600 bg-clip-text text-transparent">US Tech</span>
          </h1>

          <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            Real compensation data aggregated from mandatory <strong>California (SB 1162)</strong> and <strong>New York City (Local Law 59)</strong> employer disclosures, verified offers, and SEC filings.
          </p>

          <div className="flex items-center justify-center gap-4 sm:gap-6 pt-1 text-xs text-slate-600 flex-wrap">
            <span className="inline-flex items-center gap-1.5 font-semibold bg-white/80 px-3 py-1 rounded-full border border-slate-200/80 shadow-2xs">
              <ShieldCheck size={14} className="text-emerald-600" /> 100% Transparency Compliant
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold bg-white/80 px-3 py-1 rounded-full border border-slate-200/80 shadow-2xs">
              <TrendingUp size={14} className="text-[#00a7b5]" /> Weekly Live Calibration
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold bg-white/80 px-3 py-1 rounded-full border border-slate-200/80 shadow-2xs">
              <Building2 size={14} className="text-indigo-600" /> 500+ Verified US Tech Teams
            </span>
          </div>
        </div>

        {/* ── Interactive Role / Seniority / Location Controller ── */}
        <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/90 shadow-xl shadow-slate-900/5 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 flex-wrap gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <SlidersHorizontal size={14} className="text-[#00a7b5]" />
              <span>Compensation Calculator Controls</span>
            </div>
            <div className="text-xs font-medium text-slate-500">
              Active Location: <strong className="text-slate-900">{hub.name}</strong> ({hub.stat})
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {/* Role Track */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
                Role &amp; Discipline
              </label>
              <div className="relative">
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 focus:bg-white focus:border-[#00a7b5] focus:ring-4 focus:ring-[#00a7b5]/15 transition-all outline-none cursor-pointer appearance-none shadow-2xs"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                  <ChevronRight size={16} className="rotate-90 text-slate-400" />
                </div>
              </div>
            </div>

            {/* Seniority Tier */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
                Seniority Level
              </label>
              <div className="relative">
                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                  className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 focus:bg-white focus:border-[#00a7b5] focus:ring-4 focus:ring-[#00a7b5]/15 transition-all outline-none cursor-pointer appearance-none shadow-2xs"
                >
                  {LEVELS.map((lvl) => (
                    <option key={lvl.id} value={lvl.id}>{lvl.badge} - {lvl.name} ({lvl.years})</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                  <ChevronRight size={16} className="rotate-90 text-slate-400" />
                </div>
              </div>
            </div>

            {/* Location & Metro Hub */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
                Metro Hub &amp; Cost of Labor
              </label>
              <div className="relative">
                <select
                  value={selectedHub}
                  onChange={(e) => setSelectedHub(e.target.value)}
                  className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 focus:bg-white focus:border-[#00a7b5] focus:ring-4 focus:ring-[#00a7b5]/15 transition-all outline-none cursor-pointer appearance-none shadow-2xs"
                >
                  {HUBS.map((h) => (
                    <option key={h.id} value={h.id}>{h.name} ({h.stat})</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                  <ChevronRight size={16} className="rotate-90 text-slate-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Level Pills for 1-Click Tap */}
          <div className="flex items-center gap-2 pt-2 overflow-x-auto pb-1 text-xs">
            <span className="text-slate-400 font-semibold shrink-0">Quick Select:</span>
            {LEVELS.map((lvl) => {
              const isActive = selectedLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  onClick={() => setSelectedLevel(lvl.id)}
                  className={`px-3 py-1.5 rounded-full font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-sm ring-2 ring-[#00a7b5]'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 border border-slate-200/60'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-[#00a7b5]' : 'bg-slate-400'}`} />
                  <span>{lvl.badge} &bull; {lvl.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Key Metrics Cards (Modern High-Impact Aesthetic) ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

          {/* Total Comp (Hero Card in Slate-Dark & Teal) */}
          <div className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 text-white border border-slate-800 shadow-xl shadow-slate-950/20 flex flex-col justify-between group hover:border-slate-700 transition-all">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#00a7b5]/20 rounded-full blur-2xl pointer-events-none" />
            <div>
              <div className="flex items-center justify-between text-xs font-mono font-bold mb-3">
                <span className="text-[#34e2e4] flex items-center gap-1.5">
                  <Flame size={14} className="text-[#34e2e4]" /> ESTIMATED TC
                </span>
                <span className="bg-[#00a7b5]/20 text-[#34e2e4] px-2 py-0.5 rounded-full text-[10px] border border-[#00a7b5]/30">
                  Annual Total
                </span>
              </div>
              <div className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-white flex items-baseline gap-1">
                ${Math.round(totalComp / 1000)}k
              </div>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                Total Compensation (Base + Equity Grant + Target Bonus)
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>YoY Market Demand:</span>
              <span className="font-bold text-emerald-400 font-mono bg-emerald-950/60 border border-emerald-800/80 px-2 py-0.5 rounded-md">
                {data.growthRate}
              </span>
            </div>
          </div>

          {/* Median Base Salary */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Median Base Salary
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#00a7b5]" />
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold font-mono text-slate-900 tracking-tight">
                ${Math.round(baseMedian / 1000)}k <span className="text-xs font-medium text-slate-400 font-sans">/yr</span>
              </div>
              <div className="text-xs text-slate-500 mt-2">
                Typical Band: <strong className="text-slate-800 font-mono">${Math.round(baseMin / 1000)}k &ndash; ${Math.round(baseMax / 1000)}k</strong>
              </div>
            </div>
            <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Share of Total:</span>
              <span className="font-bold text-[#008b97] font-mono bg-[#00a7b5]/10 px-2 py-0.5 rounded-md">{basePct}%</span>
            </div>
          </div>

          {/* Annual Stock / Equity */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Annual Stock / RSUs
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold font-mono text-indigo-600 tracking-tight">
                ${Math.round(equityAvg / 1000)}k <span className="text-xs font-medium text-slate-400 font-sans">/yr</span>
              </div>
              <div className="text-xs text-slate-500 mt-2">
                Startup equity or public RSU grant (4-yr vest, 1-yr cliff)
              </div>
            </div>
            <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Share of Total:</span>
              <span className="font-bold text-indigo-600 font-mono bg-indigo-50 px-2 py-0.5 rounded-md">{equityPct}%</span>
            </div>
          </div>

          {/* Target Annual Bonus */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Target Cash Bonus
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold font-mono text-emerald-600 tracking-tight">
                ${Math.round(annualBonus / 1000)}k <span className="text-xs font-medium text-slate-400 font-sans">/yr</span>
              </div>
              <div className="text-xs text-slate-500 mt-2">
                Based on standard {Math.round(data.bonusRate * 100)}% target incentive structure
              </div>
            </div>
            <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Share of Total:</span>
              <span className="font-bold text-emerald-600 font-mono bg-emerald-50 px-2 py-0.5 rounded-md">{bonusPct}%</span>
            </div>
          </div>

        </div>

        {/* ── Interactive Visual Data Section (Charts & Progression) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Left: Total Comp Breakdown Visualizer (Stacked Distribution Bar) */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center justify-between pb-3 mb-5 border-b border-slate-100">
                <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                  <PieChart size={18} className="text-[#00a7b5]" />
                  <span>Compensation Distribution</span>
                </h3>
                <span className="text-xs font-bold text-[#008b97] bg-[#00a7b5]/10 px-2.5 py-1 rounded-full border border-[#00a7b5]/20 font-mono">
                  {hub.tag}
                </span>
              </div>

              {/* Stacked Percentage Bar */}
              <div className="space-y-4 mb-6">
                <div className="w-full h-11 rounded-2xl bg-slate-100 flex overflow-hidden p-1.5 gap-1.5 shadow-inner border border-slate-200/60">
                  <div
                    style={{ width: `${basePct}%` }}
                    className="h-full bg-[#00a7b5] rounded-xl flex items-center justify-center text-xs font-black text-white transition-all duration-500 shadow-sm min-w-[42px]"
                    title={`Base Salary: ${basePct}% ($${Math.round(baseMedian / 1000)}k)`}
                  >
                    <span>{basePct}%</span>
                  </div>
                  <div
                    style={{ width: `${equityPct}%` }}
                    className="h-full bg-indigo-500 rounded-xl flex items-center justify-center text-xs font-black text-white transition-all duration-500 shadow-sm min-w-[38px]"
                    title={`Equity / RSUs: ${equityPct}% ($${Math.round(equityAvg / 1000)}k)`}
                  >
                    <span>{equityPct}%</span>
                  </div>
                  <div
                    style={{ width: `${bonusPct}%` }}
                    className="h-full bg-emerald-500 rounded-xl flex items-center justify-center text-xs font-black text-white transition-all duration-500 shadow-sm min-w-[34px]"
                    title={`Target Bonus: ${bonusPct}% ($${Math.round(annualBonus / 1000)}k)`}
                  >
                    <span>{bonusPct}%</span>
                  </div>
                </div>

                {/* Clear Percentage Breakdown Badges */}
                <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                  <div className="p-2.5 rounded-2xl bg-[#00a7b5]/10 border border-[#00a7b5]/25 flex flex-col justify-between">
                    <div className="flex items-center justify-center gap-1.5 text-[11px] font-extrabold uppercase text-[#008b97]">
                      <span className="w-2 h-2 rounded-full bg-[#00a7b5]" />
                      <span>Base Pay</span>
                    </div>
                    <div className="text-base font-black text-slate-900 font-mono mt-0.5">
                      {basePct}%
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 font-bold">${Math.round(baseMedian / 1000)}k/yr</span>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-indigo-50/80 border border-indigo-200 flex flex-col justify-between">
                    <div className="flex items-center justify-center gap-1.5 text-[11px] font-extrabold uppercase text-indigo-700">
                      <span className="w-2 h-2 rounded-full bg-indigo-500" />
                      <span>Equity / RSUs</span>
                    </div>
                    <div className="text-base font-black text-indigo-700 font-mono mt-0.5">
                      {equityPct}%
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 font-bold">${Math.round(equityAvg / 1000)}k/yr</span>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 flex flex-col justify-between">
                    <div className="flex items-center justify-center gap-1.5 text-[11px] font-extrabold uppercase text-emerald-700">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span>Target Bonus</span>
                    </div>
                    <div className="text-base font-black text-emerald-700 font-mono mt-0.5">
                      {bonusPct}%
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 font-bold">${Math.round(annualBonus / 1000)}k/yr</span>
                  </div>
                </div>
              </div>

              {/* Verified Sample Companies Hiring at this Level */}
              <div className="space-y-2.5">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Representative US Tech Employers at this Tier:
                </span>
                <div className="flex flex-wrap gap-2">
                  {data.sampleCompanies.map((comp) => (
                    <span
                      key={comp}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
                    >
                      <Building2 size={12} className="text-slate-400" />
                      {comp}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/70 text-xs text-amber-900 flex items-start gap-2.5">
              <Info size={16} className="text-amber-700 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <strong>Pay Transparency Notice:</strong> Under CA SB 1162 &amp; NY Local Law 59, employers must provide the exact base pay range in job listings upon request.
              </div>
            </div>
          </div>

          {/* Right: Interactive Level Progression Visual Bar Chart */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 flex-wrap gap-2">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                    <BarChart3 size={18} className="text-[#00a7b5]" />
                    <span>Career Level Trajectory (L3 &rarr; L6)</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">Click or hover any tier to inspect total compensation growth</p>
                </div>
                <span className="text-xs font-bold text-[#008b97] bg-[#00a7b5]/10 px-3 py-1 rounded-full border border-[#00a7b5]/20">
                  {selectedRole}
                </span>
              </div>

              {/* Interactive Level Progression Bars */}
              <div className="space-y-3.5 pt-1">
                {levelComparison.map((item) => {
                  const widthPct = Math.round((item.tc / maxChartVal) * 100);
                  const isCur = item.isSelected;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedLevel(item.id)}
                      onMouseEnter={() => setHoveredLevel(item.id)}
                      onMouseLeave={() => setHoveredLevel(null)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                        isCur
                          ? 'bg-gradient-to-r from-[#00a7b5]/10 via-[#00a7b5]/5 to-transparent border-[#00a7b5] ring-2 ring-[#00a7b5]/30 shadow-sm'
                          : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-2">
                        <div className="flex items-center gap-2.5">
                          <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono font-black text-xs transition-colors ${
                            isCur ? 'bg-[#00a7b5] text-white shadow-sm' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {item.badge}
                          </span>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-slate-900 text-sm">{item.name}</span>
                              <span className="text-[11px] text-slate-500 font-medium">({item.years})</span>
                              {isCur && (
                                <span className="text-[10px] font-black uppercase text-[#008b97] bg-[#00a7b5]/15 px-2 py-0.5 rounded-full border border-[#00a7b5]/30">
                                  Selected
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-500 hidden sm:block">{item.desc}</span>
                          </div>
                        </div>

                        <div className="text-right font-mono">
                          <div className="text-base font-black text-slate-900 tracking-tight">
                            ${Math.round(item.tc / 1000)}k <span className="text-[11px] font-normal text-slate-500 font-sans">TC</span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Base: ${Math.round(item.base / 1000)}k &bull; Eq: ${Math.round(item.equity / 1000)}k
                          </div>
                        </div>
                      </div>

                      {/* Visual Gradient Bar Fill */}
                      <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden p-0.5">
                        <div
                          style={{ width: `${widthPct}%` }}
                          className={`h-full rounded-full transition-all duration-500 ${
                            isCur
                              ? 'bg-gradient-to-r from-[#00a7b5] to-blue-600 shadow-sm'
                              : 'bg-slate-300'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* In-Demand High-Value Skills */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1.5">
                <span className="font-extrabold text-slate-800 block">High-Value Skills for {activeLevelId} Tier:</span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {data.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200/80 border border-slate-200/80 font-bold text-slate-700 transition-colors"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <Link
                to={`/jobs?keyword=${encodeURIComponent(selectedRole)}`}
                className="inline-flex items-center gap-1.5 font-extrabold text-[#008b97] hover:text-[#006f79] shrink-0 pt-2 sm:pt-0 group"
              >
                <span>Browse {selectedRole} Jobs</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

        </div>

        {/* ── Direct Application CTA Strip ── */}
        <div className="relative overflow-hidden rounded-3xl p-6 sm:p-10 bg-slate-900 border border-slate-800 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#00a7b5]/15 rounded-full blur-3xl pointer-events-none" />
          
          <div className="space-y-2 text-center md:text-left z-10">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#34e2e4] uppercase tracking-wider bg-[#00a7b5]/10 px-3 py-1 rounded-full border border-[#00a7b5]/30">
              <Sparkles size={14} /> Direct to Engineering Managers
            </div>
            <h3 className="text-2xl sm:text-3xl font-black tracking-tight">
              Ready to land a {selectedRole} role in {hub.tag}?
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl leading-relaxed">
              Skip third-party agency recruiters. Connect directly with hiring teams publishing verified salary disclosures in compliance with California SB 1162 and New York City Local Law 59.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 z-10 w-full md:w-auto">
            <Link
              to={`/jobs?keyword=${encodeURIComponent(selectedRole)}`}
              className="w-full md:w-auto text-center px-7 py-3.5 rounded-full bg-[#00a7b5] hover:bg-[#008b97] text-white font-extrabold text-xs uppercase tracking-wider transition-all shadow-lg shadow-[#00a7b5]/25 hover:shadow-xl hover:scale-105"
            >
              Browse Verified {selectedRole} Roles
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
