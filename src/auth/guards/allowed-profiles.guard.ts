import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ALLOWED_PROFILES_KEY } from '../decorators/allowed-profiles.decorator';

@Injectable()
export class AllowedProfilesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const allowedProfiles = this.reflector.getAllAndOverride<string[]>(ALLOWED_PROFILES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!allowedProfiles || allowedProfiles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{ user?: { profile?: { name?: string } } }>();
    const userProfile = request.user?.profile?.name;

    if (!userProfile || !allowedProfiles.includes(userProfile)) {
      throw new ForbiddenException('Usuario sem permissao para esta acao');
    }

    return true;
  }
}