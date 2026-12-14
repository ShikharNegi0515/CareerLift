import { Injectable, OnModuleInit, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Job, JobStatus, JobType, WorkMode, ExperienceLevel } from './job.entity.js';
import { JobView } from './job-view.entity.js';
import { Company } from '../companies/company.entity.js';
import { SocialCrossPostingService } from './social-crossposting.service.js';

@Injectable()
export class JobsService implements OnModuleInit {
  constructor(
    @InjectRepository(Job)
    private jobsRepository: Repository<Job>,
    @InjectRepository(JobView)
    private jobViewsRepository: Repository<JobView>,
    private readonly socialCrossPostingService: SocialCrossPostingService,
  ) {}

  async onModuleInit() {
    const count = await this.jobsRepository.count();
    if (count === 0) {
      await this.seedJobs();
    }
  }

  private async seedJobs() {
    // Just a minimal seed to not fail startup
    const job = this.jobsRepository.create({
      title: 'Senior React Developer',
      slug: 'senior-react-developer-1',
      description: 'A great job',
      location: 'San Francisco, CA',
      jobType: JobType.FULL_TIME,
      workMode: WorkMode.REMOTE,
      experienceLevel: ExperienceLevel.SENIOR,
      salaryMin: 120000,
      salaryMax: 150000,
      status: JobStatus.PUBLISHED,
      isFeatured: true,
    });
    await this.jobsRepository.save(job);
    console.log('Jobs seeded!');
  }

