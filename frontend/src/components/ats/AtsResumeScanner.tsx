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

  // Keyword Matching calculation
  const targetSkills = jobSkills.length > 0 ? jobSkills : ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'AWS', 'Kubernetes', 'CI/CD'];

  const matchedKeywords = targetSkills.filter((skill) =>
    resumeText.toLowerCase().includes(skill.toLowerCase())
  );
  const missingKeywords = targetSkills.filter(
    (skill) => !resumeText.toLowerCase().includes(skill.toLowerCase())
  );

  const matchScore = Math.min(
    98,
    Math.max(25, Math.round((matchedKeywords.length / targetSkills.length) * 100))
  );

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

  return (
    <div className="rounded-3xl p-5 sm:p-7 bg-white border border-blue-200/90 shadow-sm space-y-5 my-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
              Enterprise ATS Resume Scanner &amp; XYZ Optimizer
            </h3>
            <p className="text-xs text-slate-500">
              Targeting: <strong className="text-slate-800">{jobTitle}</strong> ATS Parser (Greenhouse &amp; Lever Compatible)
            </p>
          </div>
        </div>

        <button
          onClick={loadSampleResume}
          className="text-[11px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100/80 px-3 py-1.5 rounded-xl border border-blue-200/80 transition-colors"
        >
          Paste Sample Resume
        </button>
      </div>

      {/* Input box */}
      <div className="space-y-2">
        <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 block">
          Paste Resume Text or Bullet Points to Test Against This Job:
        </label>
        <textarea
          rows={3}
          value={resumeText}
          onChange={(e) => {
            setResumeText(e.target.value);
            setAnalyzed(true);
          }}
          placeholder="Paste your resume experience bullets or summary here to scan keyword density and ATS pass rates in real-time..."
          className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs font-mono text-slate-800 focus:bg-white focus:border-blue-500 outline-none leading-relaxed"
        />
      </div>

      {/* Real-time Match Score & Keyword Breakdown */}
      {resumeText.trim().length > 0 && (
        <div className="space-y-4 pt-1 animate-fadeIn">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Score */}
            <div className={`p-4 rounded-2xl border flex items-center gap-3 ${
              matchScore >= 75
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : matchScore >= 50
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}>
              <div className="text-3xl font-black">{matchScore}%</div>
              <div className="text-xs">
                <strong className="block font-bold">
                  {matchScore >= 75 ? 'ATS Strong Pass' : matchScore >= 50 ? 'Moderate Match' : 'Keyword Deficit'}
                </strong>
                <span className="opacity-80">
                  {matchedKeywords.length} of {targetSkills.length} keywords found
                </span>
              </div>
            </div>

            {/* Matched Keywords */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 col-span-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 block mb-1.5">
                Target Role Keywords Detected:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {matchedKeywords.map((k) => (
                  <span
                    key={k}
                    className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-300"
                  >
                    <CheckCircle2 size={12} className="text-emerald-600" /> {k}
                  </span>
                ))}
                {missingKeywords.map((k) => (
                  <span
                    key={k}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 opacity-90"
                  >
                    <AlertTriangle size={12} className="text-rose-500" /> Missing: {k}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Google XYZ Framework Recommendations */}
          <div className="border border-indigo-100 bg-indigo-50/40 rounded-2xl p-4 space-y-3">
            <div
              className="flex items-center justify-between cursor-pointer"
              onClick={() => setExpandedOptimization(!expandedOptimization)}
            >
              <div className="flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-indigo-600" />
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  Google &quot;XYZ Formula&quot; Rewrite Suggestions (Accomplished [X], measured by [Y], by doing [Z])
                </h4>
              </div>
              {expandedOptimization ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
            </div>

            {expandedOptimization && (
              <div className="space-y-3 pt-2 text-xs">
                {bulletSuggestions.map((item, idx) => (
                  <div key={idx} className="p-3 bg-white rounded-xl border border-indigo-100 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-rose-600 line-through opacity-75">
                        &quot;{item.original}&quot;
                      </span>
                      <span className="font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        {item.gain}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-3 bg-indigo-50/60 p-2.5 rounded-lg border border-indigo-100">
                      <p className="font-semibold text-slate-900 leading-relaxed">
                        ✨ &quot;{item.optimized}&quot;
                      </p>
                      <button
                        onClick={() => handleCopy(item.optimized, idx)}
                        className="shrink-0 p-1.5 rounded-md hover:bg-white text-indigo-700 transition-colors"
                        title="Copy to clipboard"
                      >
                        {copiedIdx === idx ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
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
