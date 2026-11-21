import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ApplicationsService } from './applications.service.js';
import { Application, ApplicationStatus } from './application.entity.js';
import { Job } from '../jobs/job.entity.js';
import { User, UserRole } from '../auth/user.entity.js';
import { Resume } from '../resumes/resume.entity.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { EmailService } from '../email/email.service.js';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('ApplicationsService (Edge Cases & Double-Apply Protection)', () => {
  let appService: ApplicationsService;
  let appRepo: any;
  let jobRepo: any;
  let userRepo: any;
  let emailService: any;
  let notifService: any;

  beforeEach(async () => {
    appRepo = {
      findOne: vi.fn(),
      create: vi.fn((dto) => ({ id: 'app-1', ...dto })),
      save: vi.fn((app) => Promise.resolve(app)),
      createQueryBuilder: vi.fn(),
    };

    jobRepo = {
      findOne: vi.fn(),
    };

    userRepo = {
      findOne: vi.fn(),
      create: vi.fn((dto) => ({ id: 'guest-u-1', ...dto })),
      save: vi.fn((u) => Promise.resolve({ id: 'guest-u-1', ...u })),
    };

    emailService = {
      sendApplicationReceivedEmail: vi.fn().mockResolvedValue(true),
      sendNewApplicantEmployerEmail: vi.fn().mockResolvedValue(true),
      sendCandidateAppliedEmail: vi.fn().mockResolvedValue(true),
    };

    notifService = {
      create: vi.fn().mockResolvedValue(true),
    };

    const resumeRepo = {
      create: vi.fn((dto) => ({ id: 'res-1', ...dto })),
      save: vi.fn((r) => Promise.resolve({ id: 'res-1', ...r })),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApplicationsService,
        { provide: getRepositoryToken(Application), useValue: appRepo },
        { provide: getRepositoryToken(Job), useValue: jobRepo },
        { provide: getRepositoryToken(User), useValue: userRepo },
        { provide: getRepositoryToken(Resume), useValue: resumeRepo },
        { provide: NotificationsService, useValue: notifService },
        { provide: EmailService, useValue: emailService },
      ],
    }).compile();

    appService = module.get<ApplicationsService>(ApplicationsService);
  });

  // TEST 1: Reject duplicate application (Double submission prevention)
  it('APP-03: should reject duplicate application from same candidate to the same job', async () => {
    jobRepo.findOne.mockResolvedValue({ id: 'job-1', title: 'Fullstack Dev' });
    userRepo.findOne.mockResolvedValue({ id: 'seeker-1', email: 'seeker@test.com' });
    
    // Existing application found in DB
    appRepo.findOne.mockResolvedValue({ id: 'existing-app-1' });

    await expect(
      appService.apply('seeker-1', 'job-1'),
    ).rejects.toThrow(BadRequestException);
  });

  // TEST 2: Job Not Found on apply
  it('APP-04: should throw NotFoundException if job does not exist', async () => {
    jobRepo.findOne.mockResolvedValue(null);

    await expect(
      appService.apply('seeker-1', 'non-existent-job-id'),
    ).rejects.toThrow(NotFoundException);
  });

  // TEST 3: User Not Found on apply
  it('APP-05: should throw NotFoundException if candidate user profile does not exist', async () => {
    jobRepo.findOne.mockResolvedValue({ id: 'job-1', title: 'Fullstack Dev' });
    userRepo.findOne.mockResolvedValue(null);

    await expect(
      appService.apply('ghost-user-id', 'job-1'),
    ).rejects.toThrow(NotFoundException);
  });

  // TEST 4: Guest Apply creates candidate dossier and triggers emails
  it('APP-06: should create guest application with resume and trigger emails', async () => {
    jobRepo.findOne.mockResolvedValue({
      id: 'job-1',
      title: 'DevOps Lead',
      company: {
        name: 'CloudCorp',
        employerProfiles: [{ user: { id: 'employer-user-1', email: 'hr@cloudcorp.com' } }],
      },
    });

    const result = await appService.applyAsGuest('job-1', {
      fullName: 'John Guest',
      email: 'john.guest@example.com',
      phone: '+1 555-0199',
      resumeFileName: 'john-resume.pdf',
      resumeFileUrl: '/uploads/resumes/john-resume.pdf',
      resumeFileSize: 104200,
    });

    expect(appRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        applicant: expect.objectContaining({
          email: 'john.guest@example.com',
        }),
        status: ApplicationStatus.APPLIED,
      }),
    );
    expect(emailService.sendApplicationReceivedEmail).toHaveBeenCalled();
  });
});
