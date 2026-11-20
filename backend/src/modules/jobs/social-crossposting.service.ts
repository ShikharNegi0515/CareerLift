import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Job } from './job.entity.js';

export interface SocialPostPayload {
  title: string;
  companyName: string;
  location: string;
  salary: string;
  jobUrl: string;
  tags: string[];
}

@Injectable()
export class SocialCrossPostingService {
  private readonly logger = new Logger(SocialCrossPostingService.name);

  constructor(private readonly configService: ConfigService) {}

  /**
   * Generates formatted copy and dispatches notifications/posts across social channels.
   */
  async crossPostNewJob(job: Job): Promise<void> {
    try {
      const siteUrl = (
        this.configService.get<string>('FRONTEND_URL') ||
        this.configService.get<string>('NEXT_PUBLIC_APP_URL') ||
        'https://careerlift.com'
      ).replace(/\/$/, '');

      const companyName = job.company?.name || 'Top Tech Company';
      const location = job.location || (job.workMode === 'remote' ? 'Remote (US)' : 'United States');
      const salary =
        job.salaryMin && job.salaryMax
          ? `$${Math.round(job.salaryMin / 1000)}k - $${Math.round(job.salaryMax / 1000)}k/year`
          : 'Competitive Salary';
      const jobUrl = `${siteUrl}/jobs/${job.slug || job.id}`;

      const skills = Array.isArray(job.skills) ? job.skills : [];
      const hashtags = [
        '#Hiring',
        '#TechJobs',
        '#CareerLift',
        ...skills.slice(0, 3).map((s) => `#${s.replace(/[^a-zA-Z0-9]/g, '')}`),
      ].filter(Boolean);

      const payload: SocialPostPayload = {
        title: job.title,
        companyName,
        location,
        salary,
        jobUrl,
        tags: hashtags,
      };

      // 1. Post to Twitter / X Webhook or API
      await this.postToTwitter(payload);

      // 2. Post to LinkedIn Webhook or API
      await this.postToLinkedIn(payload);

      // 3. Post to Discord / Slack Hiring Channels Webhook
      await this.postToCommunityWebhook(payload);
    } catch (err: any) {
      this.logger.warn(`Failed in social cross-posting: ${err.message}`);
    }
  }

  private async postToTwitter(payload: SocialPostPayload) {
    const webhookUrl = this.configService.get<string>('TWITTER_CROSSPOST_WEBHOOK_URL');
    const twitterText = `🚀 We're hiring: ${payload.title} at ${payload.companyName}!\n\n📍 ${payload.location}\n💰 ${payload.salary}\n\nApply directly on CareerLift 👇\n🔗 ${payload.jobUrl}\n\n${payload.tags.join(' ')}`;

    this.logger.log(`[Twitter Bot Ready] Generated tweet:\n${twitterText}`);

    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: twitterText, jobUrl: payload.jobUrl }),
        });
        this.logger.log(`Dispatched tweet to webhook.`);
      } catch (e: any) {
        this.logger.error(`Error sending to Twitter webhook: ${e.message}`);
      }
    }
  }

  private async postToLinkedIn(payload: SocialPostPayload) {
    const webhookUrl = this.configService.get<string>('LINKEDIN_CROSSPOST_WEBHOOK_URL');
    const linkedinPost = `🔥 New Role Alert!\n\n${payload.companyName} is hiring a ${payload.title}.\n\n• Location: ${payload.location}\n• Compensation: ${payload.salary}\n• Verified Direct Application: ${payload.jobUrl}\n\nExplore this opening and boost your career today with CareerLift.\n\n${payload.tags.join(' ')}`;

    this.logger.log(`[LinkedIn Bot Ready] Generated update:\n${linkedinPost}`);

    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ post: linkedinPost, jobUrl: payload.jobUrl }),
        });
        this.logger.log(`Dispatched post to LinkedIn webhook.`);
      } catch (e: any) {
        this.logger.error(`Error sending to LinkedIn webhook: ${e.message}`);
      }
    }
  }

  private async postToCommunityWebhook(payload: SocialPostPayload) {
    const webhookUrl =
      this.configService.get<string>('COMMUNITY_DISCORD_WEBHOOK_URL') ||
      this.configService.get<string>('COMMUNITY_SLACK_WEBHOOK_URL');

    if (!webhookUrl) return;

    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: `📢 **New Job Posted!**\n**${payload.title}** at **${payload.companyName}**\n💰 ${payload.salary} | 📍 ${payload.location}\n👉 Apply now: ${payload.jobUrl}`,
        }),
      });
      this.logger.log(`Dispatched notification to community webhook.`);
    } catch (e: any) {
      this.logger.error(`Error posting to community webhook: ${e.message}`);
    }
  }
}

