import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Application, ApplicationStatus } from './application.entity.js';
import { Job } from '../jobs/job.entity.js';
import { User, UserRole } from '../auth/user.entity.js';
import { Resume } from '../resumes/resume.entity.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { NotificationType } from '../notifications/notification.entity.js';
import { EmailService } from '../email/email.service.js';

@Injectable()
export class ApplicationsService {
  constructor(
    @InjectRepository(Application)
    private applicationsRepository: Repository<Application>,
    @InjectRepository(Job)
    private jobsRepository: Repository<Job>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Resume)
    private resumesRepository: Repository<Resume>,
    private notificationsService: NotificationsService,
    private emailService: EmailService,
  ) {}

  async apply(userId: string, jobId: string, coverLetter?: string, resumeId?: string): Promise<Application> {
    const job = await this.jobsRepository.findOne({ 
      where: { id: jobId },
      relations: {
        company: {
          employerProfiles: {
            user: true,
          },
        },
      },
    });
    if (!job) {
      throw new NotFoundException('Job not found');
    }

    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const existingApplication = await this.applicationsRepository.findOne({
      where: { applicant: { id: userId }, job: { id: jobId } },
    });

    if (existingApplication) {
      throw new BadRequestException('You have already applied for this job');
    }

    const application = this.applicationsRepository.create({
      applicant: user,
      job,
      coverLetter,
      resumeId,
      status: ApplicationStatus.APPLIED,
    });

    const savedApp = await this.applicationsRepository.save(application);

    // Notify employers associated with the job's company & email candidate
    try {
      const candidateName = [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Candidate';
      const companyName = job.company?.name || 'Company';

      // 1. Send confirmation email to applicant
      this.emailService.sendApplicationReceivedEmail(user.email, candidateName, job.title, companyName).catch(err => {
        console.warn('Failed to send application confirmation email:', err);
      });

      // 2. Notify employers via in-app notification & email
      const employerProfiles = job.company?.employerProfiles || [];
      for (const ep of employerProfiles) {
        if (ep.user?.id) {
          await this.notificationsService.create({
            userId: ep.user.id,
            type: NotificationType.APPLICATION_RECEIVED,
            title: 'New Applicant Received',
            message: `${candidateName} just submitted an application for "${job.title}".`,
            link: `/employer/applicants`,
          });

          if (ep.user?.email) {
            const employerName = [ep.user.firstName, ep.user.lastName].filter(Boolean).join(' ') || 'Hiring Manager';
            this.emailService.sendNewApplicantEmployerEmail(ep.user.email, employerName, candidateName, job.title).catch(err => {
              console.warn('Failed to send employer email:', err);
            });
          }
        }
      }
    } catch (e) {
      console.warn('Failed to dispatch applicant notifications/emails', e);
    }

    return savedApp;
  }

  async applyAsGuest(
    jobId: string,
    guestData: {
      fullName: string;
      email: string;
      phone?: string;
      coverLetter?: string;
      resumeFileName: string;
      resumeFileUrl: string;
      resumeFileSize: number;
    },
  ): Promise<Application> {
    const job = await this.jobsRepository.findOne({ 
      where: { id: jobId },
      relations: {
        company: {
          employerProfiles: {
            user: true,
          },
        },
      },
    });
    if (!job) {
      throw new NotFoundException('Job not found');
    }

    const email = guestData.email.toLowerCase().trim();
    if (!email || !guestData.fullName?.trim()) {
      throw new BadRequestException('Full name and email are required');
    }

    // Check if user exists or create guest candidate account
    let user = await this.usersRepository.findOne({ where: { email } });
    if (!user) {
      const parts = guestData.fullName.trim().split(' ');
      const firstName = parts[0] || 'Guest';
      const lastName = parts.length > 1 ? `${parts.slice(1).join(' ')} (Guest)` : '(Guest)';
      user = this.usersRepository.create({
        email,
        firstName,
        lastName,
        role: UserRole.JOB_SEEKER,
        isEmailVerified: false,
      });
      user = await this.usersRepository.save(user);
    }

    // Check if already applied
    const existingApplication = await this.applicationsRepository.findOne({
      where: { applicant: { id: user.id }, job: { id: jobId } },
    });

    if (existingApplication) {
      throw new BadRequestException('An application with this email has already been submitted for this job');
    }

    // Create Resume record for user
    const resume = this.resumesRepository.create({
      fileName: guestData.resumeFileName || 'Resume.pdf',
      fileUrl: guestData.resumeFileUrl || '',
      fileSize: guestData.resumeFileSize || 0,
      user: user,
      isDefault: true,
    });
    const savedResume = await this.resumesRepository.save(resume);

    // Create Application
    const application = this.applicationsRepository.create({
      applicant: user,
      job,
      coverLetter: guestData.phone ? `[Contact Phone: ${guestData.phone}]\n\n${guestData.coverLetter || ''}` : guestData.coverLetter,
      resumeId: savedResume.id,
      status: ApplicationStatus.APPLIED,
    });

    const savedApp = await this.applicationsRepository.save(application);

    // Dispatch notifications & emails
    try {
      const candidateName = [user.firstName, user.lastName].filter(Boolean).join(' ') || guestData.fullName || 'Candidate';
      const companyName = job.company?.name || 'Company';

      this.emailService.sendApplicationReceivedEmail(user.email, candidateName, job.title, companyName).catch(err => {
        console.warn('Failed to send application confirmation email:', err);
      });

      const employerProfiles = job.company?.employerProfiles || [];
      for (const ep of employerProfiles) {
        if (ep.user?.id) {
          await this.notificationsService.create({
            userId: ep.user.id,
            type: NotificationType.APPLICATION_RECEIVED,
            title: 'New Applicant Received (Guest)',
            message: `${candidateName} just submitted a quick application for "${job.title}".`,
            link: `/employer/applicants`,
          });

          if (ep.user?.email) {
            const employerName = [ep.user.firstName, ep.user.lastName].filter(Boolean).join(' ') || 'Hiring Manager';
            this.emailService.sendNewApplicantEmployerEmail(ep.user.email, employerName, candidateName, job.title).catch(err => {
              console.warn('Failed to send employer email:', err);
            });
          }
        }
      }
    } catch (e) {
      console.warn('Failed to dispatch guest notifications', e);
    }

    return savedApp;
  }


  async findByApplicant(userId: string): Promise<Application[]> {
    return this.applicationsRepository.find({
      where: { applicant: { id: userId } },
      relations: { job: { company: true } },
      order: { createdAt: 'DESC' },
    });
  }

  private async attachResumes(applications: Application[]): Promise<Application[]> {
    const resumeIds = applications.map((a) => a.resumeId).filter(Boolean) as string[];
    if (resumeIds.length > 0) {
      const resumes = await this.resumesRepository.findBy({ id: In(resumeIds) });
      const resumeMap = new Map(resumes.map((r) => [r.id, r]));
      for (const app of applications) {
        if (app.resumeId) {
          (app as any).resume = resumeMap.get(app.resumeId) || null;
        }
      }
    }
    return applications;
  }

  async findByJobForEmployer(jobId: string, employerUserId: string): Promise<Application[]> {
    const job = await this.jobsRepository.createQueryBuilder('job')
      .innerJoin('job.company', 'company')
      .innerJoin('company.employerProfiles', 'profile')
      .innerJoin('profile.user', 'user')
      .where('job.id = :jobId AND user.id = :userId', { jobId, userId: employerUserId })
      .getOne();

    if (!job) {
      throw new BadRequestException('You do not have permission to view applicants for this job');
    }

    return this.findByJob(jobId);
  }

  async findByJob(jobId: string): Promise<Application[]> {
    const applications = await this.applicationsRepository.find({
      where: { job: { id: jobId } },
      relations: { applicant: { seekerProfile: true }, job: true },
      order: { createdAt: 'DESC' },
    });
    return this.attachResumes(applications);
  }

  async findForEmployer(userId: string): Promise<Application[]> {
    const applications = await this.applicationsRepository.createQueryBuilder('app')
      .leftJoinAndSelect('app.job', 'job')
      .leftJoinAndSelect('job.company', 'company')
      .innerJoin('company.employerProfiles', 'profile')
      .innerJoin('profile.user', 'user')
      .leftJoinAndSelect('app.applicant', 'applicant')
      .leftJoinAndSelect('applicant.seekerProfile', 'seekerProfile')
      .where('user.id = :userId', { userId })
      .orderBy('app.createdAt', 'DESC')
      .getMany();

    return this.attachResumes(applications);
  }

  async updateStatusForEmployer(id: string, status: ApplicationStatus, employerUserId: string): Promise<Application> {
    const application = await this.applicationsRepository.createQueryBuilder('app')
      .innerJoinAndSelect('app.job', 'job')
      .innerJoin('job.company', 'company')
      .innerJoin('company.employerProfiles', 'profile')
      .innerJoin('profile.user', 'user')
      .leftJoinAndSelect('app.applicant', 'applicant')
      .where('app.id = :id AND user.id = :userId', { id, userId: employerUserId })
      .getOne();

    if (!application) {
      throw new BadRequestException('You do not have permission to update this application or application does not exist');
    }

    // Jira forward-only workflow validation
    const STAGE_ORDER: Record<ApplicationStatus, number> = {
      [ApplicationStatus.APPLIED]: 0,
      [ApplicationStatus.UNDER_REVIEW]: 1,
      [ApplicationStatus.SHORTLISTED]: 2,
      [ApplicationStatus.HIRED]: 3,
      [ApplicationStatus.REJECTED]: 4,
    };

    const currentStatus = application.status;
    if (currentStatus !== status) {
      if (currentStatus === ApplicationStatus.HIRED || currentStatus === ApplicationStatus.REJECTED) {
        throw new BadRequestException(`Cannot change status: application is already in terminal state "${currentStatus}".`);
      }
      if (status !== ApplicationStatus.REJECTED && STAGE_ORDER[status] <= STAGE_ORDER[currentStatus]) {
        throw new BadRequestException(`Workflow violation: Cannot transition backwards from "${currentStatus}" to "${status}".`);
      }
    }

    application.status = status;
    const updated = await this.applicationsRepository.save(application);

    // Notify applicant of status update via notification and email
    try {
      if (application.applicant?.id) {
        await this.notificationsService.create({
          userId: application.applicant.id,
          type: NotificationType.APPLICATION_STATUS_UPDATED,
          title: `Application Status: ${status.toUpperCase()}`,
          message: `Your application for "${application.job?.title}" has been updated to "${status}".`,
          link: `/seeker/applications`,
        });

        if (application.applicant.email) {
          const candidateName = [application.applicant.firstName, application.applicant.lastName].filter(Boolean).join(' ') || 'Candidate';
          const jobTitle = application.job?.title || 'Job';
          const companyName = application.job?.company?.name || 'Company';
          this.emailService.sendApplicationStatusUpdatedEmail(application.applicant.email, candidateName, jobTitle, companyName, status).catch(err => {
            console.warn('Failed to dispatch status email to applicant:', err);
          });
        }
      }
    } catch (e) {
      console.warn('Failed to dispatch status notification', e);
    }

    return updated;
  }


  async updateStatus(id: string, status: ApplicationStatus): Promise<Application> {
    const application = await this.applicationsRepository.findOne({ where: { id } });
    if (!application) {
      throw new NotFoundException('Application not found');
    }

    application.status = status;
    return this.applicationsRepository.save(application);
  }
}

