/**
 * Seed Blog Posts — Run once to populate SEO-ready blog content
 *
 * Usage (backend must be running on localhost:3000):
 *   cd backend
 *   SEED_ADMIN_EMAIL=admin@careerlift.io SEED_ADMIN_PASSWORD=YourPass npx ts-node --esm scripts/seed-blog.ts
 *
 * Note: Posts are also seeded directly via SQL in scratch/seed-blog.sql if you prefer DB injection.
 */

/* eslint-disable @typescript-eslint/no-require-imports */
/// <reference types="node" />

const API = 'http://localhost:3000/api';
const ADMIN_EMAIL = (process as NodeJS.Process).env['SEED_ADMIN_EMAIL'] ?? 'admin@careerlift.io';
const ADMIN_PASSWORD = (process as NodeJS.Process).env['SEED_ADMIN_PASSWORD'] ?? '';

const POSTS = [
  {
    title: 'How to Write a Resume That Beats ATS in 2025',
    slug: 'how-to-write-ats-resume-2025',
    category: 'Career Advice',
    excerpt:
      "Most resumes get rejected before a human reads them. Here's exactly how to format and keyword-optimize your resume to pass Applicant Tracking Systems used by top tech companies.",
    content: `<h2>Why 75% of Resumes Get Rejected Automatically</h2>
<p>Most companies use Applicant Tracking Systems (ATS) to filter resumes before a recruiter sees them. If your resume isn't formatted correctly, it gets rejected instantly — no matter how qualified you are.</p>
<h2>The 5 ATS Rules That Matter</h2>
<h3>1. Use a Simple Single-Column Layout</h3>
<p>Fancy two-column resumes break ATS parsing. Stick to a clean single-column format.</p>
<h3>2. Use Standard Section Headings</h3>
<p>ATS looks for exact headings like <strong>Experience</strong>, <strong>Education</strong>, <strong>Skills</strong>.</p>
<h3>3. Match Keywords from the Job Description</h3>
<p>If the JD says "React.js" — write "React.js", not "ReactJS".</p>
<h3>4. Use Standard File Format</h3>
<p>Always submit as <strong>PDF</strong> unless the posting asks for .docx.</p>
<h3>5. Contact Info as Plain Text</h3>
<p>Never put your email in an image — ATS can't read images.</p>
<h2>Use CareerLift's Free Resume Analyzer</h2>
<p>Get an instant ATS score at <a href="/resume-analyzer">CareerLift Resume Analyzer</a> — free.</p>`,
    tags: ['resume', 'ATS', 'job search', 'career advice'],
    status: 'published',
    authorName: 'CareerLift Team',
  },
  {
    title: 'Top 10 Remote Tech Jobs for Freshers in India (2025)',
    slug: 'remote-tech-jobs-freshers-india-2025',
    category: 'Career Advice',
    excerpt:
      'Work-from-home tech jobs for freshers paying ₹4–12 LPA. These roles hire 0–2 year experience candidates with strong portfolios.',
    content: `<h2>Remote Tech Jobs Are Real</h2>
<p>Thousands of remote roles opened up for Indian developers. Here are the top categories hiring freshers in 2025.</p>
<h2>1. Junior Frontend Developer</h2>
<p>Skills: React, HTML/CSS, JavaScript, Tailwind. Salary: ₹4–8 LPA remote.</p>
<h2>2. QA / Test Automation Engineer</h2>
<p>Skills: Selenium, Cypress, Postman. Salary: ₹4–7 LPA remote. Less competition than frontend/backend.</p>
<h2>3. Data Analyst</h2>
<p>Skills: Python, SQL, Excel, Power BI. Salary: ₹4–9 LPA remote. Every company needs analysts.</p>
<h2>4. Backend Developer (Node.js / Python)</h2>
<p>Skills: Node.js or Python, REST APIs, PostgreSQL. Salary: ₹5–10 LPA. Tip: 2 public GitHub projects substitute experience.</p>
<h2>5. DevOps / Cloud (Junior)</h2>
<p>Skills: Docker, AWS basics, CI/CD, Linux. Salary: ₹5–10 LPA. AWS Cloud Practitioner cert helps a lot.</p>
<p><a href="/jobs">Browse All Remote Jobs on CareerLift →</a></p>`,
    tags: ['remote jobs', 'freshers', 'India', 'work from home', 'tech jobs'],
    status: 'published',
    authorName: 'CareerLift Team',
  },
  {
    title: 'How to Negotiate Your Salary as a Software Engineer in India',
    slug: 'salary-negotiation-software-engineer-india',
    category: 'Compensation & Offers',
    excerpt:
      "Most engineers leave ₹2–5 LPA on the table by not negotiating. Here's the exact script and strategy to negotiate your salary offer confidently.",
    content: `<h2>The Negotiation You're Afraid to Have</h2>
<p>85% of people who negotiate salary get a higher offer. Yet most engineers accept the first offer.</p>
<h2>The Golden Rule: Never Give a Number First</h2>
<blockquote>"I'm flexible and open to your budget for this role. Could you share the range you have in mind?"</blockquote>
<h2>The Script That Works</h2>
<p>"Thank you for the offer. Based on my experience and market research, I was expecting closer to ₹[your number]. Is there flexibility?"</p>
<p>Then <strong>stop talking</strong>. Let them respond.</p>
<h2>Salary Ranges (India, 2025)</h2>
<ul>
  <li>Frontend React — Fresher: ₹4–7L | 2–4 YOE: ₹10–18L | 5–8 YOE: ₹20–35L</li>
  <li>Backend Node/Python — Fresher: ₹5–8L | 2–4 YOE: ₹12–20L | 5–8 YOE: ₹22–40L</li>
  <li>Full Stack — Fresher: ₹6–10L | 2–4 YOE: ₹14–24L | 5–8 YOE: ₹25–45L</li>
</ul>
<p><a href="/jobs">Browse Salary-Transparent Jobs on CareerLift →</a></p>`,
    tags: ['salary negotiation', 'compensation', 'software engineer', 'career advice'],
    status: 'published',
    authorName: 'CareerLift Team',
  },
  {
    title: 'React Developer Interview Questions (2025) — With Answers',
    slug: 'react-developer-interview-questions-2025',
    category: 'Tech Interviews',
    excerpt:
      'The 20 most asked React interview questions with detailed answers. Covers hooks, state management, performance optimization, and system design.',
    content: `<h2>What React Interviewers Actually Ask in 2025</h2>
<h3>1. State vs Props?</h3>
<p>Props are read-only inputs from parent. State is internal and mutable — changes trigger re-renders.</p>
<h3>2. How does useEffect work?</h3>
<p>Runs after render. Dependency array controls when: empty [] = once on mount, [val] = when val changes.</p>
<h3>3. What is the Virtual DOM?</h3>
<p>React keeps a copy of the DOM in memory, diffs on state change, and only updates changed nodes.</p>
<h3>4. useMemo vs useCallback?</h3>
<p>useMemo memoizes a computed value. useCallback memoizes a function reference. Both prevent unnecessary re-renders.</p>
<h3>5. Redux vs Zustand vs Context?</h3>
<ul>
  <li>Context — simple global state (auth, theme)</li>
  <li>Zustand — medium apps, minimal boilerplate</li>
  <li>Redux Toolkit — large apps, teams, time-travel debugging</li>
</ul>
<h3>6. Why not mutate state directly?</h3>
<p>React uses reference equality. Mutation doesn't change the reference, so no re-render happens.</p>
<p><a href="/jobs">Find React Developer Jobs on CareerLift →</a></p>`,
    tags: ['React', 'interview', 'frontend', 'JavaScript', 'hooks'],
    status: 'published',
    authorName: 'CareerLift Team',
  },
  {
    title: 'How to Get a Remote Job Abroad as an Indian Developer',
    slug: 'remote-job-abroad-indian-developer',
    category: 'Career Growth',
    excerpt:
      "Indian developers are getting $60,000–120,000/year remote jobs from US/EU companies. Here's the exact process — no visa required.",
    content: `<h2>$60,000/Year from India — Is It Real?</h2>
<p>Yes. Thousands of Indian developers work for US/EU startups remotely — paid in dollars with Indian cost of living.</p>
<h2>The Math</h2>
<ul>
  <li>Indian product company (5 YOE): ₹18–30L/year</li>
  <li>Remote US startup (5 YOE): $60,000–96,000/year = ₹50–80L</li>
</ul>
<p>That's 2–3x Indian salary. No visa. No relocation.</p>
<h2>How to Get These Jobs</h2>
<h3>Step 1: Build the Right Profile</h3>
<p>3–5 public GitHub repos with clean code and live demos. A portfolio site.</p>
<h3>Step 2: Apply on the Right Platforms</h3>
<ul>
  <li>Toptal — $60–100+/hr once vetted</li>
  <li>Turing.com — good for 2+ YOE</li>
  <li>We Work Remotely — remote-first companies</li>
  <li>LinkedIn — filter Remote + United States</li>
</ul>
<h3>Step 3: Handle Payments Legally</h3>
<p>Register as sole proprietor. Use Wise or Payoneer for USD. File taxes as professional income.</p>
<h2>Premium Remote Skills (2025)</h2>
<ul>
  <li>React + TypeScript: $40–70/hr</li>
  <li>AWS + DevOps: $50–80/hr</li>
  <li>AI/ML Engineering: $70–120/hr</li>
</ul>
<p><a href="/jobs">Browse Remote Jobs on CareerLift →</a></p>`,
    tags: ['remote work', 'international jobs', 'Indian developer', 'career growth', 'freelance'],
    status: 'published',
    authorName: 'CareerLift Team',
  },
];

