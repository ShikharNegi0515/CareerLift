import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NewsletterService, SubscribeDto } from './newsletter.service.js';
import { NewsletterSubscriber, SubscriberRole, SubscriptionStatus } from './newsletter-subscriber.entity.js';
import { NewsletterCampaign } from './newsletter-campaign.entity.js';
import { User, UserRole } from '../auth/user.entity.js';
import { Job } from '../jobs/job.entity.js';
import { Application } from '../applications/application.entity.js';
import { EmailService } from '../email/email.service.js';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('NewsletterService (Subscriber & Alerts Tests)', () => {
  let newsletterService: NewsletterService;
  let subscriberRepo: any;
  let userRepo: any;

  beforeEach(async () => {
    subscriberRepo = {
      findOne: vi.fn(),
      create: vi.fn((dto) => dto),
      save: vi.fn((sub) => Promise.resolve(sub)),
      count: vi.fn().mockResolvedValue(10),
    };

    userRepo = {
      findOne: vi.fn(),
      count: vi.fn().mockResolvedValue(5),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NewsletterService,
        { provide: getRepositoryToken(NewsletterSubscriber), useValue: subscriberRepo },
        { provide: getRepositoryToken(NewsletterCampaign), useValue: { count: vi.fn().mockResolvedValue(2) } },
        { provide: getRepositoryToken(User), useValue: userRepo },
        { provide: getRepositoryToken(Job), useValue: {} },
        { provide: getRepositoryToken(Application), useValue: {} },
        {
          provide: EmailService,
          useValue: {
            sendEmployerNewsletter: vi.fn().mockResolvedValue(true),
            sendJobSeekerNewsletter: vi.fn().mockResolvedValue(true),
          },
        },
      ],
    }).compile();

    newsletterService = module.get<NewsletterService>(NewsletterService);
  });

  // TEST 1: Reject invalid email formats
  it('ALT-03: should reject subscriptions with invalid or empty emails', async () => {
    await expect(
      newsletterService.subscribe({ email: 'not-an-email' } as any),
    ).rejects.toThrow(BadRequestException);
  });

  // TEST 2: Re-activate previously unsubscribed users
  it('ALT-02: should re-activate an unsubscribed user if they re-subscribe', async () => {
    subscriberRepo.findOne.mockResolvedValue({
      id: 'sub-1',
      email: 'alex@test.com',
      status: SubscriptionStatus.UNSUBSCRIBED,
    });

    const result = await newsletterService.subscribe({ email: 'alex@test.com' });
    expect(result.success).toBe(true);
    expect(result.message).toContain('re-activated');
    expect(subscriberRepo.save).toHaveBeenCalled();
  });

  // TEST 3: One-click unsubscribe token verification
  it('ALT-04: should successfully unsubscribe user when valid token is provided', async () => {
    subscriberRepo.findOne.mockResolvedValue({
      id: 'sub-1',
      email: 'alex@test.com',
      unsubscribeToken: 'valid-crypto-token',
      status: SubscriptionStatus.SUBSCRIBED,
    });

    const res = await newsletterService.unsubscribe(undefined, 'valid-crypto-token');
    expect(res.success).toBe(true);
    expect(res.message).toContain('unsubscribed');
  });

  // TEST 4: Reject unsubscribe with bogus token
  it('ALT-04: should throw NotFoundException when unsubscribing with non-existent token', async () => {
    subscriberRepo.findOne.mockResolvedValue(null);

    await expect(
      newsletterService.unsubscribe(undefined, 'invalid-random-token'),
    ).rejects.toThrow(NotFoundException);
  });
});

