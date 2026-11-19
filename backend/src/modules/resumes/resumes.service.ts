import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Resume } from './resume.entity.js';
import { User } from '../auth/user.entity.js';
import { JobSeekerProfile } from '../users/job-seeker-profile.entity.js';
import { extractSkillsFromText, extractEmail, extractPhone } from './resume-parser.util.js';
import { PDFParse } from 'pdf-parse';

@Injectable()
export class ResumesService {
  constructor(
    @InjectRepository(Resume)
    private resumesRepository: Repository<Resume>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(JobSeekerProfile)
    private profilesRepository: Repository<JobSeekerProfile>,
  ) {}

  /**
   * Save an uploaded resume file and parse its contents (PDF or text).
   * Automatically extracts skills and enriches the job seeker profile.
   */
  async processAndSaveResume(
    userId: string,
    file: { originalname: string; filename: string; path: string; size: number; buffer?: Buffer; mimetype: string },
    autoSyncSkills = true,
  ): Promise<{ resume: Resume; parsedSkills: string[]; parsedSummary?: string }> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    let parsedText = '';
    let parsedSkills: string[] = [];

    // Parse text from PDF or text/markdown
    if (file.buffer) {
      if (file.mimetype === 'text/plain' || file.originalname.endsWith('.txt')) {
        parsedText = file.buffer.toString('utf-8');
        parsedSkills = extractSkillsFromText(parsedText);
      } else {
        try {
          const parser = new (PDFParse as any)({ data: file.buffer });
          const res = await parser.getText();
          parsedText = (typeof res === 'string' ? res : res?.text) || '';
          parsedSkills = extractSkillsFromText(parsedText);
        } catch (err) {
          console.warn('PDF parsing failed:', err);
        }
      }
    }

    // Check existing count for default flag
    const existingCount = await this.resumesRepository.count({ where: { user: { id: userId } } });
    const isDefault = existingCount === 0;

    const fileUrl = `/uploads/resumes/${file.filename}`;

    const resume = this.resumesRepository.create({
      user,
      fileName: file.originalname,
      fileUrl,
      fileSize: file.size,
      isDefault,
      parsedSkills,
      parsedText: parsedText.slice(0, 10000), // store up to 10k chars
    });

    const savedResume = await this.resumesRepository.save(resume);

    // If autoSyncSkills is enabled, merge parsed skills into the user's JobSeekerProfile
    if (autoSyncSkills && parsedSkills.length > 0) {
      try {
        const profile = await this.profilesRepository.findOne({
          where: { user: { id: userId } } as any,
        });

        if (profile) {
          const currentSkills: string[] = Array.isArray(profile.skills) ? profile.skills : [];
          const combined = Array.from(new Set([...currentSkills, ...parsedSkills]));
          profile.skills = combined;
          await this.profilesRepository.save(profile);
        }
      } catch (profileErr) {
        console.warn('Failed to sync parsed skills with profile:', profileErr);
      }
    }

