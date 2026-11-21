import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JobsService } from './jobs.service.js';
import { Job, JobStatus } from './job.entity.js';
import { JobView } from './job-view.entity.js';
import { SocialCrossPostingService } from './social-crossposting.service.js';
import { ForbiddenException, NotFoundException } from '@nestjs/common';

describe('JobsService (IDOR & Access Control Unit Tests)', () => {
  let jobsService: JobsService;
  let jobsRepo: any;
  let jobViewsRepo: any;
  let socialService: any;

  beforeEach(async () => {
    jobsRepo = {
      count: vi.fn().mockResolvedValue(1),
      findOne: vi.fn(),
      save: vi.fn((job) => Promise.resolve(job)),
      delete: vi.fn().mockResolvedValue({ affected: 1 }),
      manager: {
        createQueryBuilder: vi.fn(),
      },
    };

    jobViewsRepo = {
      findOne: vi.fn(),
      create: vi.fn(),
      save: vi.fn(),
    };

    socialService = {
      crossPostNewJob: vi.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JobsService,
        { provide: getRepositoryToken(Job), useValue: jobsRepo },
        { provide: getRepositoryToken(JobView), useValue: jobViewsRepo },
        { provide: SocialCrossPostingService, useValue: socialService },
      ],
    }).compile();

    jobsService = module.get<JobsService>(JobsService);
  });

  // TEST 1: IDOR Protection on Update
  it('EMP-06: should prevent Employer A from updating Employer B job listing', async () => {
    // Existing job belongs to company "comp-B"
    jobsRepo.findOne.mockResolvedValue({
      id: 'job-101',
      title: 'Backend Engineer',
      company: { id: 'comp-B' },
    });

    // Caller is Employer A associated with "comp-A"
    const qbMock = {
      leftJoinAndSelect: vi.fn().mockReturnThis(),
      innerJoin: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      getOne: vi.fn().mockResolvedValue({
        id: 'emp-profile-A',
        company: { id: 'comp-A' },
      }),
    };
    jobsRepo.manager.createQueryBuilder.mockReturnValue(qbMock);

    await expect(
      jobsService.update('job-101', { title: 'Hacked Title' }, 'user-employer-A'),
    ).rejects.toThrow(ForbiddenException);
  });

  // TEST 2: Authorized Employer Update
  it('EMP-03: should allow Employer to update their own job listing', async () => {
    // Existing job belongs to company "comp-A"
    jobsRepo.findOne.mockResolvedValue({
      id: 'job-101',
      title: 'Backend Engineer',
      company: { id: 'comp-A' },
    });

    const qbMock = {
      leftJoinAndSelect: vi.fn().mockReturnThis(),
      innerJoin: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      getOne: vi.fn().mockResolvedValue({
        id: 'emp-profile-A',
        company: { id: 'comp-A' },
      }),
    };
    jobsRepo.manager.createQueryBuilder.mockReturnValue(qbMock);

    const updated = await jobsService.update('job-101', { title: 'Senior Backend Engineer' }, 'user-employer-A');
    expect(jobsRepo.save).toHaveBeenCalled();
  });

  // TEST 3: IDOR Protection on Delete
  it('EMP-06: should prevent unauthorized employer from deleting another company job', async () => {
    jobsRepo.findOne.mockResolvedValue({
      id: 'job-101',
      title: 'Backend Engineer',
      company: { id: 'comp-B' },
    });

    const qbMock = {
      leftJoinAndSelect: vi.fn().mockReturnThis(),
      innerJoin: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      getOne: vi.fn().mockResolvedValue({
        id: 'emp-profile-A',
        company: { id: 'comp-A' },
      }),
    };
    jobsRepo.manager.createQueryBuilder.mockReturnValue(qbMock);

    await expect(
      jobsService.remove('job-101', 'user-employer-A'),
    ).rejects.toThrow(ForbiddenException);
  });
});