async function post(url: string, body: unknown, headers: Record<string, string> = {}): Promise<unknown> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${text}`);
  return JSON.parse(text);
}

async function get(url: string): Promise<unknown> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function main(): Promise<void> {
  if (!ADMIN_PASSWORD) {
    console.error('❌ Set SEED_ADMIN_PASSWORD env variable before running.');
    console.log('   Example: SEED_ADMIN_EMAIL=admin@careerlift.io SEED_ADMIN_PASSWORD=YourPass npx ts-node --esm scripts/seed-blog.ts');
    process.exit(1);
  }

  console.log(`🔐 Logging in as ${ADMIN_EMAIL}...`);
  let token = '';
  try {
    const data = await post(`${API}/auth/login`, { email: ADMIN_EMAIL, password: ADMIN_PASSWORD }) as Record<string, string>;
    token = data.access_token;
    console.log('✅ Logged in successfully\n');
  } catch (err) {
    console.error('❌ Login failed:', (err as Error).message);
    (process as NodeJS.Process).exit(1);
  }

  const authHeaders = { Authorization: `Bearer ${token}` };

  for (const postData of POSTS) {
    try {
      // Check if already exists
      await get(`${API}/blog/${postData.slug}`);
      console.log(`⏭️  Already exists, skipping: ${postData.title}`);
    } catch {
      // Doesn't exist — create it
      try {
        await post(`${API}/blog`, postData, authHeaders);
        console.log(`✅ Created: ${postData.title}`);
      } catch (err) {
        console.error(`❌ Failed: ${postData.title} —`, (err as Error).message);
      }
    }
  }

  console.log('\n🎉 Done! Check /blog on your site.');
}

main();
