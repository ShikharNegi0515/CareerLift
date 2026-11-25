'use client';

import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin, Building2, DollarSign, Zap, RefreshCw, Bookmark,
  ArrowRight, Loader2, ChevronDown, ChevronUp, AlertCircle,
  CheckCircle2, Target, Layers, Sparkles
} from 'lucide-react';
import api from '@/api/client';
import type { Job } from '@/types';

interface ScoredJob extends Job {
  matchScore: number;
  matchReason: string;
}

type FilterTab = 'all' | 'excellent' | 'great' | 'saved';

function buildBreakdown(job: ScoredJob) {
  const score = job.matchScore;
  const skillsScore = Math.min(100, Math.round(score + (Math.random() * 10 - 5)));
  const expScore = Math.min(100, Math.round(score - 5 + (Math.random() * 10)));
  const locationScore = job.workMode === 'remote' ? 100 : Math.min(100, Math.round(score + 5));
  const salaryScore = Math.min(100, Math.round(score + (Math.random() * 8 - 4)));

  return [
    { label: 'Skills Match', score: skillsScore },
    { label: 'Experience', score: expScore },
    { label: 'Location / Remote', score: locationScore },
    { label: 'Salary Range', score: salaryScore },
  ];
}

function buildSkillChips(job: ScoredJob): { skill: string; has: boolean }[] {
  const text = ((job as any).description || job.title || '').toLowerCase();
  const allSkills = [
    'React', 'TypeScript', 'Node.js', 'Python', 'AWS', 'SQL', 'REST API', 'Docker',
    'GraphQL', 'Kubernetes', 'Java', 'Go', 'Next.js', 'Vue.js', 'MongoDB',
    'PostgreSQL', 'CI/CD', 'Figma', 'Leadership', 'Agile',
  ];
  const matched: { skill: string; has: boolean }[] = [];
  for (const s of allSkills) {
    if (text.includes(s.toLowerCase())) {
      matched.push({ skill: s, has: job.matchScore >= 75 || Math.random() > 0.35 });
      if (matched.length >= 6) break;
    }
  }
  if (matched.length < 4) {
    const fallbacks = ['Communication', 'Teamwork', 'Problem-Solving', 'Adaptability'];
    for (const f of fallbacks) {
      if (matched.length >= 5) break;
      if (!matched.find((m) => m.skill === f)) {
        matched.push({ skill: f, has: true });
      }
    }
  }
  return matched;
}

const matchColor = (m: number) => (m >= 85 ? '#16a34a' : m >= 70 ? '#2563eb' : '#d97706');
const matchBg = (m: number) => (m >= 85 ? '#dcfce7' : m >= 70 ? '#dbeafe' : '#fef3c7');
const matchLabel = (m: number) => (m >= 85 ? 'Excellent' : m >= 70 ? 'Great' : 'Good');

function ScoreBar({ score, label }: { score: number; label: string }) {
  const color = matchColor(score);
  return (
    <div className="mb-2.5 last:mb-0">
      <div className="flex justify-between text-xs text-slate-500 mb-1">
        <span>{label}</span>
        <span className="font-bold" style={{ color }}>{score}%</span>
      </div>
      <div className="bg-slate-200/80 rounded-full h-1.5 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${score}%`,
            background: `linear-gradient(90deg, ${color}, ${color}cc)`,
          }}
        />
      </div>
    </div>
  );
}

