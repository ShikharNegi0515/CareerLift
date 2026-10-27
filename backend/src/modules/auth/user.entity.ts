import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  OneToMany,
} from 'typeorm';

export enum UserRole {
  JOB_SEEKER = 'job_seeker',
  EMPLOYER = 'employer',
  ADMIN = 'admin',
  SUPER_ADMIN = 'super_admin',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true, type: 'text' })
  passwordHash: string | null;

  @Column({ nullable: true, type: 'text' })
  googleId: string | null;

  @Column({ nullable: true, type: 'text' })
  avatarUrl: string | null;

  @Column({ nullable: true, type: 'text' })
  firstName: string | null;

  @Column({ nullable: true, type: 'text' })
  lastName: string | null;

  @Column({ type: 'text', default: UserRole.JOB_SEEKER })
  role: UserRole;

  @Column({ default: false })
  isEmailVerified: boolean;

  @Column({ nullable: true, type: 'text' })
  refreshTokenHash: string | null;

  @Column({ nullable: true, type: 'text' })
  resetPasswordToken: string | null;

  @Column({ nullable: true, type: 'timestamptz' })
  resetPasswordExpires: Date | null;

  @Column({ nullable: true, type: 'text' })
  emailVerificationToken: string | null;

  @Column({ nullable: true, type: 'timestamptz' })
  emailVerificationExpires: Date | null;

  // Relations defined lazily to avoid circular imports
  @OneToOne('JobSeekerProfile', 'user', { cascade: true, nullable: true })
  seekerProfile: any;

  @OneToOne('EmployerProfile', 'user', { cascade: true, nullable: true })
  employerProfile: any;

  @OneToMany('Application', 'applicant')
  applications: any[];

  @OneToMany('SavedJob', 'user')
  savedJobs: any[];

  @OneToMany('Resume', 'user')
  resumes: any[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