    return {
      resume: savedResume,
      parsedSkills,
      parsedSummary: parsedText ? parsedText.slice(0, 200).replace(/\s+/g, ' ').trim() : undefined,
    };
  }

  async uploadResume(userId: string, fileName: string, fileUrl: string, fileSize: number): Promise<Resume> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const existingCount = await this.resumesRepository.count({ where: { user: { id: userId } } });
    const isDefault = existingCount === 0;

    const resume = this.resumesRepository.create({
      user,
      fileName,
      fileUrl,
      fileSize,
      isDefault,
    });

    return this.resumesRepository.save(resume);
  }

  async findByUser(userId: string): Promise<Resume[]> {
    return this.resumesRepository.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
    });
  }

  async setDefault(userId: string, resumeId: string): Promise<void> {
    const resume = await this.resumesRepository.findOne({ where: { id: resumeId, user: { id: userId } } });
    if (!resume) {
      throw new NotFoundException('Resume not found');
    }

    await this.resumesRepository.update(
      { user: { id: userId }, isDefault: true },
      { isDefault: false },
    );

    resume.isDefault = true;
    await this.resumesRepository.save(resume);
  }

  /**
   * Public ATS Resume Analysis & Lead Magnet
   * Evaluates text/PDF structure, computes score (0-100), extracts skills,
   * matches against target job title or description, and provides actionable tips.
   */
  async analyzeResumePublic(
    file: { originalname: string; buffer?: Buffer; mimetype: string },
    targetRole?: string,
    targetDescription?: string,
  ) {
    let parsedText = '';
    if (file.buffer) {
      if (file.mimetype === 'text/plain' || file.originalname.endsWith('.txt')) {
        parsedText = file.buffer.toString('utf-8');
      } else {
        try {
          const parser = new (PDFParse as any)({ data: file.buffer });
          const res = await parser.getText();
          parsedText = (typeof res === 'string' ? res : res?.text) || '';
        } catch (err) {
          console.warn('Public resume parsing error:', err);
          parsedText = file.buffer.toString('utf-8');
        }
      }
    }

    const skills = extractSkillsFromText(parsedText);
    const email = extractEmail(parsedText);
    const phone = extractPhone(parsedText);
    const wordCount = parsedText.trim() ? parsedText.trim().split(/\s+/).length : 0;

    // Evaluate standard ATS checks
    const checks: { name: string; passed: boolean; score: number; tip: string }[] = [];

    // 1. Contact Information
    const hasContact = Boolean(email || phone);
    checks.push({
      name: 'Contact Information',
      passed: hasContact,
      score: hasContact ? 15 : 0,
      tip: hasContact
        ? `Found contact info (${email || phone}). ATS algorithms can index your profile.`
        : 'Missing email or telephone number. Recruiters cannot contact you directly.',
    });

    // 2. Length & Content Volume (ideal: 300 - 1000 words)
    const lengthPassed = wordCount >= 250 && wordCount <= 1200;
    checks.push({
      name: 'Resume Length & Word Count',
      passed: lengthPassed,
      score: lengthPassed ? 15 : (wordCount > 1200 ? 8 : 5),
      tip: lengthPassed
        ? `Ideal length: ${wordCount} words. Fits standard 1-2 page formatting.`
        : wordCount < 250
        ? `Too short (${wordCount} words). Add more quantifiable metrics and responsibilities.`
        : `Slightly long (${wordCount} words). Condense bullet points for faster skimming.`,
    });

    // 3. Technical Skills Density
    const skillCount = skills.length;
    const skillsPassed = skillCount >= 5;
    checks.push({
      name: 'Skills & Keyword Density',
      passed: skillsPassed,
      score: skillsPassed ? Math.min(25, 10 + skillCount * 2) : 8,
      tip: skillsPassed
        ? `Detected ${skillCount} verified tech/industry keywords.`
        : `Only found ${skillCount} keywords. Modern ATS filters rank resumes with 6+ specific skills higher.`,
    });

    // 4. Action Verbs & Quantifiable Results
    const actionVerbs = ['led', 'built', 'developed', 'architected', 'scaled', 'increased', 'reduced', 'improved', 'designed', 'delivered', 'automated', 'implemented', 'orchestrated'];
    const lowerText = parsedText.toLowerCase();
    const foundVerbs = actionVerbs.filter(v => new RegExp(`\\b${v}\\b`, 'i').test(lowerText));
    const verbsPassed = foundVerbs.length >= 3;
    checks.push({
      name: 'Action Verbs & Impact',
      passed: verbsPassed,
      score: verbsPassed ? 20 : 10,
      tip: verbsPassed
        ? `Strong impact verbs detected (${foundVerbs.slice(0, 4).join(', ')}).`
        : 'Weak action verb usage. Use power verbs like Built, Scaled, Automated, or Reduced.',
    });

    // 5. Target Role / Description Match
    let targetMatchScore = 15;
    let missingKeywords: string[] = [];
    if (targetDescription) {
      const targetSkills = extractSkillsFromText(targetDescription);
      const matched = targetSkills.filter(s => skills.map(sk => sk.toLowerCase()).includes(s.toLowerCase()));
      missingKeywords = targetSkills.filter(s => !skills.map(sk => sk.toLowerCase()).includes(s.toLowerCase()));
      const matchRatio = targetSkills.length > 0 ? (matched.length / targetSkills.length) : 0.8;
      targetMatchScore = Math.round(matchRatio * 25);
    } else if (targetRole) {
      const roleLower = targetRole.toLowerCase();
      const roleInText = lowerText.includes(roleLower);
      targetMatchScore = roleInText ? 25 : 12;
      if (!roleInText) {
        missingKeywords.push(targetRole);
      }
    } else {
      targetMatchScore = 20;
    }

    checks.push({
      name: 'Target Alignment Score',
      passed: targetMatchScore >= 18,
      score: targetMatchScore,
      tip: missingKeywords.length > 0
        ? `Consider incorporating keywords: ${missingKeywords.slice(0, 5).join(', ')}.`
        : 'Resume shows solid alignment with target job profiles.',
    });

    const totalScore = Math.min(100, checks.reduce((sum, c) => sum + c.score, 0));

    let rating: 'Poor' | 'Average' | 'Good' | 'Excellent' = 'Average';
    if (totalScore >= 85) rating = 'Excellent';
    else if (totalScore >= 70) rating = 'Good';
    else if (totalScore >= 50) rating = 'Average';
    else rating = 'Poor';

    return {
      overallScore: totalScore,
      rating,
      wordCount,
      extractedEmail: email,
      extractedPhone: phone,
      detectedSkills: skills,
      missingKeywords: missingKeywords.slice(0, 8),
      checks,
      analyzedAt: new Date().toISOString(),
    };
  }

  async delete(userId: string, resumeId: string): Promise<void> {
    const resume = await this.resumesRepository.findOne({ where: { id: resumeId, user: { id: userId } } });
    if (!resume) {
      throw new NotFoundException('Resume not found');
    }

    const wasDefault = resume.isDefault;
    await this.resumesRepository.remove(resume);

    if (wasDefault) {
      const latest = await this.resumesRepository.findOne({
        where: { user: { id: userId } },
        order: { createdAt: 'DESC' },
      });
      if (latest) {
        latest.isDefault = true;
        await this.resumesRepository.save(latest);
      }
    }
  }
}