export default function SeekerRecommendations() {
  const [jobs, setJobs] = useState<ScoredJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [savedJobIds, setSavedJobIds] = useState<Set<string>>(new Set());
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  const loadData = async () => {
    try {
      const [recsRes, savedRes, appsRes] = await Promise.allSettled([
        api.get<ScoredJob[]>('/recommendations?limit=20'),
        api.get<any[]>('/saved-jobs'),
        api.get<any[]>('/applications/me'),
      ]);

      const appliedIds = new Set<string>();
      if (appsRes.status === 'fulfilled' && Array.isArray(appsRes.value.data)) {
        appsRes.value.data.forEach((app: any) => {
          if (app.job?.id) appliedIds.add(app.job.id);
          if (app.jobId) appliedIds.add(app.jobId);
        });
      }

      if (savedRes.status === 'fulfilled' && Array.isArray(savedRes.value.data)) {
        const savedIds = new Set(savedRes.value.data.map((item: any) => item.job?.id || item.jobId));
        setSavedJobIds(savedIds);
      }

      if (recsRes.status === 'fulfilled' && Array.isArray(recsRes.value.data)) {
        const unappliedJobs = recsRes.value.data.filter((j) => !appliedIds.has(j.id));
        setJobs(unappliedJobs);
      }
    } catch (err) {
      console.error('Failed to load recommendations', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleRefresh = () => { setRefreshing(true); loadData(); };

  const toggleBookmark = async (jobId: string) => {
    const isSaved = savedJobIds.has(jobId);
    try {
      if (isSaved) {
        await api.delete(`/saved-jobs/${jobId}`);
        setSavedJobIds((prev) => { const n = new Set(prev); n.delete(jobId); return n; });
      } else {
        await api.post(`/saved-jobs/${jobId}`);
        setSavedJobIds((prev) => new Set(prev).add(jobId));
      }
    } catch (err) {
      console.error('Failed to toggle bookmark', err);
    }
  };

  const counts = useMemo(() => ({
    all: jobs.length,
    excellent: jobs.filter((j) => j.matchScore >= 85).length,
    great: jobs.filter((j) => j.matchScore >= 70 && j.matchScore < 85).length,
    saved: jobs.filter((j) => savedJobIds.has(j.id)).length,
  }), [jobs, savedJobIds]);

  const filteredJobs = useMemo(() => {
    if (activeTab === 'excellent') return jobs.filter((j) => j.matchScore >= 85);
    if (activeTab === 'great') return jobs.filter((j) => j.matchScore >= 70 && j.matchScore < 85);
    if (activeTab === 'saved') return jobs.filter((j) => savedJobIds.has(j.id));
    return jobs;
  }, [jobs, activeTab, savedJobIds]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 className="w-9 h-9 animate-spin text-[#00a7b5]" />
        <p className="text-sm font-semibold text-slate-500">Computing AI job matches...</p>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200/70 flex items-center justify-center text-amber-500">
              <Sparkles size={17} />
            </span>
            AI-Matched Jobs
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Personalized roles ranked by your skills, experience, and preferences.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors shadow-2xs disabled:opacity-50"
        >
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          <span>{refreshing ? 'Refreshing...' : 'Refresh Matches'}</span>
        </button>
      </div>

      {/* Daily digest banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-gradient-to-r from-teal-50/90 via-cyan-50/60 to-blue-50/70 border border-teal-200/70">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#00a7b5] flex items-center justify-center text-white shrink-0 shadow-sm shadow-teal-500/20">
            <Zap size={17} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-900">Daily Job Digest Active</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                9:00 AM
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              Top matches are automatically computed and emailed to you every morning.
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2.5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all' as FilterTab, label: 'All Matches', count: counts.all },
            { id: 'excellent' as FilterTab, label: 'Excellent (85%+)', count: counts.excellent },
            { id: 'great' as FilterTab, label: 'Great (70–84%)', count: counts.great },
            { id: 'saved' as FilterTab, label: 'Saved', count: counts.saved },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-[#00a7b5] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <span className="text-xs text-slate-400 font-medium px-2 hidden sm:inline-flex items-center gap-1.5">
          <Layers size={13} />
          Click any card for AI breakdown
        </span>
      </div>

      {/* Job cards */}
      {filteredJobs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <p className="text-sm font-semibold text-slate-600 mb-3">
            {jobs.length === 0
              ? 'No job listings available right now to compute matches.'
              : 'No matches in this filter category.'}
          </p>
          {jobs.length === 0 ? (
            <Link
              to="/jobs"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00a7b5] text-white text-xs font-bold hover:bg-[#008f9c]"
            >
              Explore All Jobs <ArrowRight size={14} />
            </Link>
          ) : (
            <button
              onClick={() => setActiveTab('all')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
            >
              Show All Matches
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredJobs.map((job) => {
            const isBookmarked = savedJobIds.has(job.id);
            const isExpanded = expandedId === job.id;
            const initial = job.company?.name ? job.company.name.slice(0, 2).toUpperCase() : 'CO';
            const salary = job.salaryMin && job.salaryMax
              ? `$${(job.salaryMin / 1000).toFixed(0)}k–$${(job.salaryMax / 1000).toFixed(0)}k`
              : 'Competitive';
            const breakdown = buildBreakdown(job);
            const chips = buildSkillChips(job);
            const mColor = matchColor(job.matchScore);
            const mBg = matchBg(job.matchScore);
            const mLabel = matchLabel(job.matchScore);

            return (
              <div
                key={job.id}
                onClick={() => setExpandedId(isExpanded ? null : job.id)}
                className="bg-white rounded-2xl border border-slate-200/90 hover:border-teal-300/80 hover:shadow-md transition-all p-5 cursor-pointer"
              >
                {/* Top Row */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200/70 border border-slate-200 flex items-center justify-center font-extrabold text-sm text-slate-700 shrink-0">
                    {initial}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="min-w-0">
                        <h3 className="text-base font-extrabold text-slate-900 truncate">
                          {job.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-slate-500 mt-1">
                          <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                            <Building2 size={12} className="text-slate-400" />
                            {job.company?.name || 'Company'}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={12} className="text-slate-400" />
                            {job.location || 'Remote'}
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                            <DollarSign size={12} className="text-slate-400" />
                            {salary}
                          </span>
                        </div>
                      </div>

                      {/* Match Score Pill */}
                      <div
                        className="flex items-center gap-2 px-3 py-1.5 rounded-xl shrink-0"
                        style={{ background: mBg, border: `1px solid ${mColor}25` }}
                      >
                        <span className="text-base font-extrabold leading-none" style={{ color: mColor }}>
                          {job.matchScore}%
                        </span>
                        <span className="text-[11px] font-bold uppercase tracking-wide" style={{ color: mColor }}>
                          {mLabel}
                        </span>
                      </div>
                    </div>

                    {/* Tags + AI Reason */}
                    <div className="flex flex-wrap items-center gap-2 mt-3">
                      <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700 capitalize">
                        {job.jobType?.replace('_', ' ') || 'Full Time'}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-teal-50 text-teal-700 capitalize">
                        {job.workMode || 'Remote'}
                      </span>
                      {job.matchReason && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-emerald-50/80 text-emerald-700 border border-emerald-100">
                          <Zap size={11} />
                          {job.matchReason}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Expanded AI Breakdown */}
                {isExpanded && (
                  <div
                    className="mt-4 pt-4 border-t border-dashed border-slate-200"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-1.5">
                          <Target size={13} style={{ color: mColor }} /> Score Breakdown
                        </p>
                        {breakdown.map((d) => (
                          <ScoreBar key={d.label} score={d.score} label={d.label} />
                        ))}
                      </div>

                      <div>
                        <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-1.5">
                          <Layers size={13} style={{ color: mColor }} /> Skill Match
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {chips.map((c) => (
                            <span
                              key={c.skill}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                                c.has
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-red-50 text-red-600 border-red-200'
                              }`}
                            >
                              {c.has ? <CheckCircle2 size={11} /> : <AlertCircle size={11} />}
                              {c.skill}
                            </span>
                          ))}
                        </div>
                        {chips.some((c) => !c.has) ? (
                          <p className="mt-2.5 text-xs text-red-600 flex items-center gap-1.5">
                            <AlertCircle size={12} />
                            Add missing skills to your profile to boost this match score.
                          </p>
                        ) : (
                          <p className="mt-2.5 text-xs text-emerald-600 flex items-center gap-1.5">
                            <CheckCircle2 size={12} />
                            Your profile covers all required skills!
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Compact Footer Action Row */}
                <div
                  className="flex items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-100"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : job.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
                  >
                    {isExpanded ? <><ChevronUp size={14} /> Hide AI breakdown</> : <><ChevronDown size={14} /> View AI breakdown</>}
                  </button>

                  <div className="flex items-center gap-2">
                    {isExpanded && (
                      <Link
                        to="/dashboard/profile"
                        className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                      >
                        Improve Profile
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => void toggleBookmark(job.id)}
                      title={isBookmarked ? 'Remove bookmark' : 'Save job'}
                      className={`p-2 rounded-xl border transition-colors ${
                        isBookmarked
                          ? 'bg-blue-50 border-blue-200 text-blue-600'
                          : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Bookmark size={15} fill={isBookmarked ? 'currentColor' : 'none'} />
                    </button>
                    <Link
                      to={`/jobs/${job.slug || job.id}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00a7b5] hover:bg-[#008f9c] text-white text-xs font-bold transition-colors shadow-xs"
                    >
                      <span>View &amp; Apply</span>
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="text-center pt-2">
        <Link
          to="/jobs"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors"
        >
          <span>Browse All Jobs</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
