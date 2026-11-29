import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class GoogleAuthGuard extends AuthGuard('google') {
  getAuthenticateOptions(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const role = req.query?.role || 'job_seeker';
    const redirect = typeof req.query?.redirect === 'string' && req.query.redirect.startsWith('/') && !req.query.redirect.startsWith('//')
      ? req.query.redirect
      : undefined;
    return {
      state: JSON.stringify({ role, ...(redirect ? { redirect } : {}) }),
    };
  }
}
