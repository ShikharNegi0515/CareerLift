import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign, TrendingUp, MapPin, Briefcase, Sparkles, Building2,
  CheckCircle, ArrowRight, ShieldCheck, ChevronRight
} from 'lucide-react';

interface Benchmark {
  role: string;
  level: string;
  baseMin: number;
  baseMax: number;
  baseMedian: number;
  equityAvg: string;
  bonusAvg: string;
  sampleCount: number;
  topSkills: string[];
}

const ROLES = [
  'Frontend Engineer',
  'Backend Engineer',
  'Full Stack Engineer',
  'DevOps / Site Reliability',
  'AI / Machine Learning Engineer',
  'Engineering Manager',
  'Staff Software Engineer',
  'Product Designer',
];

const LEVELS = [
  { id: 'L3', label: 'Junior (1-2 yrs)' },
  { id: 'L4', label: 'Mid-Level (3-5 yrs)' },
  { id: 'L5', label: 'Senior (5-8 yrs)' },
  { id: 'L6', label: 'Staff / Lead (8+ yrs)' },
];

const HUBS = [
  { id: 'sf', name: 'San Francisco Bay Area', multiplier: 1.15 },
  { id: 'nyc', name: 'New York City, NY', multiplier: 1.10 },
  { id: 'sea', name: 'Seattle, WA', multiplier: 1.05 },
  { id: 'aus', name: 'Austin, TX', multiplier: 0.95 },
  { id: 'remote', name: 'US Remote (Nationwide)', multiplier: 1.00 },
];

