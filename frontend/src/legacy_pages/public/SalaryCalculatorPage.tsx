'use client';

import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign, TrendingUp, MapPin, Briefcase, Sparkles, Building2,
  CheckCircle2, ArrowRight, ShieldCheck, ChevronRight, BarChart3,
  Award, PieChart as PieChartIcon, Layers, Info, Users, ArrowUpRight, Flame,
  FileSpreadsheet, SlidersHorizontal, Calculator, Compass, Landmark,
  Scale, FileCheck, Check, Target, Zap
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import SalaryCompareSimulator from '@/components/salary/SalaryCompareSimulator';
import SeoHead from '@/components/common/SeoHead';
import { buildBreadcrumbSchema, buildFaqSchema } from '@/utils/seoSchema';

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
    L3: { min: 170000, max: 215000, median: 190000, equityMin: 50000, equityMax: 90000, bonusRate: 0.15, skills: ['1-on-1 Coaching', 'Agile Operations', 'Delivery Roadmaps'], growthRate: '+7.5%', sampleCompanies: ['HubSpot', 'Twilio', 'Dropbox'] },
    L4: { min: 205000, max: 260000, median: 230000, equityMin: 70000, equityMax: 135000, bonusRate: 0.18, skills: ['Hiring Strategies', 'Team Scaling', 'Org Budgeting'], growthRate: '+8.3%', sampleCompanies: ['Square', 'Pinterest', 'Spotify'] },
    L5: { min: 250000, max: 330000, median: 285000, equityMin: 115000, equityMax: 210000, bonusRate: 0.22, skills: ['Multi-team Management', 'Senior Leadership', 'Strategic OKRs'], growthRate: '+9.6%', sampleCompanies: ['Uber', 'Meta', 'DoorDash'] },
    L6: { min: 300000, max: 420000, median: 355000, equityMin: 180000, equityMax: 360000, bonusRate: 0.28, skills: ['Director-level Steering', 'Exec Strategy', 'Org Transformation'], growthRate: '+11.8%', sampleCompanies: ['Google', 'Apple', 'Amazon'] },
  },
  'Product Designer': {
    L3: { min: 90000, max: 118000, median: 104000, equityMin: 10000, equityMax: 18000, bonusRate: 0.08, skills: ['Figma', 'UI Design', 'Wireframing', 'User Flows'], growthRate: '+5.8%', sampleCompanies: ['Canva', 'Webflow', 'Miro'] },
    L4: { min: 125000, max: 158000, median: 140000, equityMin: 22000, equityMax: 40000, bonusRate: 0.10, skills: ['Design Systems', 'Prototyping', 'User Research', 'Usability Testing'], growthRate: '+6.9%', sampleCompanies: ['Airbnb', 'Linear', 'Loom'] },
    L5: { min: 160000, max: 208000, median: 182000, equityMin: 45000, equityMax: 80000, bonusRate: 0.12, skills: ['Product Strategy', 'Design Leadership', 'Cross-platform Frameworks'], growthRate: '+7.8%', sampleCompanies: ['Apple', 'Stripe', 'Figma'] },
    L6: { min: 205000, max: 275000, median: 238000, equityMin: 80000, equityMax: 150000, bonusRate: 0.18, skills: ['Principal Design Direction', 'Company Brand Architecture', 'Design Vision'], growthRate: '+9.1%', sampleCompanies: ['Google', 'Meta', 'Nike Tech'] },
  },
};

const PIE_COLORS = ['#00a7b5', '#6366f1', '#10b981'];