  async findAll(query: any): Promise<Job[]> {
    const qb = this.jobsRepository.createQueryBuilder('job');
    
    // Add company and category relations
    qb.leftJoinAndSelect('job.company', 'company');
    qb.leftJoinAndSelect('job.category', 'category');

    // Only return published jobs for public search (or draft if requested explicitly)
    if (query.status) {
      qb.andWhere('job.status = :status', { status: query.status });
    }

    if (query.location) {
      qb.andWhere('LOWER(job.location) LIKE :location', { location: `%${query.location.toLowerCase().trim()}%` });
    }

    if (query.jobType) {
      qb.andWhere('job.jobType = :jobType', { jobType: query.jobType });
    }

    if (query.workMode) {
      qb.andWhere('job.workMode = :workMode', { workMode: query.workMode });
    }

    if (query.experienceLevel) {
      qb.andWhere('job.experienceLevel = :experienceLevel', { experienceLevel: query.experienceLevel });
    }

    const rawKeyword = query.keyword ? String(query.keyword).trim() : '';

    if (!rawKeyword) {
      // Default: latest jobs first, featured boosted
      qb.orderBy('job.isFeatured', 'DESC');
      qb.addOrderBy('job.createdAt', 'DESC');
      return qb.getMany();
    }

    // Enhanced Tech & Role Synonym Dictionary (Naukri / Wellfound / LinkedIn style)
    const ROLE_SYNONYM_MAP: Record<string, string[]> = {
      software: ['software', 'sde', 'swe', 'developer', 'engineer', 'programming', 'programmer'],
      sde: ['sde', 'software', 'swe', 'developer', 'software development engineer', 'engineer'],
      swe: ['swe', 'software', 'sde', 'software engineer', 'developer'],
      developer: ['developer', 'software', 'engineer', 'programmer', 'coder', 'sde', 'swe'],
      engineer: ['engineer', 'software', 'developer', 'sde', 'swe'],
      frontend: ['frontend', 'front-end', 'ui', 'react', 'next.js', 'vue', 'angular', 'javascript', 'typescript', 'web developer'],
      backend: ['backend', 'back-end', 'server', 'node', 'nodejs', 'express', 'nestjs', 'python', 'django', 'fastapi', 'java', 'golang', 'api'],
      fullstack: ['fullstack', 'full-stack', 'mern', 'mean', 'react', 'node', 'web developer', 'software engineer'],
      data: ['data', 'data analyst', 'data engineer', 'data scientist', 'bi', 'analytics', 'sql', 'etl', 'pandas'],
      analyst: ['analyst', 'analytics', 'business analyst', 'bi', 'sql', 'reporting'],
      ai: ['ai', 'artificial intelligence', 'ml', 'machine learning', 'deep learning', 'nlp', 'llm', 'computer vision', 'data science'],
      ml: ['ml', 'machine learning', 'ai', 'data science', 'deep learning', 'pytorch', 'tensorflow'],
      devops: ['devops', 'sre', 'site reliability', 'cloud', 'aws', 'kubernetes', 'docker', 'terraform', 'ci/cd', 'infrastructure'],
      cloud: ['cloud', 'aws', 'azure', 'gcp', 'devops', 'infrastructure'],
      mobile: ['mobile', 'android', 'ios', 'react native', 'flutter', 'swift', 'kotlin'],
      react: ['react', 'react.js', 'reactjs', 'nextjs', 'next.js', 'frontend'],
      node: ['node', 'nodejs', 'node.js', 'express', 'nestjs', 'backend'],
      python: ['python', 'django', 'flask', 'fastapi', 'pandas', 'backend'],
      java: ['java', 'spring', 'springboot', 'spring boot', 'backend'],
      golang: ['golang', 'go', 'backend', 'microservices'],
      qa: ['qa', 'quality assurance', 'tester', 'automation', 'selenium', 'cypress', 'testing'],
      product: ['product', 'product manager', 'pm', 'product management', 'technical product manager'],
      mern: ['mern', 'mongodb', 'express', 'react', 'node', 'nodejs', 'fullstack'],
      mean: ['mean', 'mongodb', 'express', 'angular', 'node', 'nodejs', 'fullstack'],
    };

    // Common stop words to ignore from expanding or breaking multi-word searches
    const STOP_WORDS = new Set(['a', 'an', 'the', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'and', 'or', 'is']);

    const cleanKw = rawKeyword.toLowerCase();
    const rawTokens = cleanKw.split(/[\s,+/]+/).filter(Boolean);
    const meaningfulTokens = rawTokens.filter(t => !STOP_WORDS.has(t) && t.length > 1);

    // Collect related synonym tokens based on meaningful search words
    const synonymTokens = new Set<string>();
    
    // Check full keyword synonym
    if (ROLE_SYNONYM_MAP[cleanKw]) {
      ROLE_SYNONYM_MAP[cleanKw].forEach(syn => synonymTokens.add(syn));
    }

    // Check individual token synonyms
    for (const token of (meaningfulTokens.length > 0 ? meaningfulTokens : rawTokens)) {
      if (ROLE_SYNONYM_MAP[token]) {
        ROLE_SYNONYM_MAP[token].forEach(syn => synonymTokens.add(syn));
      }
    }

    // Remove exact tokens from synonyms to avoid redundancy
    meaningfulTokens.forEach(t => synonymTokens.delete(t));
    synonymTokens.delete(cleanKw);

    const params: Record<string, string> = {
      exactKeyword: `%${cleanKw}%`,
    };

    const searchTarget = (prefix: string) => `(
      LOWER(job.title) LIKE :${prefix} OR 
      LOWER(job.description) LIKE :${prefix} OR 
      LOWER(CAST(job.skills AS text)) LIKE :${prefix} OR 
      LOWER(company.name) LIKE :${prefix} OR
      LOWER(category.name) LIKE :${prefix}
    )`;

    // Main Search Criteria:
    // 1) Match the exact multi-word phrase across any job field
    // 2) OR if multiple words were provided (e.g. "data analyst"), ALL meaningful words must match (AND logic)
    // 3) OR match established tech/role synonyms (e.g. "software" matches "sde", "developer")
    const mainConditions: string[] = [];

    // Exact phrase match
    mainConditions.push(searchTarget('exactKeyword'));

    // Multi-word AND condition: every meaningful word must appear in the job
    if (meaningfulTokens.length > 1) {
      const allTokensCondition = meaningfulTokens.map((token, i) => {
        const pName = `m_tok_${i}`;
        params[pName] = `%${token}%`;
        return searchTarget(pName);
      }).join(' AND ');
      mainConditions.push(`(${allTokensCondition})`);
    }

    // Synonym expansion condition
    if (synonymTokens.size > 0) {
      const synList = Array.from(synonymTokens).slice(0, 10); // cap to top 10 relevant synonyms
      const synCondition = synList.map((syn, i) => {
        const pName = `syn_${i}`;
        params[pName] = `%${syn}%`;
        return `(
          LOWER(job.title) LIKE :${pName} OR 
          LOWER(CAST(job.skills AS text)) LIKE :${pName} OR
          LOWER(category.name) LIKE :${pName}
        )`;
      }).join(' OR ');
      mainConditions.push(`(${synCondition})`);
    }

    qb.andWhere(`(${mainConditions.join(' OR ')})`, params);

    // Multi-Tier Relevance Scoring (Industry Standard):
    // Tier 100: Exact phrase in Job Title (e.g., "Software Developer") -> HIGHEST
    // Tier 80:  Exact phrase in Required Skills
    // Tier 60:  All multi-word terms in Title/Skills
    // Tier 40:  Exact phrase in Description or Company Name
    // Tier 20:  Direct Role / Stack Synonym in Job Title (e.g., searching "software" and finding "SDE-2" or "Full Stack Engineer")
    // Tier 10:  Synonym in Skills / Description
    // Within EVERY tier, newest jobs (createdAt DESC) appear first!
    const titleExact = `LOWER(job.title) LIKE :exactKeyword`;
    const skillsExact = `LOWER(CAST(job.skills AS text)) LIKE :exactKeyword`;
    const descOrCompanyExact = `(LOWER(job.description) LIKE :exactKeyword OR LOWER(company.name) LIKE :exactKeyword)`;

    // Check if any synonym matches title
    let synTitleCondition = 'FALSE';
    if (synonymTokens.size > 0) {
      const synList = Array.from(synonymTokens).slice(0, 10);
      synTitleCondition = synList.map((_, i) => `LOWER(job.title) LIKE :syn_${i}`).join(' OR ');
    }

    const tierSql = `(
      CASE 
        WHEN ${titleExact} THEN 100
        WHEN ${skillsExact} THEN 80
        WHEN ${synTitleCondition} THEN 60
        WHEN ${descOrCompanyExact} THEN 40
        ELSE 10
      END
    )`;

    qb.addSelect(tierSql, 'relevance_score');
    qb.orderBy('relevance_score', 'DESC');
    qb.addOrderBy('job.isFeatured', 'DESC');
    qb.addOrderBy('job.createdAt', 'DESC');

    return qb.getMany();

    return qb.getMany();
  }

