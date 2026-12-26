import type { BaseEntity } from './api';

export type UserRole = 'customer' | 'store_owner';

export interface AuthUser extends BaseEntity {
  name: string;
  email: string;
  role: UserRole;
  storeId: string;
}

export interface AuthSession {
  user: AuthUser;
  /** JWT token when authenticated against the future Express backend */
  token: string | null;
  /** True when running in frontend-only mock auth mode */
  isMock: boolean;
}
