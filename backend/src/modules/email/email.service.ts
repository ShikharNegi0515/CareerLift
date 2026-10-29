import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { Transporter } from 'nodemailer';
import { Resend } from 'resend';
import {
  getWelcomeEmailHtml,
  getApplicationReceivedEmailHtml,
  getApplicationStatusUpdatedEmailHtml,
  getNewApplicantEmployerEmailHtml,
  getPasswordResetEmailHtml,
  getEmailVerificationHtml,
  getJobAlertDigestEmailHtml,
  getRecruiterInviteEmailHtml,
  getJobSeekerNewsletterHtml,
  getEmployerNewsletterHtml,
} from './email-templates.js';

export interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  silent?: boolean;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: Transporter | null = null;
  private resend: Resend | null = null;
  private readonly frontendUrl: string;
  private readonly fromAddress: string;
  private readonly resendFrom: string;

  constructor(private readonly configService: ConfigService) {
    this.frontendUrl = this.configService.get<string>('FRONTEND_URL') || 'http://localhost:5173';
    this.fromAddress = this.configService.get<string>('EMAIL_FROM') || 'no-reply@careerlift.io';
    this.resendFrom = this.configService.get<string>('RESEND_FROM') || 'CareerLift <onboarding@resend.dev>';

    this.initializeProviders();
  }

  private initializeProviders() {
    // 1. Initialize Resend (Transactional)
    const resendApiKey = this.configService.get<string>('RESEND_API_KEY');
    if (resendApiKey && resendApiKey.startsWith('re_')) {
      this.resend = new Resend(resendApiKey);
      this.logger.log('Resend client initialized for high-speed transactional emails');
    } else {
      this.logger.log('RESEND_API_KEY not provided or placeholder. Transactional emails will fallback to Brevo/SMTP.');
    }

    // 2. Initialize Brevo / SMTP (Bulk & Marketing)
    const host = this.configService.get<string>('SMTP_HOST');
    const port = Number(this.configService.get<string>('SMTP_PORT')) || 587;
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS');

    if (host && user && pass && !user.includes('your_email')) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });
      this.logger.log(`Configured live SMTP transporter (${host}:${port}) [Brevo / SMTP Provider]`);
    } else {
      this.logger.log('SMTP credentials not configured. Marketing / bulk emails running in simulation mode.');
    }
  }

  /**
   * Dispatches critical transactional emails (OTPs, password resets, verification, invites)
   * Priority: Resend -> Fallback to Brevo/SMTP -> Simulation
   */
  async sendTransactional(options: SendMailOptions): Promise<boolean> {
    if (this.resend) {
      try {
        const { error } = await this.resend.emails.send({
          from: this.resendFrom,
          to: options.to,
          subject: options.subject,
          html: options.html,
          text: options.text || options.subject,
        });

        if (error) {
          this.logger.warn(`Resend failed (${error.message}). Falling back to Brevo/SMTP...`);
          return this.sendViaSmtp(options, 'Brevo/SMTP Fallback');
        }

        if (!options.silent) {
          this.logger.log(`⚡ [Resend Transactional] Email dispatched to ${options.to}: "${options.subject}"`);
        }
        return true;
      } catch (err: any) {
        this.logger.warn(`Resend error: ${err.message}. Falling back to Brevo/SMTP...`);
        return this.sendViaSmtp(options, 'Brevo/SMTP Fallback');
      }
    }

    // If Resend is not set up, route via Brevo/SMTP
    return this.sendViaSmtp(options, 'Transactional (via Brevo/SMTP)');
  }

  /**
   * Dispatches marketing, digests, and newsletters via Brevo / SMTP
   */
  async sendMarketing(options: SendMailOptions): Promise<boolean> {
    return this.sendViaSmtp(options, 'Brevo Marketing');
  }

  /**
   * Generic SMTP sender (used for Brevo and fallback)
   */
  private async sendViaSmtp(options: SendMailOptions, providerLabel = 'SMTP'): Promise<boolean> {
    const rawFrom = this.fromAddress;
    const formattedFrom = rawFrom.includes('<') ? rawFrom : `CareerLift <${rawFrom}>`;

    const mailOptions = {
      from: formattedFrom,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text || options.subject,
    };

    if (this.transporter) {
      try {
        await this.transporter.sendMail(mailOptions);
        if (!options.silent) {
          this.logger.log(`📬 [${providerLabel}] Email dispatched to ${options.to}: "${options.subject}"`);
        }
        return true;
      } catch (err: any) {
        this.logger.error(`Failed to send email to ${options.to} via ${providerLabel}: ${err.message}`, err.stack);
        return false;
      }
    } else {
      if (!options.silent) {
        this.logger.log(`[SIMULATED EMAIL - ${providerLabel}] To: ${options.to} | Subject: "${options.subject}"`);
      }
      return true;
    }
  }

  // Backward compatible alias
  async sendMail(options: SendMailOptions): Promise<boolean> {
    return this.sendTransactional(options);
  }

  async sendWelcomeEmail(name: string, email: string, role: string): Promise<boolean> {
    const html = getWelcomeEmailHtml(name, role, this.frontendUrl);
    return this.sendMail({
      to: email,
      subject: `Welcome to CareerLift, ${name}! 🚀`,
      html,
    });
  }

  async sendApplicationReceivedEmail(
    candidateEmail: string,
    candidateName: string,
    jobTitle: string,
    companyName: string,
  ): Promise<boolean> {
    const html = getApplicationReceivedEmailHtml(candidateName, jobTitle, companyName, this.frontendUrl);
    return this.sendMail({
      to: candidateEmail,
      subject: `Application Submitted: ${jobTitle} at ${companyName}`,
      html,
    });
  }

  async sendApplicationStatusUpdatedEmail(
    candidateEmail: string,
    candidateName: string,
    jobTitle: string,
    companyName: string,
    newStatus: string,
  ): Promise<boolean> {
    const html = getApplicationStatusUpdatedEmailHtml(candidateName, jobTitle, companyName, newStatus, this.frontendUrl);
    return this.sendMail({
      to: candidateEmail,
      subject: `Update on your application for ${jobTitle} (${newStatus.toUpperCase()})`,
      html,
    });
  }

  async sendNewApplicantEmployerEmail(
    employerEmail: string,
    employerName: string,
    candidateName: string,
    jobTitle: string,
  ): Promise<boolean> {
    const html = getNewApplicantEmployerEmailHtml(employerName, candidateName, jobTitle, this.frontendUrl);
    return this.sendMail({
      to: employerEmail,
      subject: `New Application Received: ${candidateName} for ${jobTitle}`,
      html,
    });
  }

  async sendPasswordResetEmail(email: string, name: string, resetToken: string): Promise<boolean> {
    const resetUrl = `${this.frontendUrl}/reset-password?token=${resetToken}`;
    const html = getPasswordResetEmailHtml(name, resetUrl);
    return this.sendMail({
      to: email,
      subject: 'Reset your CareerLift password',
      html,
    });
  }

  async sendEmailVerification(email: string, name: string, verificationToken: string): Promise<boolean> {
    const verifyUrl = `${this.frontendUrl}/verify-email?token=${verificationToken}`;
    const html = getEmailVerificationHtml(name, verifyUrl);
    return this.sendMail({
      to: email,
      subject: 'Verify your CareerLift email address',
      html,
    });
  }

  async sendJobAlertDigest(
    email: string,
    name: string,
    jobs: Array<{ id: string; title: string; companyName: string; location: string; matchScore: number; matchReason: string }>,
  ): Promise<boolean> {
    const html = getJobAlertDigestEmailHtml(name, jobs, this.frontendUrl);
    return this.sendMarketing({
      to: email,
      subject: `🎯 ${jobs.length} New Job Opportunities Matched for You - CareerLift`,
      html,
    });
  }

  async sendRecruiterInvite(
    email: string,
    contactName: string | null,
    companyName: string | null,
    inviteToken: string,
    customMessage?: string | null,
  ): Promise<boolean> {
    const inviteUrl = `${this.frontendUrl}/register?role=employer&inviteToken=${inviteToken}${companyName ? `&company=${encodeURIComponent(companyName)}` : ''
      }${email ? `&email=${encodeURIComponent(email)}` : ''}`;

    const html = getRecruiterInviteEmailHtml(contactName, companyName, inviteUrl, customMessage);
    return this.sendMail({
      to: email,
      subject: companyName
        ? `Invitation to join CareerLift as a Hiring Partner (${companyName})`
        : 'Invitation: Join CareerLift as an Employer Partner',
      html,
    });
  }

  async sendJobSeekerNewsletter(
    toEmail: string,
    toName: string,
    latestJobs: any[],
    customHeadline?: string,
    customMessage?: string,
    unsubscribeToken?: string,
  ): Promise<boolean> {
    const unsubscribeUrl = unsubscribeToken
      ? `${this.frontendUrl}/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}&email=${encodeURIComponent(toEmail)}`
      : undefined;

    const html = getJobSeekerNewsletterHtml(
      toName,
      this.frontendUrl,
      latestJobs,
      customHeadline,
      customMessage,
      unsubscribeUrl,
    );

    return this.sendMarketing({
      to: toEmail,
      subject: customHeadline || '⚡ Weekly Tech Opportunities & Fresh Openings on CareerLift',
      html,
      silent: true,
    });
  }

  async sendEmployerNewsletter(
    toEmail: string,
    toName: string,
    stats: {
      activeSeekersCount?: number;
      recentApplicationsCount?: number;
      popularSkills?: string[];
    },
    customHeadline?: string,
    customMessage?: string,
    unsubscribeToken?: string,
  ): Promise<boolean> {
    const unsubscribeUrl = unsubscribeToken
      ? `${this.frontendUrl}/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}&email=${encodeURIComponent(toEmail)}`
      : undefined;

    const html = getEmployerNewsletterHtml(
      toName,
      this.frontendUrl,
      stats,
      customHeadline,
      customMessage,
      unsubscribeUrl,
    );

    return this.sendMarketing({
      to: toEmail,
      subject: customHeadline || '💼 CareerLift Recruiter Digest: Weekly Market Insights & Talent Pool',
      html,
      silent: true,
    });
  }

  async sendSupportTicketNotification(
    senderName: string,
    senderEmail: string,
    subject: string,
    message: string,
    ticketId?: string,
  ): Promise<boolean> {
    const adminEmail = this.configService.get<string>('SMTP_USER') || this.fromAddress;
    const now = new Date().toLocaleString('en-US', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short', timeZoneName: 'short' });

    const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f6f9;font-family:Inter,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f9;padding:32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
        <tr>
          <td style="background:linear-gradient(135deg,#6366f1,#8b5cf6);border-radius:14px 14px 0 0;padding:28px 32px;text-align:center;">
            <div style="font-size:28px;font-weight:900;color:#fff;letter-spacing:-0.5px;">CareerLift</div>
            <div style="color:rgba(255,255,255,0.8);font-size:13px;margin-top:4px;">Support Ticket Notification</div>
          </td>
        </tr>
        <tr>
          <td style="background:#ffffff;padding:32px;border-radius:0 0 14px 14px;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
            <div style="background:#fef3c7;border:1px solid #fcd34d;border-radius:8px;padding:12px 16px;margin-bottom:24px;font-size:13px;color:#92400e;">
              🎫 New support ticket received at ${now}
            </div>
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr><td style="padding-bottom:16px;">
                <div style="font-size:11px;font-weight:700;color:#9ca3af;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">Ticket ID</div>
                <div style="font-size:13px;color:#374151;font-family:monospace;background:#f3f4f6;padding:6px 10px;border-radius:6px;display:inline-block;">#${ticketId ? ticketId.slice(0, 8).toUpperCase() : 'PENDING'}</div>
              </td></tr>
              <tr><td style="padding-bottom:16px;">
                <div style="font-size:11px;font-weight:700;color:#9ca3af;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">From</div>
                <div style="font-size:15px;font-weight:700;color:#111827;">${senderName}</div>
                <a href="mailto:${senderEmail}" style="font-size:13px;color:#6366f1;text-decoration:none;">${senderEmail}</a>
              </td></tr>
              <tr><td style="padding-bottom:16px;">
                <div style="font-size:11px;font-weight:700;color:#9ca3af;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">Subject</div>
                <div style="font-size:15px;font-weight:600;color:#1f2937;">${subject}</div>
              </td></tr>
              <tr><td style="padding-bottom:24px;">
                <div style="font-size:11px;font-weight:700;color:#9ca3af;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:8px;">Message</div>
                <div style="background:#f8fafc;border-left:4px solid #6366f1;border-radius:0 8px 8px 0;padding:16px;font-size:14px;line-height:1.7;color:#374151;white-space:pre-wrap;">${message}</div>
              </td></tr>
            </table>
            <div style="text-align:center;margin-top:8px;">
              <a href="mailto:${senderEmail}?subject=Re: ${encodeURIComponent(subject)}"
                 style="display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;padding:12px 28px;border-radius:8px;font-size:14px;font-weight:700;text-decoration:none;">
                Reply to ${senderName} →
              </a>
            </div>
            <div style="margin-top:24px;padding-top:20px;border-top:1px solid #f1f5f9;text-align:center;font-size:12px;color:#9ca3af;">
              CareerLift Admin · Sent because someone submitted the contact form.
            </div>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

    return this.sendMail({
      to: adminEmail,
      subject: `[CareerLift Support] ${subject} — from ${senderName}`,
      html,
    });
  }
}
