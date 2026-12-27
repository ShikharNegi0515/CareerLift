import { Injectable, UnauthorizedException, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';


import { User, UserRole } from './user.entity.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { JobSeekerProfile } from '../users/job-seeker-profile.entity.js';
import { EmployerProfile } from '../users/employer-profile.entity.js';
import { Company } from '../companies/company.entity.js';
import { EmailService } from '../email/email.service.js';
import { RecruiterInvite, RecruiterInviteStatus } from '../admin/recruiter-invite.entity.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(JobSeekerProfile)
    private seekerProfileRepository: Repository<JobSeekerProfile>,
    @InjectRepository(EmployerProfile)
    private employerProfileRepository: Repository<EmployerProfile>,
    @InjectRepository(Company)
    private companiesRepository: Repository<Company>,
    @InjectRepository(RecruiterInvite)
    private recruiterInvitesRepository: Repository<RecruiterInvite>,
    private jwtService: JwtService,
    private configService: ConfigService,
    private emailService: EmailService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.usersRepository.findOne({ where: { email: dto.email } });
    if (existing) {
      throw new BadRequestException('User with this email already exists');
    }

    const salt = await bcrypt.genSalt();
    const hash = await bcrypt.hash(dto.password, salt);

    const user = this.usersRepository.create({
      email: dto.email,
      passwordHash: hash,
      firstName: dto.firstName,
      lastName: dto.lastName,
      role: dto.role,
    });

    const savedUser = await this.usersRepository.save(user);

    // Create appropriate profile based on role
    if (dto.role === UserRole.JOB_SEEKER) {
      const profile = this.seekerProfileRepository.create({ user: savedUser });
      await this.seekerProfileRepository.save(profile);
    } else if (dto.role === UserRole.EMPLOYER) {
      let company = null;
      if (dto.companyName) {
        const trimmedName = dto.companyName.trim();
        company = await this.companiesRepository.findOne({
          where: { name: trimmedName },
        });

        if (!company) {
          const slug =
            trimmedName
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)/g, '') +
            '-' +
            Date.now();

          company = this.companiesRepository.create({
            name: trimmedName,
            slug,
            website: dto.companyWebsite || undefined,
            industry: dto.industry || undefined,
            size: dto.companySize || undefined,
            location: dto.location || undefined,
            registrationNumber: dto.registrationNumber || undefined,
            isVerified: false, // Default unverified until reviewed/approved
          });
          company = await this.companiesRepository.save(company);
        }
      }

      const profile = this.employerProfileRepository.create({
        user: savedUser,
        title: dto.jobTitle || 'Hiring Manager',
        company: company || undefined,
      });
      await this.employerProfileRepository.save(profile);
    }

    // Automatically link & accept recruiter invitation if applicable
    if (dto.role === UserRole.EMPLOYER) {
      await this.acceptPendingRecruiterInvite(dto.email, dto.inviteToken);
    }

    // Trigger asynchronous welcome email
    const fullName = [savedUser.firstName, savedUser.lastName].filter(Boolean).join(' ') || savedUser.email;
    this.emailService.sendWelcomeEmail(fullName, savedUser.email, savedUser.role).catch((err) => {
      console.warn('Failed to send welcome email:', err);
    });

    return this.generateTokens(savedUser);
  }

  async login(dto: LoginDto) {
    const user = await this.usersRepository.findOne({ where: { email: dto.email } });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // OAuth-only users have no password — prompt them to use Google
    if (!user.passwordHash) {
      throw new UnauthorizedException('This account uses Google sign-in. Please continue with Google.');
    }

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.role === UserRole.EMPLOYER) {
      await this.acceptPendingRecruiterInvite(user.email);
    }

    return this.generateTokens(user);
  }

  async refreshTokens(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET') || 'refresh-secret',
      });
      const user = await this.usersRepository.findOne({ where: { id: payload.sub } });
      
      if (!user || !user.refreshTokenHash) {
        throw new UnauthorizedException();
      }

      const isMatch = await bcrypt.compare(refreshToken, user.refreshTokenHash);
      if (!isMatch) {
        throw new UnauthorizedException();
      }

      return this.generateTokens(user);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string) {
    await this.usersRepository.update(userId, { refreshTokenHash: null });
  }

  async findOrCreateGoogleUser(googleUser: {
    googleId: string;
    email: string;
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
    role?: string;
  }) {
    const assignedRole = googleUser.role === 'employer' ? UserRole.EMPLOYER : UserRole.JOB_SEEKER;

    // 1. Try to find by googleId first
    let user = await this.usersRepository.findOne({ where: { googleId: googleUser.googleId } });

    if (user) {
      // Update avatar and backfill name if missing
      const updates: Partial<User> = {};
      if (googleUser.avatarUrl && user.avatarUrl !== googleUser.avatarUrl) {
        updates.avatarUrl = googleUser.avatarUrl;
      }
      if (!user.firstName && googleUser.firstName) {
        updates.firstName = googleUser.firstName;
      }
      if (!user.lastName && googleUser.lastName) {
        updates.lastName = googleUser.lastName;
      }
      if (Object.keys(updates).length > 0) {
        await this.usersRepository.update(user.id, updates);
        Object.assign(user, updates);
      }
      if (user.role === UserRole.EMPLOYER) {
        await this.acceptPendingRecruiterInvite(user.email);
      }
      return user;
    }

    // 2. Try to find by email (user may have registered with email before)
    user = await this.usersRepository.findOne({ where: { email: googleUser.email } });

    if (user) {
      // Link Google account to existing user and backfill name if missing
      await this.usersRepository.update(user.id, {
        googleId: googleUser.googleId,
        avatarUrl: googleUser.avatarUrl ?? user.avatarUrl,
        firstName: user.firstName || googleUser.firstName,
        lastName: user.lastName || googleUser.lastName,
        isEmailVerified: true, // Google verifies emails
      });
      user.googleId = googleUser.googleId;
      user.firstName = user.firstName || googleUser.firstName;
      user.lastName = user.lastName || googleUser.lastName;
      if (user.role === UserRole.EMPLOYER) {
        await this.acceptPendingRecruiterInvite(user.email);
      }
      return user;
    }

    // 3. Create brand-new user with the specified role
    const newUser = this.usersRepository.create({
      email: googleUser.email,
      googleId: googleUser.googleId,
      firstName: googleUser.firstName,
      lastName: googleUser.lastName,
      avatarUrl: googleUser.avatarUrl,
      passwordHash: null,
      isEmailVerified: true, // Google verifies emails
      role: assignedRole,
    });

    const savedUser = await this.usersRepository.save(newUser);

    // Create the appropriate profile based on role
    if (assignedRole === UserRole.EMPLOYER) {
      const empProfile = this.employerProfileRepository.create({
        user: savedUser,
        title: 'Recruiter',
      });
      await this.employerProfileRepository.save(empProfile);
      await this.acceptPendingRecruiterInvite(savedUser.email);
    } else {
      const profile = this.seekerProfileRepository.create({ user: savedUser });
      await this.seekerProfileRepository.save(profile);
    }

    // Send welcome email
    const fullName = [savedUser.firstName, savedUser.lastName].filter(Boolean).join(' ') || savedUser.email;
    this.emailService.sendWelcomeEmail(fullName, savedUser.email, savedUser.role).catch((err) => {
      console.warn('Failed to send welcome email:', err);
    });

    return savedUser;
  }

  async generateTokensForUser(user: any) {
    return this.generateTokens(user);
  }

  private async acceptPendingRecruiterInvite(email: string, inviteToken?: string) {
    try {
      let invite = null;
      if (inviteToken) {
        invite = await this.recruiterInvitesRepository.findOne({
          where: { inviteToken, status: RecruiterInviteStatus.PENDING },
        });
      }
      if (!invite && email) {
        invite = await this.recruiterInvitesRepository.findOne({
          where: { email: email.toLowerCase().trim(), status: RecruiterInviteStatus.PENDING },
        });
      }
      if (invite) {
        invite.status = RecruiterInviteStatus.ACCEPTED;
        invite.acceptedAt = new Date();
        await this.recruiterInvitesRepository.save(invite);
      }
    } catch (err) {
      console.warn('Error updating recruiter invite status:', err);
    }
  }

  private async generateTokens(user: User) {
    const payload = { sub: user.id, email: user.email, role: user.role };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_ACCESS_SECRET') || 'secret',
        expiresIn: (this.configService.get<string>('JWT_ACCESS_EXPIRES_IN') || '15m') as any,
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET') || 'refresh-secret',
        expiresIn: (this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') || '7d') as any,
      }),
    ]);

    const salt = await bcrypt.genSalt();
    const hash = await bcrypt.hash(refreshToken, salt);
    await this.usersRepository.update(user.id, { refreshTokenHash: hash });

    // Remove sensitive data
    const { passwordHash, refreshTokenHash, ...userWithoutSensitiveInfo } = user;

    return {
      user: userWithoutSensitiveInfo,
      accessToken,
      refreshToken,
    };
  }

  // ────────────────────────────────────────────────────────────
  // PASSWORD RESET
  // ────────────────────────────────────────────────────────────

  async forgotPassword(email: string): Promise<void> {
    const user = await this.usersRepository.findOne({ where: { email } });
    // Always return success to avoid exposing whether the email exists
    if (!user) return;

    // Generate a plain random token and store its hash in DB
    const plainToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(plainToken).digest('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await this.usersRepository.update(user.id, {
      resetPasswordToken: hashedToken,
      resetPasswordExpires: expires,
    });

    const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email;
    await this.emailService.sendPasswordResetEmail(user.email, fullName, plainToken);
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await this.usersRepository.findOne({
      where: { resetPasswordToken: hashedToken },
    });

    if (!user || !user.resetPasswordExpires || user.resetPasswordExpires < new Date()) {
      throw new BadRequestException('Password reset token is invalid or has expired');
    }

    const salt = await bcrypt.genSalt();
    const newHash = await bcrypt.hash(newPassword, salt);

    await this.usersRepository.update(user.id, {
      passwordHash: newHash,
      resetPasswordToken: null,
      resetPasswordExpires: null,
      refreshTokenHash: null, // Invalidate all existing sessions
    });
  }

  // ────────────────────────────────────────────────────────────
  // EMAIL VERIFICATION
  // ────────────────────────────────────────────────────────────

  async sendVerificationEmail(userId: string): Promise<void> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    if (user.isEmailVerified) throw new BadRequestException('Email is already verified');

    const plainToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(plainToken).digest('hex');
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    await this.usersRepository.update(user.id, {
      emailVerificationToken: hashedToken,
      emailVerificationExpires: expires,
    });

    const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email;
    await this.emailService.sendEmailVerification(user.email, fullName, plainToken);
  }

  async verifyEmail(token: string): Promise<void> {
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await this.usersRepository.findOne({
      where: { emailVerificationToken: hashedToken },
    });

    if (!user || !user.emailVerificationExpires || user.emailVerificationExpires < new Date()) {
      throw new BadRequestException('Email verification token is invalid or has expired');
    }

    await this.usersRepository.update(user.id, {
      isEmailVerified: true,
      emailVerificationToken: null,
      emailVerificationExpires: null,
    });
  }

  // ────────────────────────────────────────────────────────────
  // CHANGE PASSWORD (authenticated user)
  // ────────────────────────────────────────────────────────────

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    if (!user.passwordHash) {
      throw new BadRequestException('Your account uses social login. Please use the forgot-password flow to set a password.');
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      throw new BadRequestException('Current password is incorrect');
    }

    const salt = await bcrypt.genSalt();
    const newHash = await bcrypt.hash(newPassword, salt);

    await this.usersRepository.update(userId, {
      passwordHash: newHash,
      refreshTokenHash: null, // invalidate all sessions on password change
    });
  }

  // ────────────────────────────────────────────────────────────
  // UPDATE ACCOUNT INFO (name)
  // ────────────────────────────────────────────────────────────

  async updateAccountInfo(userId: string, data: { firstName?: string; lastName?: string }): Promise<{ firstName: string; lastName: string }> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    if (data.firstName !== undefined) user.firstName = data.firstName.trim();
    if (data.lastName !== undefined) user.lastName = data.lastName.trim();

    const saved = await this.usersRepository.save(user);
    return { firstName: saved.firstName ?? '', lastName: saved.lastName ?? '' };
  }
}

