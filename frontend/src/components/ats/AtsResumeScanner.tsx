'use client';

import { useState } from 'react';
import {
  Sparkles, CheckCircle2, AlertTriangle, ArrowRight,
  FileText, Wand2, Copy, Check, ChevronDown, ChevronUp,
  Flame, ShieldCheck
} from 'lucide-react';

interface AtsScannerProps {
  jobTitle: string;
  jobSkills: string[];
  jobDescription?: string;
}

export default function AtsResumeScanner({
  jobTitle,
  jobSkills,
  jobDescription,
}: AtsScannerProps) {
  const [resumeText, setResumeText] = useState('');
  const [analyzed, setAnalyzed] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [expandedOptimization, setExpandedOptimization] = useState(true);

  // Default sample resume snippet to let user try immediately with 1 click
  const loadSampleResume = () => {
    setResumeText(
      `Full Stack Software Engineer with 5+ years of experience designing scalable web applications.\n` +
      `Built microservices in Node.js and TypeScript handling 50k requests per minute.\n` +
      `Engineered responsive user interfaces with React and Redux, improving user retention by 18%.\n` +
      `Deployed infrastructure on AWS using Docker containers and automated CI/CD with GitHub Actions.\n` +
      `Optimized PostgreSQL database queries, reducing average API response latency from 320ms to 85ms.`
    );
    setAnalyzed(false);
  };

  // Whole-token keyword matching (prevents "go" matching "MongoDB"/"Google" or "C" matching "React")
  const hasSkillMatch = (text: string, skill: string) => {
    const escaped = skill.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (!escaped) return false;
    const regex = new RegExp(`(?:^|[^a-z0-9+#.])${escaped}(?=$|[^a-z0-9+#.])`, 'i');
    return regex.test(text);
  };

  // Keyword Matching calculation
  const targetSkills = jobSkills.length > 0 ? jobSkills : ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'AWS', 'Kubernetes', 'CI/CD'];

  const matchedKeywords = targetSkills.filter((skill) =>
    hasSkillMatch(resumeText, skill)
  );
  const missingKeywords = targetSkills.filter(
    (skill) => !hasSkillMatch(resumeText, skill)
  );

  const matchScore = Math.round((matchedKeywords.length / targetSkills.length) * 100);

  // Google XYZ Formula Bullet Optimizer recommendations
  const bulletSuggestions = [
    {
      original: 'Worked on database queries to make the backend run faster for customers.',
      optimized: 'Optimized PostgreSQL and Redis query latency by 64% (320ms → 85ms), sustaining 50k RPM during Black Friday traffic (Google XYZ Framework).',
      gain: '+24% ATS Keyword Density',
    },
    {
      original: 'Helped set up cloud infrastructure and deployed services using Docker.',
      optimized: 'Architected automated AWS ECS container pipelines via Terraform & Docker, slashing deployment rollbacks from 8% to <0.5% across 14 microservices.',
      gain: '+31% Impact Clarity',
    },
    {
      original: 'Developed frontend features in React for our web application.',
      optimized: 'Spearheaded migration to React 19 & Next.js SSR, lifting Core Web Vitals to 96/100 and driving an 18% lift in checkout conversion.',
      gain: '+19% Metric Alignment',
    },
  ];

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const scoreColor =
    matchScore >= 75
      ? { stroke: '#10b981', text: 'text-emerald-600', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Strong ATS Match' }
      : matchScore >= 50
      ? { stroke: '#f59e0b', text: 'text-amber-600', badge: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Moderate Match' }
      : { stroke: '#f43f5e', text: 'text-rose-600', badge: 'bg-rose-50 text-rose-700 border-rose-200', label: 'Needs Keywords' };

  const ringRadius = 26;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (matchScore / 100) * ringCircumference;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-[0_2px_10px_rgba(15,23,42,0.04)] space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-[15px] sm:text-base font-bold text-[#121224] tracking-tight">
              ATS Resume Scanner &amp; XYZ Optimizer
            </h3>
            <p className="text-xs text-[#474d6a]">
              Targeting <span className="font-semibold text-[#121224]">{jobTitle}</span> · Greenhouse &amp; Lever compatible
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {resumeText.trim().length > 0 && (
            <button
              type="button"
              onClick={() => {
                setResumeText('');
                setAnalyzed(false);
              }}
              className="text-xs font-semibold text-slate-500 hover:text-slate-700 px-3 py-1.5 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={loadSampleResume}
            className="text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 px-3.5 py-1.5 rounded-full border border-teal-200 transition-colors cursor-pointer"
          >
            Try Sample Resume
          </button>
        </div>
      </div>

      {/* Input box */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-[#474d6a] block">
          Paste your resume text or experience bullets to check keyword match in real time
        </label>
        <textarea
          rows={4}
          value={resumeText}
          onChange={(e) => {
            setResumeText(e.target.value);
            setAnalyzed(true);
          }}
          placeholder="Paste your resume summary or bullet points here..."
          className="w-full bg-[#f8f9fa] border border-slate-200 rounded-xl p-3.5 text-[13px] text-[#121224] placeholder:text-slate-400 focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 outline-none leading-relaxed transition-all resize-y"
        />
      </div>

      {/* Real-time Match Score & Keyword Breakdown */}
      {resumeText.trim().length > 0 && (
        <div className="space-y-4 pt-1 animate-fadeIn">
          <div className="bg-[#f5f7fb] rounded-xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            {/* Circular Score Ring */}
            <div className="md:col-span-4 flex items-center gap-4 md:border-r md:border-slate-200/80 md:pr-4">
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                  <circle
                    cx="32"
                    cy="32"
                    r={ringRadius}
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="6"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r={ringRadius}
                    fill="none"
                    stroke={scoreColor.stroke}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-500"
                  />
                </svg>
                <span className={`absolute text-sm font-extrabold ${scoreColor.text}`}>
                  {matchScore}%
                </span>
              </div>
              <div className="min-w-0">
                <span className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full border mb-1 ${scoreColor.badge}`}>
                  {scoreColor.label}
                </span>
                <p className="text-xs text-[#474d6a]">
                  <strong className="text-[#121224]">{matchedKeywords.length}</strong> of{' '}
                  <strong className="text-[#121224]">{targetSkills.length}</strong> role skills found
                </p>
              </div>
            </div>

            {/* Matched & Missing Keywords */}
            <div className="md:col-span-8 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#121224]">Role Keywords</span>
                <span className="text-[11px] text-slate-500">
                  {matchedKeywords.length} matched · {missingKeywords.length} missing
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {matchedKeywords.map((k) => (
                  <span
                    key={k}
                    className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200"
                  >
                    <CheckCircle2 size={12} className="text-emerald-600 shrink-0" /> {k}
                  </span>
                ))}
                {missingKeywords.map((k) => (
                  <span
                    key={k}
                    className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-white text-slate-600 border border-slate-200"
                  >
                    <AlertTriangle size={11} className="text-amber-500 shrink-0" /> {k}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Google XYZ Framework Recommendations */}
          <div className="bg-[#f5f7fb] rounded-xl p-4 sm:p-5 space-y-3">
            <button
              type="button"
              className="w-full flex items-center justify-between text-left cursor-pointer"
              onClick={() => setExpandedOptimization(!expandedOptimization)}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                  <Wand2 className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-[13px] font-bold text-[#121224]">
                    Google &ldquo;XYZ Formula&rdquo; Bullet Rewrites
                  </h4>
                  <p className="text-[11px] text-[#474d6a]">
                    Accomplished [X], measured by [Y], by doing [Z]
                  </p>
                </div>
              </div>
              {expandedOptimization ? (
                <ChevronUp size={16} className="text-slate-400 shrink-0" />
              ) : (
                <ChevronDown size={16} className="text-slate-400 shrink-0" />
              )}
            </button>

            {expandedOptimization && (
              <div className="space-y-2.5 pt-2">
                {bulletSuggestions.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-xl border border-slate-200/80 p-3.5 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-xs text-slate-400 line-through leading-relaxed">
                        &ldquo;{item.original}&rdquo;
                      </div>
                      <span className="shrink-0 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                        {item.gain}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-3 bg-teal-50/50 border-l-2 border-teal-500 pl-3 pr-2.5 py-2 rounded-r-lg">
                      <p className="text-[13px] font-medium text-[#121224] leading-relaxed">
                        &ldquo;{item.optimized}&rdquo;
                      </p>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.optimized, idx)}
                        className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-slate-200 hover:border-teal-400 text-[11px] font-semibold text-slate-600 hover:text-teal-700 transition-colors cursor-pointer"
                        title="Copy to clipboard"
                      >
                        {copiedIdx === idx ? (
                          <>
                            <Check size={12} className="text-emerald-600" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy size={12} /> Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
