'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Briefcase, MapPin, DollarSign, Building2, Sparkles, ArrowRight,
  ShieldCheck, CheckCircle2, ChevronRight, HelpCircle, Flame, ExternalLink
} from 'lucide-react';
import { SeoCategoryConfig, SEO_ROLES, SEO_LOCATIONS } from '@/config/seoTaxonomy';
import { formatSalaryRange } from '@/utils/salary';
import { formatTimeAgo } from '@/utils/date';

interface ProgrammaticLandingViewProps {
  roleConfig: SeoCategoryConfig;
  locationConfig?: { name: string; slug: string; region: string; description: string };
  initialJobs: any[];
}

export default function ProgrammaticLandingView({
  roleConfig,
  locationConfig,
  initialJobs,
}: ProgrammaticLandingViewProps) {
  const [jobs, setJobs] = useState<any[]>(initialJobs || []);
  const [loading, setLoading] = useState(false);

  const locName = locationConfig?.name || '';
  const pageTitle = locName
    ? `${roleConfig.role} Jobs in ${locName}`
    : `${roleConfig.role} Jobs`;

  const pageSubheading = locName
    ? `Explore open, verified ${roleConfig.role} opportunities in ${locName}. Transparent salary benchmarks starting from ${roleConfig.avgSalary}.`
    : roleConfig.subheading;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Breadcrumb Bar */}
      <nav aria-label="Breadcrumb" className="bg-white border-b border-slate-200 py-3 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-center space-x-2 text-xs sm:text-sm text-slate-500">
          <Link href="/" className="hover:text-teal-600 transition">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <Link href="/jobs" className="hover:text-teal-600 transition">Jobs</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <Link href={`/jobs/role/${roleConfig.slug}`} className="hover:text-teal-600 transition font-medium text-slate-700">
            {roleConfig.role}
          </Link>
          {locName && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-teal-600 font-semibold">{locName}</span>
            </>
          )}
        </div>
      </nav>

      {/* Hero Header Banner */}
      <section className="bg-gradient-to-b from-white via-teal-50/20 to-slate-50 border-b border-slate-200 py-12 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold rounded-full mb-3">
                <Flame className="w-3.5 h-3.5 text-teal-600 animate-pulse" />
                <span>Actively Hiring • SB 1162 Salary Transparent</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                {pageTitle}
              </h1>
              <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed">
                {pageSubheading}
              </p>

              {/* Quick High-Intent Badges */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-xs">
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                  <span>Market Avg: <strong>{roleConfig.avgSalary}</strong></span>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-xs">
                  <ShieldCheck className="w-4 h-4 text-teal-600" />
                  <span>100% Verified Technical Employers</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-xs">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Instant Guest Apply Available</span>
                </div>
              </div>
            </div>

            {/* CTA action card */}
            <div className="flex flex-col sm:flex-row md:flex-col gap-3 shrink-0">
              <Link
                href={`/jobs?keyword=${encodeURIComponent(roleConfig.keyword)}${locName ? `&location=${encodeURIComponent(locName)}` : ''}`}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-md transition-all text-sm group"
              >
                <span>Browse All Matches</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </Link>
              <Link
                href="/register?role=job_seeker"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white hover:bg-slate-100 text-slate-800 font-semibold border border-slate-300 rounded-xl transition text-sm"
              >
                Create Job Alert
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Job List Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <span>Featured Openings</span>
                <span className="text-xs bg-teal-100 text-teal-800 font-bold px-2.5 py-0.5 rounded-full">
                  {jobs.length} Available
                </span>
              </h2>
              <span className="text-xs text-slate-500">Updated hourly</span>
            </div>

            {jobs.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
                <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">New positions opening shortly</h3>
                <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                  Our crawler and partner employers update verified {roleConfig.role} listings daily. Explore our full job catalog below.
                </p>
                <div className="mt-5">
                  <Link
                    href={`/jobs?keyword=${encodeURIComponent(roleConfig.keyword)}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-teal-600 text-white rounded-xl text-sm font-semibold hover:bg-teal-700 transition"
                  >
                    View Global {roleConfig.role} Jobs
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {jobs.map((job) => {
                  const sal = formatSalaryRange(job.salaryMin, job.salaryMax);
                  const companyName = job.company?.name || job.companyName || 'Verified Employer';
                  const jobLoc = job.location || (job.remote ? 'Remote' : 'US');
                  const postedTime = formatTimeAgo(job.createdAt);

                  return (
                    <article
                      key={job.id}
                      className="bg-white border border-slate-200 hover:border-teal-400 hover:shadow-md transition-all rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 text-teal-700 font-black flex items-center justify-center shrink-0 text-base">
                          {companyName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-semibold text-slate-500">{companyName}</span>
                            {job.remote && (
                              <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.2 rounded-md">
                                Remote
                              </span>
                            )}
                            <span className="text-xs text-slate-400" suppressHydrationWarning>• {postedTime}</span>
                          </div>
                          <h3 className="text-base font-bold text-slate-900 group-hover:text-teal-600 transition mt-0.5">
                            <Link href={`/jobs/${job.slug || job.id}`}>
                              {job.title}
                            </Link>
                          </h3>
                          <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-500">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-slate-400" />
                              {jobLoc}
                            </span>
                            <span className="flex items-center gap-1 font-semibold text-slate-700">
                              <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                              {sal.formatted}
                            </span>
                            <span>•</span>
                            <span>{postedTime}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <Link
                          href={`/jobs/${job.slug || job.id}`}
                          className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg transition inline-flex items-center gap-1"
                        >
                          <span>Apply</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* In-Depth Guide & Career Overview for SEO Content Depth */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 mt-8">
              <h2 className="text-2xl font-bold text-slate-900">
                {roleConfig.role} Career Overview & Hiring Guide
              </h2>
              <div className="mt-4 text-sm text-slate-600 space-y-3 leading-relaxed">
                <p>
                  As companies accelerate digital engineering, demand for skilled <strong>{roleConfig.role}</strong> professionals remains at an all-time high. On CareerLift, hiring managers specifically evaluate candidates on practical system design, clean architecture, and velocity.
                </p>
                <p>
                  The typical base compensation ranges from <strong>{roleConfig.avgSalary}</strong> with additional equity grants, comprehensive health insurance, and 401(k) matching at leading technology organizations.
                </p>
              </div>

              {/* High Demand Skills Matrix */}
              <div className="mt-6 pt-6 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3">
                  Top Skills Required for {roleConfig.role}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {roleConfig.popularSkills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-700 text-xs font-medium rounded-lg border border-slate-200 transition"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Dynamic FAQs for Google Rich Snippets */}
              {roleConfig.faqs.length > 0 && (
                <div className="mt-8 pt-6 border-t border-slate-100">
                  <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-teal-600" />
                    <span>Frequently Asked Questions</span>
                  </h3>
                  <div className="space-y-4">
                    {roleConfig.faqs.map((faq, idx) => (
                      <div key={idx} className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                        <h4 className="font-semibold text-slate-900 text-sm">{faq.question}</h4>
                        <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Right Sidebar: Internal Linking Mesh for PageRank Spread */}
          <aside className="space-y-6">
            {/* Filter by Top Locations */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-teal-600" />
                <span>{roleConfig.role} by Location</span>
              </h3>
              <ul className="space-y-1.5 text-xs">
                {Object.values(SEO_LOCATIONS).map((loc) => (
                  <li key={loc.slug}>
                    <Link
                      href={`/jobs/role/${roleConfig.slug}/${loc.slug}`}
                      className="flex items-center justify-between py-1.5 px-2.5 rounded-lg text-slate-600 hover:bg-teal-50 hover:text-teal-700 transition"
                    >
                      <span>{loc.name}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Other Related Engineering Roles */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-teal-600" />
                <span>Explore Other Engineering Roles</span>
              </h3>
              <ul className="space-y-1.5 text-xs">
                {Object.values(SEO_ROLES)
                  .filter((r) => r.slug !== roleConfig.slug)
                  .map((otherRole) => (
                    <li key={otherRole.slug}>
                      <Link
                        href={`/jobs/role/${otherRole.slug}`}
                        className="flex items-center justify-between py-1.5 px-2.5 rounded-lg text-slate-600 hover:bg-teal-50 hover:text-teal-700 transition"
                      >
                        <span>{otherRole.role}</span>
                        <span className="text-[11px] text-slate-400 font-mono">{otherRole.avgSalary.split(' - ')[0]}</span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>

            {/* Resume Optimizer Lead Magnet Promo Box (Teaser for Feature #2) */}
            <div className="bg-gradient-to-br from-teal-900 to-slate-900 text-white rounded-2xl p-6 shadow-md">
              <span className="text-xs uppercase font-extrabold text-teal-300 tracking-wider">Free Career Tool</span>
              <h4 className="text-lg font-bold mt-1 text-white">Free ATS Resume Scanner</h4>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                Scan your resume against top {roleConfig.role} job listings to identify missing keywords and boost your HR interview match rate.
              </p>
              <Link
                href="/resume-analyzer"
                className="mt-4 inline-flex items-center justify-center w-full px-4 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-xl text-xs transition"
              >
                Scan Resume Free
              </Link>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

