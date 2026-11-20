import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, type VerifyCallback } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service.js';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    super({
      clientID: configService.get<string>('GOOGLE_CLIENT_ID')!,
      clientSecret: configService.get<string>('GOOGLE_CLIENT_SECRET')!,
      callbackURL: configService.get<string>('GOOGLE_CALLBACK_URL') ?? 'http://localhost:3000/api/auth/google/callback',
      scope: ['email', 'profile'],
      passReqToCallback: true,
    });
  }

  async validate(
    req: any,
    _accessToken: string,
    _refreshToken: string,
    profile: any,
    done: VerifyCallback,
  ): Promise<void> {
    const { id, name, emails, photos } = profile;

    let requestedRole: string | undefined = undefined;
    if (req.query?.state) {
      try {
        const parsed = JSON.parse(req.query.state);
        requestedRole = parsed.role;
      } catch {
        requestedRole = req.query.state;
      }
    }

    const googleUser = {
      googleId: id as string,
      email: (emails?.[0]?.value as string) ?? '',
      firstName: (name?.givenName as string) ?? '',
      lastName: (name?.familyName as string) ?? '',
      avatarUrl: (photos?.[0]?.value as string) ?? null,
      role: requestedRole,
    };

    const user = await this.authService.findOrCreateGoogleUser(googleUser);
    done(null, user);
  }
}
