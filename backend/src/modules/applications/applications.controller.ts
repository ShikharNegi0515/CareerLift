import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Req,
  Put,
  UnauthorizedException,
  BadRequestException,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { ApplicationsService } from './applications.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Public } from '../auth/public.decorator.js';
import { ApplicationStatus } from './application.entity.js';

const uploadDir = join(process.cwd(), 'uploads', 'resumes');
if (!existsSync(uploadDir)) {
  mkdirSync(uploadDir, { recursive: true });
}

@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  /**
   * Public Guest Apply with uploaded resume file
   */
  @Public()
  @Post('guest-apply/:jobId')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        const allowedTypes = [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'text/plain',
        ];
        if (allowedTypes.includes(file.mimetype) || file.originalname.endsWith('.pdf')) {
          cb(null, true);
        } else {
          cb(new BadRequestException('Only PDF, DOC, DOCX, or TXT resume files are allowed'), false);
        }
      },
    }),
  )
  async guestApplyWithFile(
    @Param('jobId') jobId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { fullName: string; email: string; phone?: string; coverLetter?: string },
  ) {
    if (!file) {
      throw new BadRequestException('Please attach a resume file');
    }
    if (!body.fullName || !body.email) {
      throw new BadRequestException('Full name and email are required');
    }

    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const extension = extname(file.originalname) || '.pdf';
    const filename = `resume-guest-${uniqueSuffix}${extension}`;
    const filePath = join(uploadDir, filename);

    writeFileSync(filePath, file.buffer);
    const fileUrl = `/uploads/resumes/${filename}`;

    return this.applicationsService.applyAsGuest(jobId, {
      fullName: body.fullName,
      email: body.email,
      phone: body.phone,
      coverLetter: body.coverLetter,
      resumeFileName: file.originalname,
      resumeFileUrl: fileUrl,
      resumeFileSize: file.size,
    });
  }

  @Post(':jobId')
  @UseGuards(JwtAuthGuard)
  async apply(
    @Req() req: any,
    @Param('jobId') jobId: string,
    @Body() body: { coverLetter?: string; resumeId?: string },
  ) {
    if (req.user.role === 'employer') {
       throw new UnauthorizedException('Employers cannot apply for jobs. Please use a candidate or admin account.');
    }
    return this.applicationsService.apply(req.user.id || req.user.userId, jobId, body.coverLetter, body.resumeId);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMyApplications(@Req() req: any) {
    if (req.user.role === 'employer') {
        throw new UnauthorizedException('Employers do not have candidate applications.');
    }
    return this.applicationsService.findByApplicant(req.user.userId || req.user.id);
  }

  @Get('employer')
  @UseGuards(JwtAuthGuard)
  async getEmployerApplications(@Req() req: any) {
    if (req.user.role !== 'employer') {
       throw new UnauthorizedException('Only employers can view applicant listings');
    }
    return this.applicationsService.findForEmployer(req.user.userId);
  }

  @Get('job/:jobId')
  @UseGuards(JwtAuthGuard)
  async getJobApplications(@Req() req: any, @Param('jobId') jobId: string) {
    if (req.user.role !== 'employer') {
       throw new UnauthorizedException('Only employers can view job applications');
    }
    return this.applicationsService.findByJobForEmployer(jobId, req.user.userId);
  }

  @Put(':id/status')
  @UseGuards(JwtAuthGuard)
  async updateStatus(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { status: ApplicationStatus },
  ) {
    if (req.user.role !== 'employer') {
        throw new UnauthorizedException('Only employers can update application status');
    }
    return this.applicationsService.updateStatusForEmployer(id, body.status, req.user.userId);
  }
}
