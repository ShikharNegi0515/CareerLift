// US Tech Company Compensation & Visa Database (Levels.fyi & USCIS H-1B LCA 2025/2026 calibrated)

export interface CompanyCompProfile {
  id: string;
  name: string;
  slug: string;
  logoInitial: string;
  color: string;
  tier: 'Tier 1 Big Tech' | 'Top Tier Unicorn' | 'High-Growth Tech' | 'Enterprise Cloud';
  stockSymbol?: string;
  headquarters: string;
  remotePolicy: 'Remote First' | 'Hybrid (3 days)' | 'Hybrid (2 days)' | 'In-Office' | 'In-Office (5 days mandatory)';
  vestingSchedule: 'Equal (25%/yr)' | 'Amazon Backloaded (5/15/40/40)' | 'Frontloaded (33/33/22/12)' | 'Monthly Vesting';
  levels: {
    title: string;
    level: string;
    base: number;
    equity: number;
    bonus: number;
    total: number;
  }[];
  h1bStats: {
    totalFilings2025: number;
    approvalRate: number; // e.g. 98.4%
    medianLcaWage: number;
    permSupport: boolean;
    dayOneGreenCard: boolean;
    topSponsoredRoles: string[];
  };
}

export const COMPANY_PROFILES: Record<string, CompanyCompProfile> = {
  google: {
    id: 'google',
    name: 'Google (Alphabet)',
    slug: 'google',
    logoInitial: 'GO',
    color: '#4285f4',
    tier: 'Tier 1 Big Tech',
    stockSymbol: 'NASDAQ: GOOGL',
    headquarters: 'Mountain View, CA',
    remotePolicy: 'Hybrid (3 days)',
    vestingSchedule: 'Frontloaded (33/33/22/12)',
    levels: [
      { title: 'Software Engineer II', level: 'L3', base: 145000, equity: 48000, bonus: 21000, total: 214000 },
      { title: 'Software Engineer III', level: 'L4', base: 178000, equity: 85000, bonus: 28000, total: 291000 },
      { title: 'Senior Software Engineer', level: 'L5', base: 215000, equity: 145000, bonus: 38000, total: 398000 },
      { title: 'Staff Software Engineer', level: 'L6', base: 265000, equity: 220000, bonus: 55000, total: 540000 },
    ],
    h1bStats: {
      totalFilings2025: 4180,
      approvalRate: 99.1,
      medianLcaWage: 175000,
      permSupport: true,
      dayOneGreenCard: true,
      topSponsoredRoles: ['Software Engineer', 'Research Scientist', 'Data Engineer', 'Site Reliability Engineer'],
    },
  },
  meta: {
    id: 'meta',
    name: 'Meta (Facebook)',
    slug: 'meta',
    logoInitial: 'ME',
    color: '#0668e1',
    tier: 'Tier 1 Big Tech',
    stockSymbol: 'NASDAQ: META',
    headquarters: 'Menlo Park, CA',
    remotePolicy: 'Hybrid (3 days)',
    vestingSchedule: 'Equal (25%/yr)',
    levels: [
      { title: 'Software Engineer', level: 'E3', base: 142000, equity: 50000, bonus: 18000, total: 210000 },
      { title: 'Software Engineer', level: 'E4', base: 175000, equity: 95000, bonus: 26000, total: 296000 },
      { title: 'Senior Software Engineer', level: 'E5', base: 220000, equity: 160000, bonus: 40000, total: 420000 },
      { title: 'Staff Software Engineer', level: 'E6', base: 275000, equity: 280000, bonus: 65000, total: 620000 },
    ],
    h1bStats: {
      totalFilings2025: 3250,
      approvalRate: 98.6,
      medianLcaWage: 182000,
      permSupport: true,
      dayOneGreenCard: true,
      topSponsoredRoles: ['Software Engineer', 'Production Engineer', 'ML Research Scientist', 'Product Designer'],
    },
  },
  stripe: {
    id: 'stripe',
    name: 'Stripe',
    slug: 'stripe',
    logoInitial: 'ST',
    color: '#635bff',
    tier: 'Top Tier Unicorn',
    stockSymbol: 'Private / Pre-IPO',
    headquarters: 'San Francisco, CA',
    remotePolicy: 'Remote First',
    vestingSchedule: 'Equal (25%/yr)',
    levels: [
      { title: 'Software Engineer', level: 'L1', base: 148000, equity: 45000, bonus: 15000, total: 208000 },
      { title: 'Software Engineer', level: 'L2', base: 182000, equity: 90000, bonus: 24000, total: 296000 },
      { title: 'Senior Software Engineer', level: 'L3', base: 225000, equity: 155000, bonus: 35000, total: 415000 },
      { title: 'Staff Software Engineer', level: 'L4', base: 280000, equity: 260000, bonus: 55000, total: 595000 },
    ],
    h1bStats: {
      totalFilings2025: 780,
      approvalRate: 99.4,
      medianLcaWage: 188000,
      permSupport: true,
      dayOneGreenCard: true,
      topSponsoredRoles: ['Infrastructure Engineer', 'Backend Engineer', 'Full Stack Engineer', 'Security Engineer'],
    },
  },
  amazon: {
    id: 'amazon',
    name: 'Amazon / AWS',
    slug: 'amazon',
    logoInitial: 'AM',
    color: '#ff9900',
    tier: 'Tier 1 Big Tech',
    stockSymbol: 'NASDAQ: AMZN',
    headquarters: 'Seattle, WA',
    remotePolicy: 'In-Office (5 days mandatory)',
    vestingSchedule: 'Amazon Backloaded (5/15/40/40)',
    levels: [
      { title: 'Software Dev Engineer I', level: 'SDE I (L4)', base: 138000, equity: 35000, bonus: 22000, total: 195000 },
      { title: 'Software Dev Engineer II', level: 'SDE II (L5)', base: 172000, equity: 75000, bonus: 30000, total: 277000 },
      { title: 'Senior SDE', level: 'Senior SDE (L6)', base: 210000, equity: 135000, bonus: 42000, total: 387000 },
      { title: 'Principal SDE', level: 'Principal (L7)', base: 255000, equity: 230000, bonus: 60000, total: 545000 },
    ],
    h1bStats: {
      totalFilings2025: 6890,
      approvalRate: 98.1,
      medianLcaWage: 165000,
      permSupport: true,
      dayOneGreenCard: false,
      topSponsoredRoles: ['Software Development Engineer', 'Systems Development Engineer', 'Applied Scientist', 'Cloud Architect'],
    },
  },
  netflix: {
    id: 'netflix',
    name: 'Netflix',
    slug: 'netflix',
    logoInitial: 'NF',
    color: '#e50914',
    tier: 'Tier 1 Big Tech',
    stockSymbol: 'NASDAQ: NFLX',
    headquarters: 'Los Gatos, CA',
    remotePolicy: 'Hybrid (2 days)',
    vestingSchedule: 'Equal (25%/yr)',
    levels: [
      { title: 'Software Engineer', level: 'L4', base: 220000, equity: 40000, bonus: 0, total: 260000 },
      { title: 'Senior Software Engineer', level: 'L5', base: 360000, equity: 90000, bonus: 0, total: 450000 },
      { title: 'Staff Software Engineer', level: 'L6', base: 450000, equity: 150000, bonus: 0, total: 600000 },
    ],
    h1bStats: {
      totalFilings2025: 310,
      approvalRate: 99.2,
      medianLcaWage: 260000,
      permSupport: true,
      dayOneGreenCard: true,
      topSponsoredRoles: ['Senior Software Engineer', 'Content Platform Architect', 'Data Scientist'],
    },
  },
  apple: {
    id: 'apple',
    name: 'Apple',
    slug: 'apple',
    logoInitial: 'AP',
    color: '#555555',
    tier: 'Tier 1 Big Tech',
    stockSymbol: 'NASDAQ: AAPL',
    headquarters: 'Cupertino, CA',
    remotePolicy: 'Hybrid (3 days)',
    vestingSchedule: 'Equal (25%/yr)',
    levels: [
      { title: 'ICT2 (Software Engineer)', level: 'ICT2', base: 135000, equity: 35000, bonus: 15000, total: 185000 },
      { title: 'ICT3 (Software Engineer)', level: 'ICT3', base: 165000, equity: 70000, bonus: 24000, total: 259000 },
      { title: 'ICT4 (Senior Software Engineer)', level: 'ICT4', base: 205000, equity: 125000, bonus: 35000, total: 365000 },
      { title: 'ICT5 (Staff Software Engineer)', level: 'ICT5', base: 255000, equity: 210000, bonus: 50000, total: 515000 },
    ],
    h1bStats: {
      totalFilings2025: 2450,
      approvalRate: 98.9,
      medianLcaWage: 172000,
      permSupport: true,
      dayOneGreenCard: true,
      topSponsoredRoles: ['Software Development Engineer', 'Hardware Engineer', 'AI/ML Research Scientist'],
    },
  },
  openai: {
    id: 'openai',
    name: 'OpenAI',
    slug: 'openai',
    logoInitial: 'OA',
    color: '#10a37f',
    tier: 'Top Tier Unicorn',
    stockSymbol: 'Private (PPUs / Profit Participation)',
    headquarters: 'San Francisco, CA',
    remotePolicy: 'Hybrid (3 days)',
    vestingSchedule: 'Equal (25%/yr)',
    levels: [
      { title: 'Member of Technical Staff (MTS)', level: 'L4', base: 210000, equity: 220000, bonus: 0, total: 430000 },
      { title: 'Senior Member of Tech Staff', level: 'L5', base: 260000, equity: 390000, bonus: 0, total: 650000 },
      { title: 'Principal / Research Lead', level: 'L6', base: 320000, equity: 600000, bonus: 0, total: 920000 },
    ],
    h1bStats: {
      totalFilings2025: 420,
      approvalRate: 99.8,
      medianLcaWage: 235000,
      permSupport: true,
      dayOneGreenCard: true,
      topSponsoredRoles: ['Research Scientist', 'MTS - Scaling & Alignment', 'Kernel Engineer', 'Security Engineer'],
    },
  },
};