  async findOne(
    idOrSlug: string,
    viewer?: { userId?: string | null; ip?: string; userAgent?: string },
  ): Promise<Job | null> {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
    const job = await this.jobsRepository.findOne({
      where: isUuid ? [{ id: idOrSlug }, { slug: idOrSlug }] : { slug: idOrSlug },
      relations: { company: true, category: true },
    });

    if (job) {
      if (viewer) {
        // Construct unique viewer key: userId if logged in, otherwise hashed or combined IP + UserAgent
        const ua = viewer.userAgent || '';
        const viewerKey = viewer.userId ? `user_${viewer.userId}` : `ip_${viewer.ip}_${ua.slice(0, 50)}`;
        try {
          // Check if view already exists
          const existingView = await this.jobViewsRepository.findOne({
            where: { jobId: job.id, viewerKey },
          });

          if (!existingView) {
            await this.jobViewsRepository.save(
              this.jobViewsRepository.create({
                jobId: job.id,
                viewerKey,
                userId: viewer.userId || undefined,
              }),
            );
            // Increment only for unique viewer
            await this.jobsRepository.increment({ id: job.id }, 'viewCount', 1);
            job.viewCount = (job.viewCount || 0) + 1;
          }
        } catch (err) {
          // In case of race condition / unique constraint violation, ignore
        }
      }
    }

    return job;
  }

  async findEmployerJobs(userId: string): Promise<Job[]> {
    const jobs = await this.jobsRepository.createQueryBuilder('job')
      .leftJoinAndSelect('job.company', 'company')
      .leftJoinAndSelect('job.category', 'category')
      .innerJoin('company.employerProfiles', 'profile')
      .innerJoin('profile.user', 'user')
      .where('user.id = :userId', { userId })
      .orderBy('job.createdAt', 'DESC')
      .getMany();

    if (jobs.length === 0) return [];

    const jobIds = jobs.map(j => j.id);

    // Application count per job
    const appCounts: { jobId: string; count: string }[] = await this.jobsRepository.manager
      .createQueryBuilder()
      .select('app.jobId', 'jobId')
      .addSelect('COUNT(app.id)', 'count')
      .from('applications', 'app')
      .where('app.jobId IN (:...jobIds)', { jobIds })
      .groupBy('app.jobId')
      .getRawMany();

    const appCountMap = new Map<string, number>();
    for (const c of appCounts) {
      appCountMap.set(c.jobId, parseInt(c.count, 10) || 0);
    }

    // Unique view count per job from job_views table
    const viewCounts: { jobId: string; count: string }[] = await this.jobViewsRepository
      .createQueryBuilder('jv')
      .select('jv.jobId', 'jobId')
      .addSelect('COUNT(DISTINCT jv.viewerKey)', 'count')
      .where('jv.jobId IN (:...jobIds)', { jobIds })
      .groupBy('jv.jobId')
      .getRawMany();

    const viewCountMap = new Map<string, number>();
    for (const v of viewCounts) {
      viewCountMap.set(v.jobId, parseInt(v.count, 10) || 0);
    }

    for (const job of jobs) {
      (job as any).applicationCount = appCountMap.get(job.id) || 0;
      // If we have tracked unique views, display exact unique count, otherwise fallback to column
      if (viewCountMap.has(job.id)) {
        job.viewCount = viewCountMap.get(job.id) || 0;
      }
    }

    return jobs;
  }