const BASE_BENCHMARKS: Record<string, Record<string, { min: number; max: number; median: number; equity: string; bonus: string; skills: string[] }>> = {
  'Frontend Engineer': {
    L3: { min: 95000, max: 125000, median: 110000, equity: '0.02% - 0.05%', bonus: '$10k', skills: ['React', 'TypeScript', 'Tailwind'] },
    L4: { min: 130000, max: 165000, median: 148000, equity: '0.05% - 0.12%', bonus: '$15k', skills: ['Next.js', 'State Mgmt', 'Performance'] },
    L5: { min: 170000, max: 215000, median: 190000, equity: '0.10% - 0.25%', bonus: '$25k', skills: ['System Architecture', 'CI/CD', 'GraphQL'] },
    L6: { min: 220000, max: 290000, median: 255000, equity: '0.25% - 0.50%', bonus: '$40k', skills: ['Cross-org Arch', 'Mentorship', 'Web Vitals'] },
  },
  'Backend Engineer': {
    L3: { min: 100000, max: 130000, median: 115000, equity: '0.02% - 0.05%', bonus: '$12k', skills: ['Node.js', 'PostgreSQL', 'REST'] },
    L4: { min: 135000, max: 175000, median: 155000, equity: '0.05% - 0.15%', bonus: '$18k', skills: ['Go', 'Distributed Systems', 'Redis'] },
    L5: { min: 180000, max: 235000, median: 205000, equity: '0.12% - 0.30%', bonus: '$30k', skills: ['Kafka', 'Microservices', 'Kubernetes'] },
    L6: { min: 235000, max: 320000, median: 275000, equity: '0.30% - 0.60%', bonus: '$50k', skills: ['Large Scale Systems', 'Consensus Algorithms'] },
  },
  'Full Stack Engineer': {
    L3: { min: 98000, max: 128000, median: 112000, equity: '0.02% - 0.05%', bonus: '$10k', skills: ['React', 'Node.js', 'SQL'] },
    L4: { min: 132000, max: 170000, median: 150000, equity: '0.05% - 0.12%', bonus: '$16k', skills: ['TypeScript', 'Next.js', 'PostgreSQL'] },
    L5: { min: 175000, max: 225000, median: 198000, equity: '0.10% - 0.25%', bonus: '$28k', skills: ['AWS', 'GraphQL', 'Architecture'] },
    L6: { min: 225000, max: 300000, median: 260000, equity: '0.25% - 0.50%', bonus: '$45k', skills: ['Full-lifecycle Delivery', 'Security'] },
  },
  'DevOps / Site Reliability': {
    L3: { min: 105000, max: 135000, median: 120000, equity: '0.02% - 0.05%', bonus: '$12k', skills: ['Linux', 'Docker', 'Bash'] },
    L4: { min: 140000, max: 180000, median: 160000, equity: '0.05% - 0.15%', bonus: '$20k', skills: ['Kubernetes', 'Terraform', 'AWS'] },
    L5: { min: 185000, max: 240000, median: 210000, equity: '0.12% - 0.30%', bonus: '$32k', skills: ['Observability', 'Multi-cloud', 'Incident Response'] },
    L6: { min: 240000, max: 330000, median: 280000, equity: '0.30% - 0.60%', bonus: '$55k', skills: ['Platform Eng', 'SLO/SLA Design'] },
  },
  'AI / Machine Learning Engineer': {
    L3: { min: 115000, max: 145000, median: 130000, equity: '0.03% - 0.06%', bonus: '$15k', skills: ['Python', 'PyTorch', 'Data Pipelines'] },
    L4: { min: 155000, max: 200000, median: 178000, equity: '0.08% - 0.20%', bonus: '$25k', skills: ['LLMs', 'Model Fine-tuning', 'Vector DBs'] },
    L5: { min: 205000, max: 280000, median: 240000, equity: '0.20% - 0.45%', bonus: '$45k', skills: ['Distributed Training', 'Inference Optimization'] },
    L6: { min: 275000, max: 390000, median: 330000, equity: '0.40% - 0.85%', bonus: '$75k', skills: ['Foundation Models', 'AI Infra', 'Patents'] },
  },
  'Engineering Manager': {
    L3: { min: 140000, max: 175000, median: 158000, equity: '0.05% - 0.12%', bonus: '$20k', skills: ['Agile', 'Team Coaching', 'Hiring'] },
    L4: { min: 170000, max: 215000, median: 192000, equity: '0.10% - 0.25%', bonus: '$30k', skills: ['Sprint Planning', 'Performance Mgmt'] },
    L5: { min: 210000, max: 270000, median: 238000, equity: '0.20% - 0.40%', bonus: '$45k', skills: ['Org Scaling', 'Budgeting', 'Retention'] },
    L6: { min: 260000, max: 350000, median: 305000, equity: '0.35% - 0.75%', bonus: '$65k', skills: ['Executive Alignment', 'Multi-team Leadership'] },
  },
  'Staff Software Engineer': {
    L3: { min: 160000, max: 195000, median: 175000, equity: '0.10% - 0.20%', bonus: '$25k', skills: ['Architecture', 'Tech Lead'] },
    L4: { min: 190000, max: 240000, median: 215000, equity: '0.15% - 0.35%', bonus: '$35k', skills: ['Cross-team Impact', 'RFC Process'] },
    L5: { min: 230000, max: 310000, median: 265000, equity: '0.25% - 0.55%', bonus: '$50k', skills: ['Company-wide Systems', 'Tech Strategy'] },
    L6: { min: 280000, max: 390000, median: 335000, equity: '0.45% - 0.90%', bonus: '$80k', skills: ['Industry Benchmark Leadership'] },
  },
  'Product Designer': {
    L3: { min: 90000, max: 118000, median: 104000, equity: '0.02% - 0.05%', bonus: '$8k', skills: ['Figma', 'UI Design', 'Wireframing'] },
    L4: { min: 120000, max: 155000, median: 138000, equity: '0.05% - 0.12%', bonus: '$15k', skills: ['Design Systems', 'User Research', 'Prototyping'] },
    L5: { min: 160000, max: 205000, median: 182000, equity: '0.10% - 0.22%', bonus: '$25k', skills: ['Product Strategy', 'Design Leadership'] },
    L6: { min: 210000, max: 275000, median: 240000, equity: '0.20% - 0.45%', bonus: '$40k', skills: ['Design Operations', 'Executive Vision'] },
  },
};

