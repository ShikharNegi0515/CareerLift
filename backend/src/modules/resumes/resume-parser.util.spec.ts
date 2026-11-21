import { describe, it, expect } from 'vitest';
import { extractSkillsFromText, extractEmail, extractPhone } from './resume-parser.util.js';

describe('ResumeParserUtil (ATS Parsing & Extraction Unit Tests)', () => {
  // TEST 1: Extract known technical skills
  it('ATS-07: should accurately identify and extract multiple tech stack skills', () => {
    const resumeSample = `
      John Doe - Senior Software Engineer
      Extensive experience in React, TypeScript, and Next.js.
      Deep expertise in NestJS, PostgreSQL, Redis, Docker, and AWS.
      Also skilled in GraphQL and Tailwind CSS.
    `;

    const skills = extractSkillsFromText(resumeSample);
    expect(skills).toContain('React');
    expect(skills).toContain('TypeScript');
    expect(skills).toContain('Next.js');
    expect(skills).toContain('NestJS');
    expect(skills).toContain('PostgreSQL');
    expect(skills).toContain('Redis');
    expect(skills).toContain('Docker');
    expect(skills).toContain('AWS');
    expect(skills).toContain('GraphQL');
    expect(skills).toContain('Tailwind CSS');
  });

  // TEST 2: Handling Special Characters in Skill Names (e.g. C++, C#, .js)
  it('ATS-08: should correctly match skills with special characters (C++, C#, Vue.js)', () => {
    const resumeSample = `
      Core background in C++ and C# system programming.
      Frontend built with Vue.js and Node.js.
    `;

    const skills = extractSkillsFromText(resumeSample);
    expect(skills).toContain('C++');
    expect(skills).toContain('C#');
    expect(skills).toContain('Vue.js');
    expect(skills).toContain('Node.js');
  });

  // TEST 3: Email Extraction
  it('ATS-09: should extract valid email address from raw text', () => {
    const text = 'Reach me at sarah.connor99@cyberdyne.io or visit my portfolio.';
    const email = extractEmail(text);
    expect(email).toBe('sarah.connor99@cyberdyne.io');
  });

  // TEST 4: Phone Number Extraction with multiple formats
  it('ATS-10: should extract formatted phone numbers', () => {
    const textStandard = 'Contact: +1 (555) 234-5678 for interviews.';
    expect(extractPhone(textStandard)).toBe('+1 (555) 234-5678');

    const textDashed = 'Mobile: 415-555-2671';
    expect(extractPhone(textDashed)).toBe('415-555-2671');
  });

  // TEST 5: Graceful Empty & Null Handling
  it('ATS-11: should gracefully handle empty or whitespace text without crashing', () => {
    expect(extractSkillsFromText('')).toEqual([]);
    expect(extractEmail('')).toBeUndefined();
    expect(extractPhone('')).toBeUndefined();
  });
});

