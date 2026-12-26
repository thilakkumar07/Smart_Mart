import { ENV } from '../config/env';
import type { ApiResponse, AuthSession, AuthUser, UserRole } from '../types';
import { apiClient, clearAuthToken, setAuthToken } from './apiClient';
import { readJsonStorage, removeStorageKey, writeJsonStorage } from './storageHelper';

/**
 * Auth & role service scaffolded for future MERN JWT authentication.
 *
 * SECURITY NOTE:
 * In frontend-only mock mode (`ENV.USE_MOCK_DATA === true`), role switching
 * is strictly a UI preview helper. Real authentication, password hashing,
 * JWT signing, and store-owner authorization MUST be enforced by the backend.
 */

const AUTH_STORAGE_KEY = 'smartmart_auth_session_v1';

function buildMockUser(role: UserRole, storeId: string): AuthUser {
  const now = new Date().toISOString();
  if (role === 'store_owner') {
    return {
      id: 'user-demo-owner',
      _id: 'user-demo-owner',
      name: 'Demo Store Owner',
      email: 'owner@smartmart.local',
      role: 'store_owner',
      storeId,
      createdAt: now,
      updatedAt: now,
    };
  }

  return {
    id: 'user-demo-customer',
    _id: 'user-demo-customer',
    name: 'Demo Shopper',
    email: 'shopper@smartmart.local',
    role: 'customer',
    storeId,
    createdAt: now,
    updatedAt: now,
  };
}

export async function getSession(
  defaultStoreId: string = ENV.DEFAULT_STORE_ID,
): Promise<AuthSession> {
  if (!ENV.USE_MOCK_DATA) {
    const response = await apiClient.get<ApiResponse<AuthSession>>('/auth/me');
    if (response.data.token) {
      setAuthToken(response.data.token);
    }
    return response.data;
  }

  const saved = readJsonStorage<AuthSession>(AUTH_STORAGE_KEY);
  if (saved?.user) {
    return saved;
  }

  const initial: AuthSession = {
    user: buildMockUser('customer', defaultStoreId),
    token: null,
    isMock: true,
  };
  writeJsonStorage(AUTH_STORAGE_KEY, initial);
  return initial;
}

export async function switchDemoRole(
  role: UserRole,
  storeId: string = ENV.DEFAULT_STORE_ID,
): Promise<AuthSession> {
  if (!ENV.USE_MOCK_DATA) {
    throw new Error('Role switching is only available when USE_MOCK_DATA is enabled.');
  }

  const session: AuthSession = {
    user: buildMockUser(role, storeId),
    token: null,
    isMock: true,
  };
  writeJsonStorage(AUTH_STORAGE_KEY, session);
  return session;
}

export async function login(credentials: {
  email: string;
  password: string;
  storeId?: string;
}): Promise<AuthSession> {
  if (!ENV.USE_MOCK_DATA) {
    const response = await apiClient.post<ApiResponse<AuthSession>>(
      '/auth/login',
      credentials,
      { skipAuth: true },
    );
    if (response.data.token) {
      setAuthToken(response.data.token);
    }
    return response.data;
  }

  const inferredRole: UserRole = credentials.email.toLowerCase().includes('owner')
    ? 'store_owner'
    : 'customer';
  return switchDemoRole(inferredRole, credentials.storeId ?? ENV.DEFAULT_STORE_ID);
}

export async function logout(): Promise<void> {
  if (!ENV.USE_MOCK_DATA) {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      clearAuthToken();
    }
    return;
  }

  clearAuthToken();
  removeStorageKey(AUTH_STORAGE_KEY);
}

export const authService = {
  getSession,
  switchDemoRole,
  login,
  logout,
};
