import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { SitemapController } from './common/sitemap.controller.js';

import { AuthModule } from './modules/auth/auth.module.js';
import { JwtAuthGuard } from './modules/auth/jwt-auth.guard.js';

// Implemented modules
import { JobsModule } from './modules/jobs/jobs.module.js';
import { ApplicationsModule } from './modules/applications/applications.module.js';
import { SavedJobsModule } from './modules/saved-jobs/saved-jobs.module.js';
import { ResumesModule } from './modules/resumes/resumes.module.js';
import { CompaniesModule } from './modules/companies/companies.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { AdminModule } from './modules/admin/admin.module.js';
import { CategoriesModule } from './modules/categories/categories.module.js';
import { NotificationsModule } from './modules/notifications/notifications.module.js';
import { BlogModule } from './modules/blog/blog.module.js';
import { SupportModule } from './modules/support/support.module.js';
import { RecommendationsModule } from './modules/recommendations/recommendations.module.js';
import { EmailModule } from './modules/email/email.module.js';
import { ConversationsModule } from './modules/conversations/conversations.module.js';
import { NewsletterModule } from './modules/newsletter/newsletter.module.js';

// Entities
import { User } from './modules/auth/user.entity.js';
import { JobSeekerProfile } from './modules/users/job-seeker-profile.entity.js';
import { EmployerProfile } from './modules/users/employer-profile.entity.js';
import { Company } from './modules/companies/company.entity.js';
import { JobCategory } from './modules/categories/job-category.entity.js';
import { Job } from './modules/jobs/job.entity.js';
import { Application } from './modules/applications/application.entity.js';
import { SavedJob } from './modules/saved-jobs/saved-job.entity.js';
import { Resume } from './modules/resumes/resume.entity.js';
import { Notification } from './modules/notifications/notification.entity.js';
import { BlogPost } from './modules/blog/blog-post.entity.js';
import { SupportTicket } from './modules/support/support-ticket.entity.js';
import { Conversation, Message, Interview } from './modules/conversations/conversation.entity.js';
import { RecruiterInvite } from './modules/admin/recruiter-invite.entity.js';
import { NewsletterSubscriber } from './modules/newsletter/newsletter-subscriber.entity.js';
import { NewsletterCampaign } from './modules/newsletter/newsletter-campaign.entity.js';

import { JobView } from './modules/jobs/job-view.entity.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60000, // 60 seconds
        limit: 300, // Increased general limit for active dashboard navigation
      },
      {
        name: 'auth',
        ttl: 60000, // 60 seconds
        limit: 120, // Increased auth limit to avoid 429 on profile refresh & SSE
      },
    ]),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const databaseUrl = config.get<string>('DATABASE_URL');
        if (databaseUrl) {
          return {
            type: 'postgres',
            url: databaseUrl,
            autoLoadEntities: true,
            synchronize: true,
            ssl: config.get<string>('DB_SSL', 'true') === 'true' ? { rejectUnauthorized: false } : false,
            entities: [
              User,
              JobSeekerProfile,
              EmployerProfile,
              Company,
              JobCategory,
              Job,
              JobView,
              Application,
              SavedJob,
              Resume,
              Notification,
              BlogPost,
              SupportTicket,
              Conversation,
              Message,
              Interview,
              RecruiterInvite,
              NewsletterSubscriber,
              NewsletterCampaign,
            ],
          };
        }

        return {
          type: 'postgres',
          host: config.get<string>('DB_HOST', 'localhost'),
          port: config.get<number>('DB_PORT', 5432),
          username: config.get<string>('DB_USERNAME', 'postgres'),
          password: config.get<string>('DB_PASSWORD', 'your_password'),
          database: config.get<string>('DB_NAME', 'careerlift'),
          autoLoadEntities: true,
          synchronize: true, // Dev only - creates tables automatically
          ssl: config.get<string>('DB_SSL', 'false') === 'true' ? { rejectUnauthorized: false } : false,
          entities: [
            User,
            JobSeekerProfile,
            EmployerProfile,
            Company,
            JobCategory,
            Job,
            JobView,
            Application,
            SavedJob,
            Resume,
            Notification,
            BlogPost,
            SupportTicket,
            Conversation,
            Message,
            Interview,
            RecruiterInvite,
            NewsletterSubscriber,
            NewsletterCampaign,
          ],
        };
      },
    }),
    AuthModule,
    JobsModule,
    ApplicationsModule,
    SavedJobsModule,
    ResumesModule,
    CompaniesModule,
    UsersModule,
    AdminModule,
    CategoriesModule,
    NotificationsModule,
    BlogModule,
    SupportModule,
    RecommendationsModule,
    EmailModule,
    ConversationsModule,
    NewsletterModule,
    TypeOrmModule.forFeature([Job, Company, BlogPost]),
  ],
  controllers: [AppController, SitemapController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard, // Global rate limiting guard
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard, // Global auth guard
    },
  ],
})
export class AppModule {}
