import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service.js';
import { User, UserRole } from './user.entity.js';
import { JobSeekerProfile } from '../users/job-seeker-profile.entity.js';
import { EmployerProfile } from '../users/employer-profile.entity.js';
import { Company } from '../companies/company.entity.js';
import { RecruiterInvite } from '../admin/recruiter-invite.entity.js';
import { EmailService } from '../email/email.service.js';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import bcrypt from 'bcrypt';

describe('AuthService (Audit Unit Tests)', () => {
  let authService: AuthService;
  let usersRepo: any;
  let seekerRepo: any;
  let employerRepo: any;
  let companyRepo: any;
  let invitesRepo: any;

  beforeEach(async () => {
    usersRepo = {
      findOne: vi.fn(),
      create: vi.fn((dto) => ({ id: 'u-123', ...dto })),
      save: vi.fn((user) => Promise.resolve({ id: 'u-123', ...user })),
      update: vi.fn(),
    };

    seekerRepo = {
      create: vi.fn((dto) => dto),
      save: vi.fn((profile) => Promise.resolve(profile)),
    };

    employerRepo = {
      create: vi.fn((dto) => dto),
      save: vi.fn((profile) => Promise.resolve(profile)),
    };

    companyRepo = {
      findOne: vi.fn(),
      create: vi.fn((dto) => ({ id: 'c-123', ...dto })),
      save: vi.fn((company) => Promise.resolve({ id: 'c-123', ...company })),
    };

    invitesRepo = {
      findOne: vi.fn(),
      save: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: usersRepo },
        { provide: getRepositoryToken(JobSeekerProfile), useValue: seekerRepo },
        { provide: getRepositoryToken(EmployerProfile), useValue: employerRepo },
        { provide: getRepositoryToken(Company), useValue: companyRepo },
        { provide: getRepositoryToken(RecruiterInvite), useValue: invitesRepo },
        {
          provide: JwtService,
          useValue: {
            sign: vi.fn(() => 'test-jwt-token'),
            signAsync: vi.fn().mockResolvedValue('test-jwt-token'),
            verify: vi.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: vi.fn((key: string) => {
              if (key === 'JWT_SECRET') return 'test-jwt-secret';
              if (key === 'JWT_REFRESH_SECRET') return 'test-refresh-secret';
              return null;
            }),
          },
        },
        {
          provide: EmailService,
          useValue: {
            sendWelcomeEmail: vi.fn().mockResolvedValue(true),
          },
        },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
  });

  // TEST 1: Prevent duplicate email registration
  it('AUTH-02: should reject registration if email is already registered', async () => {
    usersRepo.findOne.mockResolvedValue({ id: 'existing-id', email: 'duplicate@test.com' });

    await expect(
      authService.register({
        email: 'duplicate@test.com',
        password: 'Password123!',
        firstName: 'Jane',
        lastName: 'Doe',
        role: UserRole.JOB_SEEKER,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  // TEST 2: Job Seeker registration creates Seeker profile
  it('AUTH-01: should register a Job Seeker and initialize JobSeekerProfile', async () => {
    usersRepo.findOne.mockResolvedValue(null);

    const result = await authService.register({
      email: 'seeker@test.com',
      password: 'StrongPassword123',
      firstName: 'Alex',
      lastName: 'Smith',
      role: UserRole.JOB_SEEKER,
    });

    expect(usersRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'seeker@test.com',
        role: UserRole.JOB_SEEKER,
      }),
    );
    expect(seekerRepo.create).toHaveBeenCalled();
    expect(result.accessToken).toBe('test-jwt-token');
  });

  // TEST 3: Employer registration creates Company and Employer profile
  it('AUTH-06: should register an Employer and create linked Company profile', async () => {
    usersRepo.findOne.mockResolvedValue(null);
    companyRepo.findOne.mockResolvedValue(null);

    await authService.register({
      email: 'recruiter@acme.com',
      password: 'StrongPassword123',
      firstName: 'Sarah',
      lastName: 'Connor',
      role: UserRole.EMPLOYER,
      companyName: 'Acme Corp',
      jobTitle: 'Talent Lead',
    });

    expect(companyRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Acme Corp',
      }),
    );
    expect(employerRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Talent Lead',
      }),
    );
  });

  // TEST 4: Google OAuth account collision guard
  it('AUTH-08: should reject password login for Google OAuth users without passwordHash', async () => {
    usersRepo.findOne.mockResolvedValue({
      id: 'oauth-user',
      email: 'oauth@gmail.com',
      passwordHash: null,
      googleId: '12345',
    });

    await expect(
      authService.login({
        email: 'oauth@gmail.com',
        password: 'AttemptPassword123',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  // TEST 5: Password verification failure
  it('AUTH-14: should reject invalid password on login', async () => {
    const salt = await bcrypt.genSalt();
    const hash = await bcrypt.hash('CorrectPassword123', salt);

    usersRepo.findOne.mockResolvedValue({
      id: 'u-1',
      email: 'user@test.com',
      passwordHash: hash,
    });

    await expect(
      authService.login({
        email: 'user@test.com',
        password: 'WrongPassword!',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
