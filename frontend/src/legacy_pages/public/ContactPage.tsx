'use client';

import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin, Phone, Mail, Clock, Send, CheckCircle2, ChevronDown,
  Loader2, Sparkles, MessageSquare, ShieldCheck, ArrowRight,
  HelpCircle, Search, Briefcase, Zap, UserCheck
} from 'lucide-react';
import api from '@/api/client';

interface FaqItem {
  q: string;
  a: string;
  category: 'General' | 'Job Seekers' | 'Employers' | 'Security';
}

const faqs: FaqItem[] = [
  {
    category: 'Job Seekers',
    q: 'Is CareerLift really 100% free for job seekers?',
    a: 'Yes, absolutely. CareerLift is completely free for job seekers forever. You can create your profile, upload and scan your resume with our AI ATS optimizer, apply with one-click, and message verified hiring managers without any paywalls or hidden fees.',
  },
  {
    category: 'Job Seekers',
    q: 'What is SB 1162 Pay Transparency and how does it protect me?',
    a: 'Under California SB 1162 and US Pay Transparency laws, every employer on CareerLift is legally mandated to display an authentic, verified salary or compensation range directly on every job listing. You will never encounter "Salary DOE" or misleading commission-only surprises.',
  },
  {
    category: 'Employers',
    q: 'How do I post a job as an employer or recruiter?',
    a: 'Simply click "Register as Recruiter / Employer" to set up your verified company dossier. Once our team approves your business domain, you can post unlimited tech roles, review ATS-scored candidates, and contact pre-vetted engineers directly.',
  },
  {
    category: 'Job Seekers',
    q: 'How does CareerLift eliminate recruiter spam and ghosting?',
    a: 'Unlike legacy job boards, we verify every company before they can reach out to candidates. Furthermore, our platform tracks your application through a Jira-style stage pipeline (Application Received → Under Review → Interview Scheduled → Offer), providing real-time stage alerts so you never wonder where you stand.',
  },
  {
    category: 'Security',
    q: 'Is my personal contact information protected?',
    a: 'Yes. Your personal phone number and personal email remain encrypted and are only disclosed to hiring teams when you explicitly submit an application for their open position. We never sell candidate data to third-party telemarketers.',
  },
  {
    category: 'Employers',
    q: 'Can we integrate CareerLift with our existing ATS (Greenhouse, Lever, Workday)?',
    a: 'Yes. CareerLift offers direct webhook and API synchronization with leading Applicant Tracking Systems including Greenhouse, Lever, Ashby, and Workday for enterprise hiring plans.',
  },
  {
    category: 'General',
    q: 'How quickly does CareerLift support respond to questions?',
    a: 'Our dedicated support team operates Monday through Friday, 9:00 AM – 6:00 PM EST, and guarantees a response to all support inquiries within 24 business hours.',
  },
];

