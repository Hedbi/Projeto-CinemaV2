import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') implements CanActivate {
  constructor(private readonly reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{ url?: string }>();
    const url = request?.url || '';

    if (
      url.startsWith('/api/docs') ||
      url.startsWith('/docs') ||
      url.startsWith('/swagger') ||
      url.startsWith('/api-json') ||
      url.startsWith('/api/docs-json') ||
      url.startsWith('/api/docs-yaml')
    ) {
      return true;
    }

    return super.canActivate(context);
  }
}