  async createForEmployer(
    userId: string,
    dto: Partial<Job> & { companyName?: string; companyLogo?: string },
  ): Promise<Job> {
    // Fetch the company associated with the user
    const profile = await this.jobsRepository.manager.createQueryBuilder('EmployerProfile', 'profile')
      .leftJoinAndSelect('profile.company', 'company')
      .innerJoin('profile.user', 'user')
      .where('user.id = :userId', { userId })
      .getOne();

    if (!profile) {
      throw new Error('Employer profile not found. Please complete your company profile at /employer/onboarding');
    }

    if (!profile.company) {
      throw new Error('You must register your company before posting jobs. Please complete company onboarding.');
    }

    const { companyName, companyLogo, ...jobData } = dto;
    let targetCompany = profile.company;

    if (companyName && companyName.trim()) {
      const trimmedName = companyName.trim();
      if (trimmedName.toLowerCase() !== profile.company.name?.trim().toLowerCase()) {
        const companyRepo = this.jobsRepository.manager.getRepository(Company);
        let existingCompany = await companyRepo.findOne({
          where: { name: ILike(trimmedName) },
        });

        if (existingCompany) {
          if (companyLogo && !existingCompany.logo) {
            existingCompany.logo = companyLogo;
            existingCompany = await companyRepo.save(existingCompany);
          }
          targetCompany = existingCompany;
        } else {
          const baseSlug = trimmedName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');
          const newCompany = companyRepo.create({
            name: trimmedName,
            slug: `${baseSlug || 'company'}-${Date.now()}`,
            logo: companyLogo || undefined,
          });
          targetCompany = await companyRepo.save(newCompany);
        }
      }
    }

    let categoryObj = undefined;
    if (jobData.category) {
      if (typeof jobData.category === 'string') {
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(jobData.category);
        const cat = await this.jobsRepository.manager.createQueryBuilder('JobCategory', 'c')
          .where(isUuid ? 'c.id = :cat OR c.name = :cat' : 'c.name = :cat OR c.slug = :cat', { cat: jobData.category })
          .getOne();
        if (cat) categoryObj = cat;
      } else if (jobData.category.id) {
        categoryObj = jobData.category;
      }
    }

    const job = this.jobsRepository.create({
      ...jobData,
      category: categoryObj || jobData.category,
      slug: (jobData.title?.toLowerCase() ?? '').replace(/[()\[\]{}'",.!@#$%^&*+=|<>?\/~`]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now(),
      status: JobStatus.PUBLISHED,
      company: targetCompany,
    });
    const savedJob = await this.jobsRepository.save(job);

    // Asynchronously dispatch social cross-posting notification
    this.socialCrossPostingService.crossPostNewJob(savedJob).catch(() => {});

    return savedJob;
  }

  async create(dto: Partial<Job>): Promise<Job> {
    const job = this.jobsRepository.create(dto);
    const savedJob = await this.jobsRepository.save(job);

    // Asynchronously dispatch social cross-posting notification if published
    if (savedJob.status === JobStatus.PUBLISHED) {
      this.socialCrossPostingService.crossPostNewJob(savedJob).catch(() => {});
    }

    return savedJob;
  }

  async update(id: string, dto: Partial<Job>, userId?: string): Promise<Job | null> {
    const existing = await this.jobsRepository.findOne({
      where: { id },
      relations: { company: true },
    });
    if (!existing) {
      throw new NotFoundException('Job not found');
    }

    // IDOR Protection: If userId is passed, verify caller owns the job's company
    if (userId) {
      const profile = await this.jobsRepository.manager.createQueryBuilder('EmployerProfile', 'profile')
        .leftJoinAndSelect('profile.company', 'company')
        .innerJoin('profile.user', 'user')
        .where('user.id = :userId', { userId })
        .getOne();

      if (!profile?.company || profile.company.id !== existing.company?.id) {
        throw new ForbiddenException('You do not have permission to modify this listing');
      }
    }

    let categoryObj = undefined;
    if (dto.category && typeof dto.category === 'string') {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(dto.category);
      const cat = await this.jobsRepository.manager.createQueryBuilder('JobCategory', 'c')
        .where(isUuid ? 'c.id = :cat OR c.name = :cat' : 'c.name = :cat OR c.slug = :cat', { cat: dto.category })
        .getOne();
      if (cat) categoryObj = cat;
      dto = { ...dto, category: categoryObj };
    }
    await this.jobsRepository.save({ id, ...dto });
    return this.findOne(id);
  }

  async remove(id: string, userId?: string): Promise<void> {
    const existing = await this.jobsRepository.findOne({
      where: { id },
      relations: { company: true },
    });
    if (!existing) return;

    if (userId) {
      const profile = await this.jobsRepository.manager.createQueryBuilder('EmployerProfile', 'profile')
        .leftJoinAndSelect('profile.company', 'company')
        .innerJoin('profile.user', 'user')
        .where('user.id = :userId', { userId })
        .getOne();

      if (!profile?.company || profile.company.id !== existing.company?.id) {
        throw new ForbiddenException('You do not have permission to delete this listing');
      }
    }

    await this.jobsRepository.delete(id);
  }
}