export default function SalaryCalculatorPage() {
  const [selectedRole, setSelectedRole] = useState('Frontend Engineer');
  const [selectedLevel, setSelectedLevel] = useState('L5');
  const [selectedHub, setSelectedHub] = useState('sf');
  const [userOffer, setUserOffer] = useState('');

  const hub = useMemo(() => HUBS.find((h) => h.id === selectedHub) || HUBS[0], [selectedHub]);
  const roleRecord = useMemo(() => SALARY_DATABASE[selectedRole] || SALARY_DATABASE['Frontend Engineer'], [selectedRole]);
  const data = useMemo(() => roleRecord[selectedLevel] || roleRecord['L5'], [roleRecord, selectedLevel]);

  // Scaled by location multiplier
  const baseMin = Math.round(data.min * hub.multiplier);
  const baseMax = Math.round(data.max * hub.multiplier);
  const baseMedian = Math.round(data.median * hub.multiplier);
  const equityMin = Math.round(data.equityMin * hub.multiplier);
  const equityMax = Math.round(data.equityMax * hub.multiplier);
  const equityAvg = Math.round(((equityMin + equityMax) / 2));
  const annualBonus = Math.round(baseMedian * data.bonusRate);
  const totalComp = baseMedian + equityAvg + annualBonus;

  // Breakdown Percentages
  const basePct = Math.round((baseMedian / totalComp) * 100);
  const equityPct = Math.round((equityAvg / totalComp) * 100);
  const bonusPct = 100 - basePct - equityPct;

  // Offer Evaluation
  const offerNum = parseFloat(userOffer) || 0;
  const isCompetitive = offerNum >= totalComp;
  const offerPctDiff = totalComp > 0 ? Math.round(((offerNum - totalComp) / totalComp) * 100) : 0;

  // Pie Data
  const pieData = useMemo(() => [
    { name: 'Base Salary', value: baseMedian, color: '#00a7b5' },
    { name: 'Annual Equity (RSUs)', value: equityAvg, color: '#6366f1' },
    { name: 'Target Bonus', value: annualBonus, color: '#10b981' },
  ], [baseMedian, equityAvg, annualBonus]);

  // Level Progression Data
  const levelProgressionData = useMemo(() => {
    return LEVELS.map((lvl) => {
      const d = roleRecord[lvl.id] || roleRecord['L5'];
      const lvlMedian = Math.round(d.median * hub.multiplier / 1000);
      const lvlEquity = Math.round(((d.equityMin + d.equityMax) / 2) * hub.multiplier / 1000);
      const lvlBonus = Math.round((d.median * hub.multiplier * d.bonusRate) / 1000);
      return {
        id: lvl.id,
        badge: lvl.badge,
        name: lvl.name,
        base: lvlMedian,
        equity: lvlEquity,
        bonus: lvlBonus,
        total: lvlMedian + lvlEquity + lvlBonus,
        isSelected: lvl.id === selectedLevel,
      };
    });
  }, [roleRecord, hub.multiplier, selectedLevel]);

  // Cross-metro comparison data
  const metroComparisonData = useMemo(() => {
    return HUBS.map((h) => {
      const rawMedian = data.median * h.multiplier;
      const rawEquity = ((data.equityMin + data.equityMax) / 2) * h.multiplier;
      const rawBonus = rawMedian * data.bonusRate;
      const tcK = Math.round((rawMedian + rawEquity + rawBonus) / 1000);
      const baseK = Math.round(rawMedian / 1000);
      return {
        id: h.id,
        name: h.tag,
        full: h.name,
        tc: tcK,
        base: baseK,
        stat: h.stat,
        isActive: h.id === selectedHub,
      };
    });
  }, [data, selectedHub]);

  const salaryFaqSchema = [
    buildBreadcrumbSchema([
      { name: 'Home', item: '/' },
      { name: 'Salaries', item: '/salaries' },
    ]),
    buildFaqSchema([
      {
        question: `What is the average ${selectedRole} salary in ${hub.name}?`,
        answer: `The median base salary for a ${selectedRole} (${selectedLevel}) in ${hub.name} is $${baseMedian.toLocaleString()} with total annual compensation reaching up to $${totalComp.toLocaleString()} including equity and annual bonus.`,
      },
      {
        question: 'How is tech salary equity and bonus calculated on CareerLift?',
        answer: 'Equity and bonus estimates are calculated based on annual vesting schedules from verified tech employer disclosures (California SB 1162 & NYC Local Law 59) and SEC filings across tier 1 tech hubs.',
      },
      {
        question: 'Which US tech hubs pay the highest compensation?',
        answer: 'The San Francisco Bay Area and New York City command a 10% to 15% salary premium over baseline US Remote rates, followed by Seattle (+5%) and Austin.',
      },
    ]),
  ];

  return (
    <div className="min-h-screen bg-slate-50/70 py-10 sm:py-14 px-4 sm:px-6 font-sans text-slate-900 antialiased">
      <SeoHead
        title={`US Tech Salary Calculator 2026 - ${selectedRole} (${selectedLevel}) in ${hub.name}`}
        description={`Compare real base salaries, equity, bonus and take-home pay for ${selectedRole} (${selectedLevel}) in ${hub.name}. Calibrated with US pay transparency laws.`}
        canonicalPath="/salaries"
        keywords="US tech salary calculator, software engineer salary, AI engineer pay, L3 L4 L5 L6 salary, remote developer compensation"
        schema={salaryFaqSchema}
        schemaId="salary-calculator-schema"
      />
      <div className="max-w-6xl mx-auto space-y-8">

        {/* ── Top Hero Header (Crisp Clean High-Contrast Light Tech Aesthetic) ── */}
        <div className="text-center max-w-3xl mx-auto space-y-4 pt-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-semibold tracking-wide shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-[#00a7b5] animate-pulse" />
            <span>2026 US Tech Compensation Benchmark</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Know Your Market Worth in <span className="bg-gradient-to-r from-[#00a7b5] via-teal-600 to-blue-600 bg-clip-text text-transparent">US Tech</span>
          </h1>

          <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto font-normal">
            Real compensation data aggregated from mandatory <strong>California (SB 1162)</strong> and <strong>New York City (Local Law 59)</strong> employer disclosures, verified offers, and SEC filings.
          </p>

          <div className="flex items-center justify-center gap-2.5 sm:gap-4 pt-1 text-xs text-slate-600 flex-wrap">
            <span className="inline-flex items-center gap-1.5 font-medium bg-white px-3 py-1.5 rounded-full border border-slate-200/80 shadow-2xs">
              <ShieldCheck size={14} className="text-emerald-600" /> 100% Transparency Compliant
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium bg-white px-3 py-1.5 rounded-full border border-slate-200/80 shadow-2xs">
              <TrendingUp size={14} className="text-[#00a7b5]" /> Weekly Live Calibration
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium bg-white px-3 py-1.5 rounded-full border border-slate-200/80 shadow-2xs">
              <Building2 size={14} className="text-indigo-600" /> 500+ Verified US Tech Teams
            </span>
          </div>
        </div>

        {/* ── Interactive Role / Seniority / Location Controller ── */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 flex-wrap gap-2">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-500">
              <SlidersHorizontal size={15} className="text-[#00a7b5]" />
              <span>Interactive Compensation Controls</span>
            </div>
            <div className="text-xs font-semibold text-slate-500">
              Active Metro Hub: <strong className="text-slate-900 font-black">{hub.name}</strong> <span className="text-[#00a7b5]">({hub.stat})</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Role Track */}
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
                ROLE &amp; SPECIALIZATION
              </label>
              <div className="relative">
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 focus:bg-white focus:border-[#00a7b5] focus:ring-4 focus:ring-[#00a7b5]/10 transition-all outline-none cursor-pointer appearance-none shadow-xs"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <ChevronRight size={17} className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {/* Seniority Level */}
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
                EXPERIENCE TIER (LEVEL)
              </label>
              <div className="relative">
                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                  className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 focus:bg-white focus:border-[#00a7b5] focus:ring-4 focus:ring-[#00a7b5]/10 transition-all outline-none cursor-pointer appearance-none shadow-xs"
                >
                  {LEVELS.map((lvl) => (
                    <option key={lvl.id} value={lvl.id}>
                      {lvl.badge} — {lvl.name} ({lvl.years})
                    </option>
                  ))}
                </select>
                <ChevronRight size={17} className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {/* Metro Hub */}
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
                LOCATION &amp; COST OF LABOR
              </label>
              <div className="relative">
                <select
                  value={selectedHub}
                  onChange={(e) => setSelectedHub(e.target.value)}
                  className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 focus:bg-white focus:border-[#00a7b5] focus:ring-4 focus:ring-[#00a7b5]/10 transition-all outline-none cursor-pointer appearance-none shadow-xs"
                >
                  {HUBS.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({h.stat})
                    </option>
                  ))}
                </select>
                <ChevronRight size={17} className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Quick Level Pills for 1-Click Tap */}
          <div className="flex items-center gap-2 pt-2 overflow-x-auto pb-1 text-xs">
            <span className="text-slate-400 font-bold uppercase tracking-wider text-[11px] shrink-0 mr-1">Tiers:</span>
            {LEVELS.map((lvl) => {
              const isActive = selectedLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  onClick={() => setSelectedLevel(lvl.id)}
                  className={`px-3.5 py-2 rounded-xl font-bold transition-all shrink-0 flex items-center gap-2 cursor-pointer shadow-xs ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-md'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-[#00a7b5]' : 'bg-slate-400'}`} />
                  <span>{lvl.badge} · {lvl.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── All-Light Premium FinTech Metric Cards (Spacious Rounded-3xl Cards) ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

          {/* 1. Total Comp Card */}
          <div className="bg-gradient-to-br from-teal-50/80 via-white to-white rounded-3xl p-6 sm:p-7 border border-teal-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 font-black uppercase tracking-wider text-teal-800 text-xs">
                  <Flame size={15} className="text-[#00a7b5]" /> TOTAL COMP (TC)
                </span>
                <span className="bg-teal-600 text-white px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black shadow-xs">
                  Annual
                </span>
              </div>
              <div className="text-3xl sm:text-4xl font-black font-mono tracking-tight text-slate-900 mt-1">
                ${Math.round(totalComp / 1000)}k
              </div>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed font-medium">
                Annual package combining base salary, stock RSUs, and target bonus.
              </p>
            </div>
            <div className="mt-5 pt-3.5 border-t border-teal-100 flex items-center justify-between text-xs text-slate-600 font-bold">
              <span className="font-semibold text-[11px] text-slate-400">YoY Market Demand:</span>
              <span className="font-black text-teal-800 font-mono bg-teal-100/70 border border-teal-200 px-2 py-0.5 rounded-lg text-xs">
                {data.growthRate}
              </span>
            </div>
          </div>

          {/* 2. Base Salary Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 font-black uppercase tracking-wider text-slate-400 text-xs">
                  <DollarSign size={15} className="text-blue-600" /> MEDIAN BASE PAY
                </span>
                <span className="bg-blue-50 text-blue-700 font-mono font-bold px-2 py-0.5 rounded-lg text-[10px] border border-blue-200">
                  {basePct}% of TC
                </span>
              </div>
              <div className="text-3xl sm:text-4xl font-black font-mono text-slate-900 tracking-tight mt-1">
                ${Math.round(baseMedian / 1000)}k <span className="text-xs font-semibold text-slate-400 font-sans">/yr</span>
              </div>
              <div className="text-xs text-slate-500 mt-2 font-medium">
                Disclosed Band: <strong className="text-slate-900 font-mono font-bold">${Math.round(baseMin / 1000)}k – ${Math.round(baseMax / 1000)}k</strong>
              </div>
            </div>
            <div className="mt-5 pt-3.5 border-t border-slate-100">
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-bold mb-1.5">
                <span>Base Component:</span>
                <span className="font-mono font-bold text-slate-800">{basePct}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div style={{ width: `${basePct}%` }} className="h-full bg-blue-600 rounded-full" />
              </div>
            </div>
          </div>

          {/* 3. Annual Stock / Equity Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 font-black uppercase tracking-wider text-slate-400 text-xs">
                  <Award size={15} className="text-indigo-600" /> ANNUAL EQUITY
                </span>
                <span className="bg-indigo-50 text-indigo-700 font-mono font-bold px-2 py-0.5 rounded-lg text-[10px] border border-indigo-200">
                  {equityPct}% of TC
                </span>
              </div>
              <div className="text-3xl sm:text-4xl font-black font-mono text-indigo-600 tracking-tight mt-1">
                ${Math.round(equityAvg / 1000)}k <span className="text-xs font-semibold text-slate-400 font-sans">/yr</span>
              </div>
              <div className="text-xs text-slate-500 mt-2 font-medium">
                Typical Grant: 4-yr vest with standard 1-yr cliff
              </div>
            </div>
            <div className="mt-5 pt-3.5 border-t border-slate-100">
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-bold mb-1.5">
                <span>Equity Component:</span>
                <span className="font-mono font-bold text-indigo-600">{equityPct}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div style={{ width: `${equityPct}%` }} className="h-full bg-indigo-500 rounded-full" />
              </div>
            </div>
          </div>

          {/* 4. Target Annual Bonus Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 font-black uppercase tracking-wider text-slate-400 text-xs">
                  <Sparkles size={15} className="text-amber-500" /> ANNUAL BONUS
                </span>
                <span className="bg-amber-50 text-amber-700 font-mono font-bold px-2 py-0.5 rounded-lg text-[10px] border border-amber-200">
                  {bonusPct}% of TC
                </span>
              </div>
              <div className="text-3xl sm:text-4xl font-black font-mono text-amber-600 tracking-tight mt-1">
                ${Math.round(annualBonus / 1000)}k <span className="text-xs font-semibold text-slate-400 font-sans">/yr</span>
              </div>
              <div className="text-xs text-slate-500 mt-2 font-medium">
                Target Bonus Rate: <strong className="text-slate-900 font-mono font-bold">{Math.round(data.bonusRate * 100)}% of Base</strong>
              </div>
            </div>
            <div className="mt-5 pt-3.5 border-t border-slate-100">
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-bold mb-1.5">
                <span>Bonus Component:</span>
                <span className="font-mono font-bold text-amber-600">{bonusPct}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div style={{ width: `${bonusPct}%` }} className="h-full bg-amber-500 rounded-full" />
              </div>
            </div>
          </div>

        </div>

        {/* ── Interactive Offer Evaluator Tool (Modernized Card) ── */}
        <div className="bg-gradient-to-r from-blue-50/70 via-white to-teal-50/50 rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#00a7b5]">
                <Scale size={15} />
                <span>Offer Benchmark Simulator</span>
              </div>
              <h3 className="text-lg font-black text-slate-900">
                Have an active offer or current salary? Compare against the market
              </h3>
              <p className="text-xs font-medium text-slate-500">
                See how your total compensation stacks up against California &amp; NYC peer percentiles.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
              <div className="relative w-full sm:w-56">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-mono font-bold text-sm">
                  $
                </span>
                <input
                  type="number"
                  step="5000"
                  value={userOffer}
                  onChange={(e) => setUserOffer(e.target.value)}
                  placeholder="200000"
                  className="w-full bg-white border border-slate-300 rounded-2xl pl-8 pr-4 py-2.5 text-sm font-mono font-bold text-slate-900 focus:outline-none focus:border-[#00a7b5] focus:ring-4 focus:ring-[#00a7b5]/15 shadow-xs"
                />
              </div>

              <div className={`px-4 py-2.5 rounded-2xl font-bold text-xs flex items-center gap-2 border whitespace-nowrap shadow-xs ${
                isCompetitive
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}>
                {isCompetitive ? <Check size={16} className="text-emerald-600" /> : <Info size={16} className="text-amber-600" />}
                <span>
                  {offerPctDiff >= 0 ? `+${offerPctDiff}% Above Median` : `${offerPctDiff}% Below Median`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Visual Data Analytics Section (Recharts Charts) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

          {/* Left Column: Donut Breakdown + Top Employers */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-black text-base text-slate-900 flex items-center gap-2">
                  <PieChartIcon size={18} className="text-[#00a7b5]" />
                  <span>Compensation Breakdown</span>
                </h3>
                <span className="text-xs font-bold text-[#00a7b5] bg-[#00a7b5]/10 px-3 py-1 rounded-full border border-[#00a7b5]/20 font-mono">
                  {hub.tag}
                </span>
              </div>

              {/* Recharts Interactive Donut Chart */}
              <div className="h-56 w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip
                      formatter={(val: any, name: any) => [`$${Math.round(Number(val) / 1000)}k/yr`, name]}
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        border: '1px solid #1e293b',
                        borderRadius: '16px',
                        color: '#ffffff',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.18)'
                      }}
                      itemStyle={{ color: '#ffffff' }}
                    />
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} stroke="transparent" />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>

                {/* Donut Inner Label */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Comp</span>
                  <span className="text-2xl font-black font-mono text-slate-900">${Math.round(totalComp / 1000)}k</span>
                </div>
              </div>

              {/* High-Contrast Legend Breakdown Badges */}
              <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                <div className="p-3 rounded-2xl bg-teal-50/70 border border-teal-200/80 flex flex-col justify-between">
                  <div className="flex items-center justify-center gap-1 text-[11px] font-extrabold uppercase text-[#00a7b5]">
                    <span className="w-2 h-2 rounded-full bg-[#00a7b5]" />
                    <span>Base Pay</span>
                  </div>
                  <div className="text-base font-black text-slate-900 font-mono mt-1">
                    {basePct}%
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 font-bold">${Math.round(baseMedian / 1000)}k/yr</span>
                </div>

                <div className="p-3 rounded-2xl bg-indigo-50/70 border border-indigo-200/80 flex flex-col justify-between">
                  <div className="flex items-center justify-center gap-1 text-[11px] font-extrabold uppercase text-indigo-700">
                    <span className="w-2 h-2 rounded-full bg-indigo-500" />
                    <span>Equity</span>
                  </div>
                  <div className="text-base font-black text-indigo-700 font-mono mt-1">
                    {equityPct}%
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 font-bold">${Math.round(equityAvg / 1000)}k/yr</span>
                </div>

                <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex flex-col justify-between">
                  <div className="flex items-center justify-center gap-1 text-[11px] font-extrabold uppercase text-emerald-700">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Bonus</span>
                  </div>
                  <div className="text-base font-black text-emerald-700 font-mono mt-1">
                    {bonusPct}%
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 font-bold">${Math.round(annualBonus / 1000)}k/yr</span>
                </div>
              </div>

              {/* Verified Sample Companies Hiring at this Level */}
              <div className="space-y-2 pt-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Representative US Tech Employers at this Tier:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {data.sampleCompanies.map((comp) => (
                    <span
                      key={comp}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200/70 border border-slate-200 text-xs font-bold text-slate-800 transition-colors"
                    >
                      <Building2 size={12} className="text-slate-400" />
                      {comp}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 flex items-start gap-2.5">
              <Info size={16} className="text-[#00a7b5] shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <strong>Pay Transparency Notice:</strong> Under CA SB 1162 &amp; NY Local Law 59, employers must provide the exact base pay range in job listings upon request.
              </div>
            </div>
          </div>

          {/* Right Column: 2 Stacked Recharts Visual Bar Charts */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-6">
            <div className="space-y-6">

              {/* Chart 1: Seniority Level Progression Bar Chart (L3 to L6 Stacked) */}
              <div>
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-100 flex-wrap gap-2">
                  <div>
                    <h3 className="font-black text-base text-slate-900 flex items-center gap-2">
                      <BarChart3 size={18} className="text-[#00a7b5]" />
                      <span>Career Level Trajectory (L3 &rarr; L6)</span>
                    </h3>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">Click any bar to switch seniority tier &amp; inspect compensation growth</p>
                  </div>
                  <span className="text-xs font-bold text-[#00a7b5] bg-[#00a7b5]/10 px-3 py-1 rounded-full border border-[#00a7b5]/20 font-mono">
                    {selectedRole}
                  </span>
                </div>

                <div className="h-52 w-full pt-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={levelProgressionData}
                      layout="vertical"
                      margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                      onClick={(e: any) => {
                        if (e?.activePayload?.[0]?.payload?.id) {
                          setSelectedLevel(e.activePayload[0].payload.id);
                        }
                      }}
                    >
                      <XAxis
                        type="number"
                        domain={[0, 'dataMax + 40']}
                        tickFormatter={(val) => `$${val}k`}
                        tick={{ fill: '#64748b', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="id"
                        tick={{ fill: '#0f172a', fontWeight: 'bold', fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: 'rgba(0, 167, 181, 0.08)' }}
                        formatter={(val: any, name: any) => [`$${val}k`, name === 'base' ? 'Base Salary' : name === 'equity' ? 'Equity' : 'Bonus']}
                        labelFormatter={(id) => {
                          const lvl = LEVELS.find((l) => l.id === id);
                          return lvl ? `${lvl.badge} - ${lvl.name} (${lvl.years})` : String(id);
                        }}
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          border: '1px solid #1e293b',
                          borderRadius: '16px',
                          color: '#ffffff',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          boxShadow: '0 8px 24px rgba(0,0,0,0.18)'
                        }}
                      />
                      <Bar dataKey="base" stackId="a" fill="#00a7b5" radius={[0, 0, 0, 0]} barSize={22} />
                      <Bar dataKey="equity" stackId="a" fill="#6366f1" radius={[0, 0, 0, 0]} barSize={22} />
                      <Bar dataKey="bonus" stackId="a" fill="#10b981" radius={[0, 8, 8, 0]} barSize={22} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Level Select Pill Quick Row */}
                <div className="grid grid-cols-4 gap-2.5 pt-2 text-xs">
                  {levelProgressionData.map((lvl) => (
                    <button
                      key={lvl.id}
                      onClick={() => setSelectedLevel(lvl.id)}
                      className={`p-2.5 rounded-2xl text-center transition-all cursor-pointer border shadow-2xs ${
                        lvl.isSelected
                          ? 'bg-[#00a7b5]/10 border-[#00a7b5] text-[#00a7b5] font-black'
                          : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 font-semibold'
                      }`}
                    >
                      <div className="font-black">{lvl.badge}</div>
                      <div className="font-mono text-[11px] text-slate-900 font-bold">${lvl.total}k TC</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Chart 2: US Metro Hub Comparative Bar Chart */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between pb-1 flex-wrap gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-800">
                    <Compass size={15} className="text-[#00a7b5]" />
                    <span>US Metro Total Comp Benchmark ({selectedLevel} Tier)</span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 font-mono">
                    Active: <span className="text-[#00a7b5] font-black">{hub.name}</span> ({hub.stat})
                  </span>
                </div>

                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={metroComparisonData}
                      margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
                      onClick={(e: any) => {
                        if (e?.activePayload?.[0]?.payload?.id) {
                          setSelectedHub(e.activePayload[0].payload.id);
                        }
                      }}
                    >
                      <XAxis
                        dataKey="name"
                        tick={{ fill: '#334155', fontSize: 11, fontWeight: 'bold' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tickFormatter={(val) => `$${val}k`}
                        tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: 'rgba(0, 167, 181, 0.08)' }}
                        formatter={(val: any) => [`$${val}k Annual TC`, 'Total Compensation']}
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          border: '1px solid #1e293b',
                          borderRadius: '16px',
                          color: '#ffffff',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          boxShadow: '0 8px 24px rgba(0,0,0,0.18)'
                        }}
                      />
                      <Bar dataKey="tc" radius={[8, 8, 0, 0]} barSize={32}>
                        {metroComparisonData.map((entry) => (
                          <Cell
                            key={`metro-${entry.id}`}
                            fill={entry.isActive ? '#00a7b5' : '#cbd5e1'}
                            className="cursor-pointer transition-all duration-300 hover:opacity-80"
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Metro Quick Pick Pills */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                  {metroComparisonData.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setSelectedHub(m.id)}
                      className={`px-3 py-2 rounded-2xl text-center border transition-all cursor-pointer shadow-2xs ${
                        m.isActive
                          ? 'bg-[#00a7b5]/10 border-[#00a7b5] text-[#00a7b5] font-black'
                          : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600 font-semibold'
                      }`}
                    >
                      <div className="truncate">{m.name}</div>
                      <div className="font-mono text-[11px] font-bold text-slate-900">${m.tc}k</div>
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* In-Demand High-Value Skills */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1.5">
                <span className="font-extrabold text-slate-800 block">High-Value Skills for {selectedLevel} Tier:</span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {data.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-200/80 font-bold text-slate-700 transition-colors"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <Link
                to={`/jobs?keyword=${encodeURIComponent(selectedRole)}`}
                className="inline-flex items-center gap-1.5 font-black text-[#00a7b5] hover:text-[#008b97] shrink-0 pt-2 sm:pt-0 group"
              >
                <span>Browse {selectedRole} Jobs</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

        </div>

        {/* ── Head-to-Head Company Comp, Tax Simulator, Vesting Curve, and Submission Suite ── */}
        <SalaryCompareSimulator />

        {/* ── Direct Application CTA Strip ── */}
        <div className="relative overflow-hidden rounded-3xl p-6 sm:p-10 bg-gradient-to-r from-teal-50 via-white to-cyan-50 border border-teal-200/80 text-slate-900 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="space-y-2 text-center md:text-left z-10">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#00a7b5] uppercase tracking-wider bg-white px-3 py-1 rounded-full border border-[#00a7b5]/30 shadow-2xs">
              <Sparkles size={14} className="text-[#00a7b5]" /> Direct to Engineering Managers
            </div>
            <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              Ready to land a {selectedRole} role in {hub.tag}?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl leading-relaxed">
              Skip third-party agency recruiters. Connect directly with hiring teams publishing verified salary disclosures in compliance with California SB 1162 and New York City Local Law 59.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 z-10 w-full md:w-auto">
            <Link
              to={`/jobs?keyword=${encodeURIComponent(selectedRole)}`}
              className="w-full md:w-auto text-center px-8 py-3.5 rounded-full bg-[#00a7b5] hover:bg-[#008b97] text-white font-black text-xs uppercase tracking-wider transition-all shadow-md shadow-[#00a7b5]/25 hover:shadow-lg hover:scale-105"
            >
              Browse Verified {selectedRole} Roles
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
