import { SetMetadata } from '@nestjs/common';

export const ALLOWED_PROFILES_KEY = 'allowedProfiles';

export const AllowedProfiles = (...profiles: string[]) =>
  SetMetadata(ALLOWED_PROFILES_KEY, profiles);