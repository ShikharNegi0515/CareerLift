'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import {
  UploadCloud, FileText, CheckCircle2, AlertTriangle, ArrowRight,
  Sparkles, ShieldCheck, Target, Zap, Download, RefreshCw, Star,
  TrendingUp, Award, HelpCircle, Check, X, Lock, CheckCircle,
  FileCheck, Flame, BarChart3, ChevronRight, Layers, ArrowUpRight
} from 'lucide-react';
import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

interface CheckItem {
  name: string;
  passed: boolean;
  score: number;
  tip: string;
}

interface AnalysisResult {
  overallScore: number;
  rating: 'Poor' | 'Average' | 'Good' | 'Excellent';
  wordCount: number;
  extractedEmail?: string;
  extractedPhone?: string;
  detectedSkills: string[];
  missingKeywords: string[];
  checks: CheckItem[];
  analyzedAt: string;
}

const POPULAR_ROLES = [
  'Full Stack Engineer',
  'Frontend Engineer',
  'Backend Engineer',
  'React Developer',
  'AI / ML Engineer',
  'DevOps Engineer',
  'Product Manager',
];

export default function ResumeAnalyzerPage() {
  const [file, setFile] = useState<File | null>(null);
  const [targetRole, setTargetRole] = useState('Full Stack Engineer');
  const [jobDescription, setJobDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selected = e.dataTransfer.files[0];
      if (selected.name.match(/\.(pdf|docx?|txt)$/i)) {
        setFile(selected);
        setError(null);
      } else {
        setError('Please upload a PDF, DOC, DOCX, or TXT file.');
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const runAnalysis = async () => {
    if (!file) {
      setError('Please select or drop your resume first.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);
    if (targetRole) formData.append('targetRole', targetRole);
    if (jobDescription) formData.append('targetDescription', jobDescription);

    try {
      const res = await axios.post(`${API_BASE}/resumes/analyze-public`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(res.data);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to analyze resume. Please make sure the backend is running.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return { text: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-300', ring: '#059669', badgeBg: 'bg-emerald-100 text-emerald-800' };
    if (score >= 65) return { text: 'text-teal-700', bg: 'bg-teal-50', border: 'border-teal-300', ring: '#0d9488', badgeBg: 'bg-teal-100 text-teal-800' };
    if (score >= 50) return { text: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-300', ring: '#d97706', badgeBg: 'bg-amber-100 text-amber-800' };
    return { text: 'text-rose-700', bg: 'bg-rose-50', border: 'border-rose-300', ring: '#e11d48', badgeBg: 'bg-rose-100 text-rose-800' };
  };

  return (
    <div className="min-h-screen bg-[#fafbfc] text-slate-900 pb-28">
      {/* Hero Header with safe top padding for floating sticky navbar */}
      <section className="relative pt-28 sm:pt-36 pb-16 px-4 sm:px-8 border-b border-slate-200/80 bg-gradient-to-b from-[#e6f7f8]/50 via-white to-[#fafbfc] overflow-hidden">
        {/* Decorative background glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[300px] bg-gradient-to-tr from-teal-200/40 via-cyan-100/30 to-blue-200/20 blur-3xl rounded-full pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/90 backdrop-blur-md border border-[#00a7b5]/30 text-[#008b97] text-xs font-bold rounded-full shadow-xs mb-5">
            <Sparkles className="w-3.5 h-3.5 text-[#00a7b5]" />
            <span>AI ATS Algorithm Audit • Free & Instant</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.12]">
            ATS Resume Checker & Score Optimizer
          </h1>

          <p className="mt-4 sm:mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Scan your resume against modern Applicant Tracking Systems (Ashby, Greenhouse, Lever). Find missing keywords, uncover formatting traps, and 3x your interview callback rate.
          </p>

          {/* Trust Chips */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-600">
            <span className="flex items-center gap-1.5 bg-white/80 border border-slate-200 px-3 py-1.5 rounded-full shadow-2xs">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
              100% Free • No Sign-up Required
            </span>
            <span className="flex items-center gap-1.5 bg-white/80 border border-slate-200 px-3 py-1.5 rounded-full shadow-2xs">
              <Lock className="w-3.5 h-3.5 text-teal-600" />
              Private & Secure Parsing
            </span>
            <span className="flex items-center gap-1.5 bg-white/80 border border-slate-200 px-3 py-1.5 rounded-full shadow-2xs">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              Results in ~2 Seconds
            </span>
          </div>
        </div>
      </section>

      {/* Main Analyzer Interface */}
      <main className="max-w-4xl mx-auto px-4 sm:px-8 -mt-6 relative z-20">
        {!result ? (
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 shadow-xl shadow-slate-900/5 space-y-7">
            {/* Step 1: Upload Zone */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-800 text-xs font-black flex items-center justify-center">1</span>
                  <span>Upload Your Resume</span>
                </label>
                <span className="text-xs text-slate-400">PDF, DOC, DOCX, or TXT</span>
              </div>

              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`group border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all duration-200 ${
                  dragActive
                    ? 'border-teal-500 bg-teal-50/60 scale-[1.01]'
                    : file
                    ? 'border-teal-400 bg-teal-50/30'
                    : 'border-slate-300 hover:border-teal-400 bg-slate-50/60 hover:bg-teal-50/20'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.txt"
                  className="hidden"
                  onChange={handleFileChange}
                />

                <div className="flex flex-col items-center justify-center">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-3.5 transition-transform group-hover:scale-110 ${
                    file ? 'bg-teal-600 text-white shadow-md shadow-teal-500/20' : 'bg-teal-100 text-[#008b97]'
                  }`}>
                    {file ? <FileCheck className="w-8 h-8" /> : <UploadCloud className="w-8 h-8" />}
                  </div>

                  {file ? (
                    <div>
                      <p className="text-base font-bold text-slate-900">{file.name}</p>
                      <p className="text-xs text-teal-700 font-medium mt-1">
                        {(file.size / 1024).toFixed(1)} KB • Ready to audit (Click to replace)
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-sm sm:text-base font-bold text-slate-900">
                        Drop your resume here, or <span className="text-[#00a7b5] underline underline-offset-2">browse files</span>
                      </p>
                      <p className="text-xs text-slate-500 mt-1.5">
                        PDF recommended for ATS accuracy • Max file size 10MB
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Step 2: Target Role & Quick Selection Pills */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-800 text-xs font-black flex items-center justify-center">2</span>
                  <span>Target Role (For Keyword Benchmark)</span>
                </label>
              </div>

              {/* Quick Preset Pills */}
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {POPULAR_ROLES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setTargetRole(r)}
                    className={`text-xs px-3 py-1 rounded-full border transition-all ${
                      targetRole === r
                        ? 'bg-teal-600 text-white font-bold border-teal-600 shadow-xs'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="Or type custom title: e.g. Staff Backend Engineer, Mobile Dev..."
                className="w-full px-4 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white transition"
              />
            </div>

            {/* Step 3: Optional Job Description Paste */}
            <div>
              <label className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-2">
                <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-600 text-xs font-black flex items-center justify-center">3</span>
                <span>Job Description (Optional — For Exact Match Rate)</span>
              </label>
              <textarea
                rows={3}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description of a specific opening you are targeting to compute missing keywords..."
                className="w-full px-4 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:border-teal-500 focus:bg-white transition resize-none leading-relaxed"
              />
            </div>

            {error && (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-rose-800 text-sm">
                <AlertTriangle className="w-5 h-5 shrink-0 text-rose-600" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              onClick={runAnalysis}
              disabled={isAnalyzing || !file}
              className={`w-full py-4 rounded-2xl font-black text-sm sm:text-base flex items-center justify-center gap-2.5 transition-all shadow-md ${
                isAnalyzing || !file
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-[#00a7b5] hover:bg-[#00919e] text-white cursor-pointer hover:shadow-lg hover:shadow-teal-500/20 active:scale-[0.99]'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Auditing ATS checkpoints & extracting keywords...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Run Free ATS Resume Audit</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </>
              )}
            </button>
          </div>
        ) : (
          /* Results View with Clean Premium Hierarchy */
          <div className="space-y-6">
            {/* Top Toolbar */}
            <div className="flex items-center justify-between bg-white border border-slate-200/80 rounded-2xl px-5 py-3 shadow-xs">
              <button
                onClick={() => setResult(null)}
                className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-teal-600 transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Upload Another Resume</span>
              </button>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Target: <strong>{targetRole}</strong></span>
              </div>
            </div>

            {/* Score Hero Card */}
            {(() => {
              const theme = getScoreColor(result.overallScore);
              return (
                <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-sm">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-5">
                      <div className={`w-24 h-24 sm:w-28 sm:h-28 rounded-2xl flex flex-col items-center justify-center border-2 shrink-0 ${theme.bg} ${theme.border} ${theme.text}`}>
                        <span className="text-3xl sm:text-4xl font-black">{result.overallScore}</span>
                        <span className="text-[10px] font-black uppercase tracking-wider">/ 100</span>
                      </div>
                      <div>
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2 ${theme.badgeBg}`}>
                          Rating: {result.rating}
                        </span>
                        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                          {result.overallScore >= 80 ? 'ATS Ready & Strong Match' : result.overallScore >= 60 ? 'Competitive with Easy Improvements' : 'Needs ATS Keyword Optimization'}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-500 mt-1">
                          Parsed <strong>{result.wordCount}</strong> words • <strong>{result.detectedSkills.length}</strong> technical skills verified
                        </p>
                      </div>
                    </div>

                    {/* Dual Action Conversion Box */}
                    <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
                      <Link
                        href={`/jobs?keyword=${encodeURIComponent(targetRole)}`}
                        className="px-5 py-3 bg-[#00a7b5] hover:bg-[#00919e] text-white font-bold rounded-xl text-center text-xs sm:text-sm shadow-md transition flex items-center justify-center gap-2 group"
                      >
                        <span>View Matching {targetRole} Jobs</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                      </Link>
                      <Link
                        href="/register?role=job_seeker"
                        className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl text-center text-xs transition"
                      >
                        Create Verified Profile
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Checkpoints Breakdown Grid */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-teal-600" />
                <span>ATS Checkpoint Breakdown</span>
              </h3>

              <div className="space-y-3">
                {result.checks.map((chk, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl border border-slate-100 bg-[#fafbfc] flex items-start gap-3.5 hover:bg-slate-50 transition"
                  >
                    <div className="mt-0.5">
                      {chk.passed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-slate-900">{chk.name}</h4>
                        <span className="text-xs font-bold text-slate-600">+{chk.score} pts</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{chk.tip}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Keyword Density: Detected vs Recommended to Add */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Detected Skills */}
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Detected Keywords ({result.detectedSkills.length})</span>
                </h3>
                {result.detectedSkills.length === 0 ? (
                  <p className="text-xs text-slate-500">No common tech keywords detected in resume text.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {result.detectedSkills.map((sk, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-semibold"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Recommended Keywords to Add */}
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Target className="w-4 h-4 text-teal-600" />
                  <span>Recommended Keywords to Add</span>
                </h3>
                {result.missingKeywords.length === 0 ? (
                  <p className="text-xs text-slate-500">Your resume covers the key terminology for your target role.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {result.missingKeywords.map((sk, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-medium"
                      >
                        + {sk}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Informational Guidance Cards */}
        <section className="mt-16 bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 shadow-sm">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              How Top Tech ATS Engines Screen Applicants
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Leading tech employers filter hundreds of submissions per open role. Their parsers translate resumes into plain text before matching candidates against the job description.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-8">
            <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200/70">
              <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm mb-3">
                1
              </div>
              <h4 className="text-sm font-bold text-slate-900">Single-Column Structure</h4>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Tables, text boxes, and complex columns can cause parsers to scramble your job history out of chronological order.
              </p>
            </div>

            <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200/70">
              <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm mb-3">
                2
              </div>
              <h4 className="text-sm font-bold text-slate-900">Exact Skill Match</h4>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                If the posting specifies <em>Next.js</em> and <em>PostgreSQL</em>, list them explicitly rather than just writing "frontend" or "database".
              </p>
            </div>

            <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200/70">
              <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm mb-3">
                3
              </div>
              <h4 className="text-sm font-bold text-slate-900">Quantified Impact</h4>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Sentences with concrete metrics (e.g. <em>"improved query latency by 45%"</em>) rank higher in AI scoring algorithms.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