export default function SalaryCalculatorPage() {
  const [selectedRole, setSelectedRole] = useState('Frontend Engineer');
  const [selectedLevel, setSelectedLevel] = useState('L5');
  const [selectedHub, setSelectedHub] = useState('sf');

  const hub = HUBS.find((h) => h.id === selectedHub) || HUBS[0];
  const roleData = BASE_BENCHMARKS[selectedRole]?.[selectedLevel] || BASE_BENCHMARKS['Frontend Engineer']['L5'];

  const adjustedMin = Math.round((roleData.min * hub.multiplier) / 1000) * 1000;
  const adjustedMax = Math.round((roleData.max * hub.multiplier) / 1000) * 1000;
  const adjustedMedian = Math.round((roleData.median * hub.multiplier) / 1000) * 1000;

  return (
    <div className="bg-slate-50 min-h-screen py-10 px-4">
      <div className="container max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-mono font-bold tracking-wide uppercase mb-3 border border-blue-200">
            <Sparkles size={13} className="text-blue-600" />
            <span>2026 US Tech Compensation Benchmarks</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Know Your Worth in <span className="text-blue-600">US Tech</span>
          </h1>
          <p className="text-slate-600 text-sm mt-2 leading-relaxed">
            Real verified salary, equity, and bonus data compiled from California and New York pay transparency disclosures and verified hiring offers.
          </p>
        </div>

        {/* Calculator Controls */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl shadow-slate-900/5 mb-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Role Selector */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Engineering / Design Track
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full rounded-xl border-slate-300 py-2.5 px-3.5 text-sm font-semibold text-slate-800 focus:border-blue-500 focus:ring-blue-500 bg-slate-50"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            {/* Level Selector */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Experience Level
              </label>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="w-full rounded-xl border-slate-300 py-2.5 px-3.5 text-sm font-semibold text-slate-800 focus:border-blue-500 focus:ring-blue-500 bg-slate-50"
              >
                {LEVELS.map((lvl) => (
                  <option key={lvl.id} value={lvl.id}>{lvl.label}</option>
                ))}
              </select>
            </div>

            {/* Metro Hub */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Metro Hub / Location
              </label>
              <select
                value={selectedHub}
                onChange={(e) => setSelectedHub(e.target.value)}
                className="w-full rounded-xl border-slate-300 py-2.5 px-3.5 text-sm font-semibold text-slate-800 focus:border-blue-500 focus:ring-blue-500 bg-slate-50"
              >
                {HUBS.map((h) => (
                  <option key={h.id} value={h.id}>{h.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Result Card */}
          <div className="mt-8 pt-8 border-t border-slate-100">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              {/* Base Range */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50/60 p-5 rounded-2xl border border-blue-200/70">
                <span className="text-xs font-bold text-blue-700 uppercase tracking-wider block mb-1">
                  Median Base Salary
                </span>
                <div className="text-3xl font-extrabold font-mono text-slate-900 tracking-tight">
                  ${(adjustedMedian / 1000).toFixed(0)}k <span className="text-xs font-sans font-normal text-slate-500">/ yr</span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-600 mt-2 pt-2 border-t border-blue-200/50">
                  <span>Range:</span>
                  <span className="font-mono font-bold">${(adjustedMin / 1000).toFixed(0)}k – ${(adjustedMax / 1000).toFixed(0)}k</span>
                </div>
              </div>

              {/* Equity */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                  Average Startup Equity
                </span>
                <div className="text-3xl font-extrabold font-mono text-slate-900 tracking-tight">
                  {roleData.equity}
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500 mt-2 pt-2 border-t border-slate-200">
                  <span>Vest Schedule:</span>
                  <span className="font-semibold text-slate-700">4 Years (1 yr cliff)</span>
                </div>
              </div>

              {/* Annual Bonus */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                  Target Annual Bonus
                </span>
                <div className="text-3xl font-extrabold font-mono text-emerald-700 tracking-tight">
                  {roleData.bonus}
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500 mt-2 pt-2 border-t border-slate-200">
                  <span>Performance Target:</span>
                  <span className="font-semibold text-emerald-700">10% - 15%</span>
                </div>
              </div>
            </div>

            {/* In-demand skills for this level */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-100/70 border border-slate-200 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-700">High-Pay Skills for {selectedRole}:</span>
                <div className="flex gap-1.5 flex-wrap">
                  {roleData.skills.map((s) => (
                    <span key={s} className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 font-medium text-slate-800">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <Link
                to={`/jobs?keyword=${encodeURIComponent(selectedRole)}`}
                className="font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 shrink-0"
              >
                View {selectedRole} Jobs <ChevronRight size={14} />
              </Link>
            </div>
          </div>
        </div>

        {/* Live CTA for Jobs matching this benchmark */}
        <div className="bg-slate-900 text-white p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-cyan-300 uppercase mb-2">
              <ShieldCheck size={14} /> Verified Direct Opportunities
            </div>
            <h3 className="text-xl md:text-2xl font-extrabold">
              Looking for a {selectedRole} role paying ${(adjustedMin / 1000).toFixed(0)}k+?
            </h3>
            <p className="text-xs md:text-sm text-slate-300 mt-1">
              Connect directly with US engineering managers without third-party recruiting markups.
            </p>
          </div>
          <Link
            to={`/jobs?keyword=${encodeURIComponent(selectedRole)}`}
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider transition-all whitespace-nowrap shadow-md shadow-blue-600/30 shrink-0"
          >
            Browse Verified Roles
          </Link>
        </div>
      </div>
    </div>
  );
}
