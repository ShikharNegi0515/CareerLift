import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AdminService } from './admin.service.js';
import { User, UserRole } from '../auth/user.entity.js';
import { Job } from '../jobs/job.entity.js';
import { Company } from '../companies/company.entity.js';
import { Application } from '../applications/application.entity.js';
import { EmployerProfile } from '../users/employer-profile.entity.js';
import { RecruiterInvite } from './recruiter-invite.entity.js';
import { EmailService } from '../email/email.service.js';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('AdminService (Super Admin Integrity & Security Tests)', () => {
  let adminService: AdminService;
  let usersRepo: any;

  beforeEach(async () => {
    usersRepo = {
      findOne: vi.fn(),
      count: vi.fn(),
      delete: vi.fn(),
      save: vi.fn((u) => Promise.resolve(u)),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        { provide: getRepositoryToken(User), useValue: usersRepo },
        { provide: getRepositoryToken(Job), useValue: { count: vi.fn().mockResolvedValue(5) } },
        { provide: getRepositoryToken(Company), useValue: { count: vi.fn().mockResolvedValue(3) } },
        { provide: getRepositoryToken(Application), useValue: { count: vi.fn().mockResolvedValue(10) } },
        { provide: getRepositoryToken(EmployerProfile), useValue: {} },
        { provide: getRepositoryToken(RecruiterInvite), useValue: {} },
        { provide: EmailService, useValue: {} },
      ],
    }).compile();

    adminService = module.get<AdminService>(AdminService);
  });

  // TEST 1: Prevent deletion of Super Admin account
  it('ADM-03: should prevent anyone from deleting the Super Admin account', async () => {
    usersRepo.findOne.mockResolvedValue({
      id: 'super-admin-id',
      email: 'admin@careerlift.io',
      role: UserRole.SUPER_ADMIN,
    });

    await expect(
      adminService.deleteUser('super-admin-id', 'some-other-id'),
    ).rejects.toThrow(BadRequestException);
  });

  // TEST 2: Prevent Super Admin self-deletion
  it('ADM-03: should prevent Super Admin from deleting their own account', async () => {
    usersRepo.findOne.mockResolvedValue({
      id: 'admin-1',
      email: 'admin@careerlift.io',
      role: UserRole.ADMIN,
    });

    await expect(
      adminService.deleteUser('admin-1', 'admin-1'),
    ).rejects.toThrow(BadRequestException);
  });

  // TEST 3: Prevent Super Admin demotion
  it('ADM-04: should reject demoting a Super Admin to any lesser role', async () => {
    usersRepo.findOne.mockResolvedValue({
      id: 'super-admin-id',
      email: 'super@careerlift.io',
      role: UserRole.SUPER_ADMIN,
    });

    await expect(
      adminService.updateUserRole('super-admin-id', UserRole.ADMIN, 'caller-id'),
    ).rejects.toThrow(BadRequestException);
  });

  // TEST 4: Enforce Super Admin Uniqueness
  it('ADM-04: should reject promoting a second user to Super Admin', async () => {
    usersRepo.findOne.mockResolvedValue({
      id: 'normal-user-id',
      email: 'user@test.com',
      role: UserRole.JOB_SEEKER,
    });
    // Already 1 Super Admin in database
    usersRepo.count.mockResolvedValue(1);

    await expect(
      adminService.updateUserRole('normal-user-id', UserRole.SUPER_ADMIN, 'caller-id'),
    ).rejects.toThrow(BadRequestException);
  });
});

