import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobsController } from './jobs.controller.js';
import { JobsService } from './jobs.service.js';
import { Job } from './job.entity.js';
import { JobView } from './job-view.entity.js';
import { SocialCrossPostingService } from './social-crossposting.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Job, JobView])],
  controllers: [JobsController],
  providers: [JobsService, SocialCrossPostingService],
  exports: [JobsService, SocialCrossPostingService],
})
export class JobsModule {}