export default function ContactPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [faqCategory, setFaqCategory] = useState<'All' | 'Job Seekers' | 'Employers' | 'Security'>('All');
  const [faqSearch, setFaqSearch] = useState('');

  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; email?: string; subject?: string; message?: string }>({});

  const validate = () => {
    const errs: { name?: string; email?: string; subject?: string; message?: string } = {};

    if (!form.name.trim()) {
      errs.name = 'Full name is required.';
    }

    const trimmedEmail = form.email.trim();
    if (!trimmedEmail) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errs.email = 'Please enter a valid email address containing "@" and a domain.';
    }

    if (!form.subject) {
      errs.subject = 'Please select a topic / subject.';
    }

    if (!form.message.trim()) {
      errs.message = 'Please provide a detailed message.';
    } else if (form.message.trim().length < 10) {
      errs.message = 'Message must be at least 10 characters long.';
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      await api.post('/support', {
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
      });
      setSubmitted(true);
    } catch (err: any) {
      setSubmitError(err.response?.data?.message || 'Failed to send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCategory = faqCategory === 'All' || faq.category === faqCategory;
    const matchesSearch =
      faq.q.toLowerCase().includes(faqSearch.toLowerCase()) ||
      faq.a.toLowerCase().includes(faqSearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* ── Hero Section (MediaNV Signature Dark / Teal Glow) ── */}
      <section className="relative overflow-hidden bg-[#0d161a] text-white pt-24 pb-20 lg:pt-32 lg:pb-28">
        <div className="absolute top-0 right-1/4 w-[600px] h-[400px] bg-gradient-to-br from-[#00a7b5]/20 via-[#34e2e4]/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-[500px] h-[350px] bg-gradient-to-tr from-emerald-500/15 via-teal-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="container max-w-6xl mx-auto px-6 sm:px-8 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-[#34e2e4] border border-white/15 text-xs font-bold uppercase tracking-wider mb-6 backdrop-blur-md">
              <Sparkles size={14} className="text-[#34e2e4]" />
              <span>Contact &bull; 24/7 Dedicated Support</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.08] mb-6 font-heading">
              We’re here to help you{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-[#34e2e4] to-[#00a7b5]">
                elevate your career.
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 font-medium leading-relaxed max-w-2xl">
              Have questions about verified salary transparency, ATS scoring, or recruiter partnerships? Our team is ready to assist you.
            </p>
          </div>
        </div>
      </section>

      {/* ── Contact Section (Form + Information Cards) ── */}
      <section
        className="relative container max-w-6xl mx-auto px-6 sm:px-8"
        style={{ paddingTop: '3.5rem', paddingBottom: '5rem' }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Interactive Contact Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-10 shadow-xl border border-slate-200/90">
            <div className="mb-8">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e6f7f8] text-[#008b97] text-xs font-bold uppercase tracking-wider">
                  <MessageSquare size={13} />
                  <span>Send a Message</span>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[11px] font-bold text-emerald-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Avg. response &lt; 4 hrs
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">
                Get in touch with our team
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Fill out the details below and a CareerLift specialist will reach out within 24 business hours.
              </p>
            </div>

            {submitted ? (
              <div className="p-8 text-center bg-emerald-50/60 rounded-2xl border border-emerald-200 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="text-xl font-black text-slate-900">Message Delivered Safely!</h3>
                <p className="text-sm text-slate-600 max-w-sm mx-auto font-medium">
                  Thank you for reaching out. We have received your inquiry and our team will get back to you shortly at <span className="font-bold text-slate-900">{form.email}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({ name: '', email: '', subject: '', message: '' });
                  }}
                  className="px-6 py-2.5 rounded-full bg-[#00a7b5] text-white font-extrabold text-xs uppercase tracking-wider shadow-md hover:bg-[#008b97] transition-all cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alex Morgan"
                      value={form.name}
                      onChange={(e) => {
                        setForm({ ...form, name: e.target.value });
                        if (fieldErrors.name) setFieldErrors({ ...fieldErrors, name: undefined });
                      }}
                      className={`w-full bg-slate-50 border ${fieldErrors.name ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-[#00a7b5]'} rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-[#00a7b5]/20`}
                    />
                    {fieldErrors.name && (
                      <p className="mt-1 text-xs text-rose-600 font-semibold">{fieldErrors.name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. alex@company.com"
                      value={form.email}
                      onChange={(e) => {
                        setForm({ ...form, email: e.target.value });
                        if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: undefined });
                      }}
                      className={`w-full bg-slate-50 border ${fieldErrors.email ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-[#00a7b5]'} rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-[#00a7b5]/20`}
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs text-rose-600 font-semibold">{fieldErrors.email}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                    Topic / Subject *
                  </label>
                  <select
                    required
                    value={form.subject}
                    onChange={(e) => {
                      setForm({ ...form, subject: e.target.value });
                      if (fieldErrors.subject) setFieldErrors({ ...fieldErrors, subject: undefined });
                    }}
                    className={`w-full bg-slate-50 border ${fieldErrors.subject ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-[#00a7b5]'} rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-[#00a7b5]/20`}
                  >
                    <option value="">Select a reason for contact</option>
                    <option value="Candidate Support & Job Search">Candidate Support &amp; Job Search</option>
                    <option value="Employer Hiring & Recruiter Access">Employer Hiring &amp; Recruiter Access</option>
                    <option value="Resume ATS Scanner Feedback">Resume ATS Scanner Feedback</option>
                    <option value="Pay Transparency & SB 1162 Questions">Pay Transparency &amp; SB 1162 Questions</option>
                    <option value="Enterprise API & ATS Integrations">Enterprise API &amp; ATS Integrations</option>
                    <option value="Other Inquiries">Other Inquiries</option>
                  </select>
                  {fieldErrors.subject && (
                    <p className="mt-1 text-xs text-rose-600 font-semibold">{fieldErrors.subject}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                    Detailed Message *
                  </label>
                  <textarea
                    rows={5}
                    required
                    placeholder="Tell us what you need help with (at least 10 characters)..."
                    value={form.message}
                    onChange={(e) => {
                      setForm({ ...form, message: e.target.value });
                      if (fieldErrors.message) setFieldErrors({ ...fieldErrors, message: undefined });
                    }}
                    className={`w-full bg-slate-50 border ${fieldErrors.message ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-[#00a7b5]'} rounded-xl p-4 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-[#00a7b5]/20 resize-y`}
                  />
                  {fieldErrors.message && (
                    <p className="mt-1 text-xs text-rose-600 font-semibold">{fieldErrors.message}</p>
                  )}
                </div>

                {submitError && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                    {submitError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#00a7b5] hover:bg-[#008b97] text-white font-black text-sm uppercase tracking-wider transition-all shadow-md shadow-[#00a7b5]/20 hover:shadow-lg hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Sending message...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Inquiry</span>
                      <Send size={16} />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Verified Office Info & Recruiter Fast-Track Card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200/90 space-y-6">
              <h3 className="text-lg font-black text-slate-900 tracking-tight pb-3 border-b border-slate-100">
                Direct Contact Channels
              </h3>

              {[
                {
                  icon: MapPin,
                  label: 'Global Headquarters',
                  val: '123 Career Street, Suite 400\nNew York, NY 10001, USA',
                  color: 'text-[#00a7b5]',
                  bg: 'bg-[#e6f7f8]',
                },
                {
                  icon: Mail,
                  label: 'Official Inquiries',
                  val: 'support@careerlift.io\nhiring@careerlift.io',
                  color: 'text-emerald-500',
                  bg: 'bg-emerald-50',
                },
                {
                  icon: Phone,
                  label: 'Telephone Support',
                  val: '+1 (555) 123-4567\nMon–Fri, 9am–6pm EST',
                  color: 'text-indigo-500',
                  bg: 'bg-indigo-50',
                },
                {
                  icon: Clock,
                  label: 'Response SLA',
                  val: '< 24 hours guaranteed response for all ticket submissions',
                  color: 'text-amber-500',
                  bg: 'bg-amber-50',
                },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center shrink-0`}>
                    <item.icon size={18} className={item.color} />
                  </div>
                  <div>
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                      {item.label}
                    </span>
                    <p className="text-xs sm:text-sm font-bold text-slate-800 whitespace-pre-line leading-relaxed">
                      {item.val}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Recruiter Fast-Track Box */}
            <div
              className="rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl"
              style={{ background: 'linear-gradient(135deg, #0d161a 0%, #162a32 100%)' }}
            >
              <div className="absolute top-0 right-0 w-44 h-44 bg-[#00a7b5]/15 rounded-full blur-2xl pointer-events-none" />
              <div className="relative z-10 space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#34e2e4] text-xs font-bold uppercase tracking-wider">
                  <Briefcase size={12} />
                  <span>For Hiring Teams</span>
                </div>
                <h4 className="text-xl font-black text-white tracking-tight">
                  Looking to hire pre-vetted engineers &amp; product leaders?
                </h4>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
                  Create your recruiter dossier in less than 2 minutes. Post jobs free with zero upfront commitments.
                </p>
                <Link
                  to="/post-job"
                  className="inline-flex items-center justify-center gap-2 w-full py-3 px-5 rounded-xl bg-[#00a7b5] hover:bg-[#008b97] text-white font-black text-xs uppercase tracking-wider transition-all shadow-md hover:scale-[1.01]"
                >
                  <span>Register as Employer Free</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ── Modernized Frequently Asked Questions Section ── */}
      <section id="faq" className="py-24 bg-white border-t border-slate-200/80">
        <div className="container max-w-5xl mx-auto px-6 sm:px-8">
          
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e6f7f8] text-[#008b97] text-xs font-bold uppercase tracking-wider mb-3">
              <HelpCircle size={13} />
              <span>Got Questions?</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-medium">
              Everything you need to know about our transparency guarantee, candidate protections, and recruiter tooling.
            </p>
          </div>

          {/* Search & Filter Bar */}
          <div className="max-w-2xl mx-auto mb-10 space-y-4">
            <div className="relative">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search FAQs (e.g. salary, ATS, fee, security)..."
                value={faqSearch}
                onChange={(e) => setFaqSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-2xl pl-11 pr-4 py-3 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#00a7b5] focus:ring-2 focus:ring-[#00a7b5]/20 shadow-xs"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {(['All', 'Job Seekers', 'Employers', 'Security'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFaqCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                    faqCategory === cat
                      ? 'bg-[#00a7b5] text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Accordion FAQ Cards */}
          <div className="max-w-3xl mx-auto space-y-3.5">
            {filteredFaqs.length === 0 ? (
              <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-200 text-slate-500 text-sm">
                No matching questions found for "{faqSearch}". Please send us a message above and we'll reply directly!
              </div>
            ) : (
              filteredFaqs.map((faq, i) => {
                const isOpen = openFaq === i;
                return (
                  <div
                    key={i}
                    className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                      isOpen
                        ? 'border-[#00a7b5] shadow-md bg-white'
                        : 'border-slate-200 hover:border-slate-300 bg-slate-50/70 hover:bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : i)}
                      className="w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-left cursor-pointer select-none"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-[#00a7b5] shrink-0" />
                        <span className="font-extrabold text-sm sm:text-base text-slate-900 leading-snug">
                          {faq.q}
                        </span>
                      </div>
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 bg-[#e6f7f8] text-[#00a7b5]' : 'bg-slate-200/80 text-slate-500'
                        }`}
                      >
                        <ChevronDown size={16} />
                      </div>
                    </button>

                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-6 pt-1 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-100/80 font-medium auth-tab-content-enter">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Still have questions banner */}
          <div className="mt-14 p-6 sm:p-8 rounded-3xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div>
              <h4 className="text-base font-black text-slate-900">Still have questions?</h4>
              <p className="text-xs text-slate-500 mt-0.5">Can't find the answer you're looking for? Please chat to our friendly team.</p>
            </div>
            <a
              href="mailto:support@careerlift.io"
              className="px-6 py-2.5 rounded-full bg-[#00a7b5] text-white font-extrabold text-xs uppercase tracking-wider hover:bg-[#008b97] transition-all shadow-xs shrink-0"
            >
              Email Support Team
            </a>
          </div>

        </div>
      </section>
    </div>
  );
}
