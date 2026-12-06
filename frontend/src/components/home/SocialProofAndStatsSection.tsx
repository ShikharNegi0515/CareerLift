'use client';

import React from 'react';

interface CompanyLogo {
  name: string;
  category?: string;
  node: React.ReactNode;
}

const COMPANIES_ROW_1: CompanyLogo[] = [
  {
    name: 'Neuralink',
    node: (
      <div className="flex items-center gap-2">
        <svg className="h-6 md:h-7 w-auto shrink-0" viewBox="0 0 100 45" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 35 L30 10 L45 35 L60 10 L85 25" />
          <path d="M25 35 L40 20 L55 35" opacity="0.6" />
        </svg>
        <span className="text-xl md:text-2xl font-black tracking-widest uppercase font-mono">Neuralink</span>
      </div>
    ),
  },
  {
    name: 'Cognition',
    node: (
      <div className="flex items-center gap-2.5">
        <svg className="h-6 md:h-7 w-auto shrink-0" viewBox="0 0 24 24" fill="currentColor">
          <rect x="2" y="2" width="8" height="8" rx="2" />
          <rect x="14" y="2" width="8" height="8" rx="2" opacity="0.5" />
          <rect x="2" y="14" width="8" height="8" rx="2" opacity="0.5" />
          <rect x="14" y="14" width="8" height="8" rx="2" />
        </svg>
        <span className="text-xl md:text-2xl font-black tracking-tight font-sans">Cognition</span>
      </div>
    ),
  },
  {
    name: 'Scale AI',
    node: (
      <div className="flex items-center gap-2">
        <svg className="h-6 md:h-7 w-auto shrink-0" viewBox="0 0 24 24" fill="currentColor">
          <path d="M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z" />
          <path d="M13 13l7 7m0-7l-7 7" stroke="currentColor" strokeWidth="2.5" />
        </svg>
        <span className="text-2xl md:text-3xl font-black tracking-tighter font-sans lowercase">scale</span>
      </div>
    ),
  },
  {
    name: 'Lovable',
    node: (
      <div className="flex items-center gap-2">
        <div className="w-5 h-5 rounded-md bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 shrink-0" />
        <span className="text-2xl md:text-3xl font-extrabold tracking-tight font-sans">Lovable</span>
      </div>
    ),
  },
  {
    name: 'Brex',
    node: (
      <div className="flex items-center gap-1.5">
        <span className="text-2xl md:text-3xl font-black tracking-widest font-sans uppercase">
          BRE<span className="text-[#ea580c]">X</span>
        </span>
      </div>
    ),
  },
  {
    name: 'Peloton',
    node: (
      <div className="flex items-center gap-2">
        <svg className="h-6 md:h-7 w-auto shrink-0" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" fill="none" />
          <path d="M8 8 L16 16 M16 8 L12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <span className="text-xl md:text-2xl font-black tracking-widest uppercase font-sans">PELOTON</span>
      </div>
    ),
  },
  {
    name: 'Postman',
    node: (
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-full bg-[#FF6C37] flex items-center justify-center text-white text-xs font-black">
          P
        </div>
        <span className="text-xl md:text-2xl font-black text-[#FF6C37] tracking-wider uppercase font-sans">POSTMAN</span>
      </div>
    ),
  },
  {
    name: 'Klaviyo',
    node: (
      <div className="flex items-center gap-2">
        <div className="w-5 h-5 bg-[#2563eb] rounded-xs transform -rotate-12" />
        <span className="text-xl md:text-2xl font-black tracking-tight font-sans lowercase">klaviyo</span>
      </div>
    ),
  },
  {
    name: 'Chime',
    node: (
      <div className="flex items-center gap-1">
        <span className="text-2xl md:text-3xl font-black text-[#25c974] tracking-tight font-sans lowercase">chime</span>
      </div>
    ),
  },
  {
    name: 'Zipline',
    node: (
      <div className="flex items-center gap-1.5">
        <svg className="h-5 md:h-6 w-auto shrink-0 text-slate-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
          <path d="M4 6 L20 6 L12 18 L4 18" />
        </svg>
        <span className="text-xl md:text-2xl font-black tracking-tight font-sans lowercase">zipline</span>
      </div>
    ),
  },
];

const COMPANIES_ROW_2: CompanyLogo[] = [
  {
    name: 'Stripe',
    node: (
      <div className="flex items-center gap-2">
        <svg className="h-7 md:h-8 w-auto text-[#635BFF] shrink-0" viewBox="0 0 24 24" fill="currentColor">
          <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.594-7.305h.003z"/>
        </svg>
        <span className="text-2xl md:text-3xl font-black text-[#635BFF] tracking-tight">stripe</span>
      </div>
    ),
  },
  {
    name: 'Spotify',
    node: (
      <div className="flex items-center gap-2">
        <svg className="h-7 md:h-8 w-auto text-[#1ED760] shrink-0" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.497 17.306c-.216.353-.674.464-1.027.249-2.813-1.718-6.354-2.107-10.525-1.154-.403.092-.806-.157-.899-.56-.092-.403.157-.806.56-.899 4.568-1.044 8.487-.604 11.642 1.337.353.216.464.674.249 1.027zm1.467-3.26c-.272.443-.852.583-1.295.311-3.22-1.979-8.129-2.551-11.938-1.394-.499.151-1.028-.135-1.179-.634-.151-.499.135-1.028.634-1.179 4.356-1.321 9.774-.683 13.467 1.587.443.272.583.852.311 1.295zm.126-3.41c-3.861-2.293-10.233-2.505-13.921-1.385-.593.18-1.223-.156-1.403-.749-.18-.593.156-1.223.749-1.403 4.243-1.288 11.278-1.042 15.717 1.593.535.317.708 1.01.391 1.545-.317.535-1.01.708-1.545.391z"/>
        </svg>
        <span className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight font-sans">Spotify</span>
      </div>
    ),
  },
  {
    name: 'GitHub',
    node: (
      <div className="flex items-center gap-2">
        <svg className="h-7 md:h-8 w-auto text-slate-900 shrink-0" viewBox="0 0 24 24" fill="currentColor">
          <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
        </svg>
        <span className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight font-sans">GitHub</span>
      </div>
    ),
  },
  {
    name: 'Airbnb',
    node: (
      <div className="flex items-center gap-1.5">
        <svg className="h-7 md:h-8 w-auto text-[#FF5A5F] shrink-0" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12.001 18.275c-1.353-1.697-2.148-3.184-2.413-4.457-.263-1.027-.16-1.848.291-2.465.477-.71 1.188-1.056 2.121-1.056s1.643.345 2.12 1.063c.446.61.558 1.432.286 2.465-.291 1.298-1.085 2.785-2.412 4.458zm9.601 1.14c-.185 1.246-1.034 2.28-2.2 2.783-2.253.98-4.483-.583-6.392-2.704 3.157-3.951 3.74-7.028 2.385-9.018-.795-1.14-1.933-1.695-3.394-1.695-2.944 0-4.563 2.49-3.927 5.382.37 1.565 1.352 3.343 2.917 5.332-.98 1.085-1.91 1.856-2.732 2.333-.636.344-1.245.558-1.828.609-2.679.399-4.778-2.2-3.825-4.88.132-.345.395-.98.845-1.961l.025-.053c1.464-3.178 3.242-6.79 5.285-10.795l.053-.132.58-1.116c.45-.822.635-1.19 1.351-1.643.346-.21.77-.315 1.246-.315.954 0 1.698.558 2.016 1.007.158.239.345.557.582.953l.558 1.089.08.159c2.041 4.004 3.821 7.608 5.279 10.794l.026.025.533 1.22.318.764c.243.613.294 1.222.213 1.858zm1.22-2.39c-.186-.583-.505-1.271-.9-2.094v-.03c-1.889-4.006-3.642-7.608-5.307-10.844l-.111-.163C15.317 1.461 14.468 0 12.001 0c-2.44 0-3.476 1.695-4.535 3.898l-.081.16c-1.669 3.236-3.421 6.843-5.303 10.847v.053l-.559 1.22c-.21.504-.317.768-.345.847C-.172 20.74 2.611 24 5.98 24c.027 0 .132 0 .265-.027h.372c1.75-.213 3.554-1.325 5.384-3.317 1.829 1.989 3.635 3.104 5.382 3.317h.372c.133.027.239.027.265.027 3.37.003 6.152-3.261 4.802-6.975z"/>
        </svg>
        <span className="text-2xl md:text-3xl font-extrabold text-[#FF5A5F] tracking-tight font-sans lowercase">airbnb</span>
      </div>
    ),
  },
  {
    name: 'Netflix',
    node: (
      <div className="flex items-center gap-1.5">
        <svg className="h-7 md:h-8 w-auto text-[#E50914] shrink-0" viewBox="0 0 24 24" fill="currentColor">
          <path d="M5.398 0v.006c3.028 8.556 5.37 15.175 8.348 23.596 2.344.058 4.85.398 4.854.398-2.8-7.924-5.923-16.747-8.487-24zm8.489 0v9.63L18.6 22.951c-.043-7.86-.004-15.913.002-22.95zM5.398 1.05V24c1.873-.225 2.81-.312 4.715-.398v-9.22z"/>
        </svg>
        <span className="text-xl md:text-2xl font-black text-[#E50914] tracking-wider uppercase font-sans">netflix</span>
      </div>
    ),
  },
  {
    name: 'Microsoft',
    node: (
      <div className="flex items-center gap-2">
        <svg className="h-6 md:h-7 w-auto shrink-0" viewBox="0 0 24 24" fill="none">
          <rect width="11" height="11" fill="#F25022"/>
          <rect x="13" width="11" height="11" fill="#7FBA00"/>
          <rect y="13" width="11" height="11" fill="#00A4EF"/>
          <rect x="13" y="13" width="11" height="11" fill="#FFB900"/>
        </svg>
        <span className="text-xl md:text-2xl font-semibold text-slate-800 tracking-tight font-sans">Microsoft</span>
      </div>
    ),
  },
  {
    name: 'Braze',
    node: (
      <div className="flex items-center gap-1.5">
        <span className="text-2xl md:text-3xl font-serif font-black italic tracking-wide text-slate-900">
          braze
        </span>
      </div>
    ),
  },
  {
    name: 'Oklo',
    node: (
      <div className="flex items-center gap-2">
        <div className="w-5 h-5 rounded-full border-2 border-dashed border-slate-900 animate-spin-slow shrink-0" />
        <span className="text-xl md:text-2xl font-black tracking-tight font-sans">Oklo</span>
      </div>
    ),
  },
  {
    name: 'IONQ',
    node: (
      <div className="flex items-center">
        <span className="text-2xl md:text-3xl font-mono font-black tracking-widest text-slate-900">
          ION<span className="text-[#00a7b5]">Q</span>
        </span>
      </div>
    ),
  },
  {
    name: 'Faire',
    node: (
      <div className="flex items-center">
        <span className="text-2xl md:text-3xl font-serif font-medium tracking-widest uppercase text-slate-800">
          FAIRE
        </span>
      </div>
    ),
  },
];

export const SocialProofAndStatsSection: React.FC = () => {
  return (
    <section className="relative bg-white py-16 overflow-hidden">
      {/* Subtle background ambient mesh */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[350px] bg-gradient-to-r from-teal-500/5 via-cyan-500/5 to-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Premium Social Proof Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e6f7f8] text-[#008b97] text-[11px] font-extrabold uppercase tracking-widest mb-3 border border-[#b2e9ec]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00a7b5] animate-pulse" />
            <span>Trusted by Industry Leaders</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight font-heading">
            Powering hiring at the world’s most{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#008b97] to-[#00a7b5]">
              innovative tech companies
            </span>
          </h3>
        </div>

        {/* Dual Infinite Smooth Marquee Rows with Edge Fades */}
        <div className="relative w-full overflow-hidden marquee-mask space-y-7 py-3">
          
          {/* Row 1: Scrolling Left */}
          <div className="animate-marquee-left flex items-center gap-12 sm:gap-16">
            {COMPANIES_ROW_1.concat(COMPANIES_ROW_1).concat(COMPANIES_ROW_1).map((item, idx) => (
              <div
                key={`r1-${item.name}-${idx}`}
                className="flex items-center justify-center shrink-0 grayscale opacity-60 hover:grayscale-0 hover:opacity-100 hover:scale-108 transition-all duration-300 cursor-pointer px-3 select-none"
                title={item.name}
              >
                {item.node}
              </div>
            ))}
          </div>

          {/* Row 2: Scrolling Right for dynamic counter-motion depth */}
          <div className="animate-marquee-right flex items-center gap-12 sm:gap-16">
            {COMPANIES_ROW_2.concat(COMPANIES_ROW_2).concat(COMPANIES_ROW_2).map((item, idx) => (
              <div
                key={`r2-${item.name}-${idx}`}
                className="flex items-center justify-center shrink-0 grayscale opacity-60 hover:grayscale-0 hover:opacity-100 hover:scale-108 transition-all duration-300 cursor-pointer px-3 select-none"
                title={item.name}
              >
                {item.node}
              </div>
            ))}
          </div>

        </div>

        {/* Wellfound Subtext Tag */}
        <div className="text-center mt-6 mb-12">
          <span className="text-[11px] sm:text-xs font-mono font-bold tracking-wider uppercase text-slate-400">
            <span className="text-[#00a7b5] font-black">+ 27,000</span> MORE FAST-GROWING TECH TEAMS HIRING ON CAREERLIFT TODAY
          </span>
        </div>

        {/* Clean, Modern Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-10 border-t border-slate-100">
          {[
            {
              number: '50,000+',
              label: 'Active Jobs',
              color: 'text-[#00a7b5]',
              desc: 'Live verified engineering & tech roles',
            },
            {
              number: '120,000+',
              label: 'Registered Companies',
              color: 'text-slate-900',
              desc: 'Startups to leading enterprise teams',
            },
            {
              number: '2.5M+',
              label: 'Job Seekers',
              color: 'text-emerald-600',
              desc: 'Global talent across 50 states & hubs',
            },
            {
              number: '94%',
              label: 'Success Rate',
              color: 'text-amber-600',
              desc: 'Direct connection to hiring managers',
            },
          ].map((s) => (
            <div
              key={s.label}
              className="text-center px-4 py-5 rounded-2xl bg-white/70 hover:bg-slate-50/90 border border-transparent hover:border-slate-200/80 transition-all duration-300 shadow-2xs hover:shadow-sm group"
            >
              <span className={`block text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight font-mono ${s.color} transition-transform group-hover:scale-105 duration-300`}>
                {s.number}
              </span>
              <span className="block text-xs font-bold text-slate-700 mt-2 uppercase tracking-wider">
                {s.label}
              </span>
              <span className="block text-[11px] text-slate-400 font-medium mt-1">
                {s.desc}
              </span>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default SocialProofAndStatsSection;
