import 'server-only';
import { cookies, headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';
import { toApiError } from './api-error';
import type { Admin, Me, PageMeta, Permission } from './types';

const API_URL = process.env.API_URL ?? 'http://localhost:5000';

async function request(path: string, init?: RequestInit): Promise<Response> {
  const forwardedFor = (await headers()).get('x-forwarded-for');
  return fetch(`${API_URL}/api/v1${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      ...init?.headers,
      cookie: (await cookies()).toString(),
      // Without this, the API would rate limit all visitors as one address.
      ...(forwardedFor && { 'x-forwarded-for': forwardedFor }),
    },
  });
}

async function read<T>(path: string, loginPage: string): Promise<{ data: T; meta?: PageMeta }> {
  const res = await request(path);
  if (res.status === 401) redirect(loginPage);
  if (res.status === 404) notFound();
  if (!res.ok) throw await toApiError(res);
  return res.json();
}

/** Reads from the API as the signed-in person. Sends them to login when the session has ended. */
export const apiGet = <T>(path: string) => read<T>(path, '/login');

/** Reads from the API as the signed-in Super Admin. */
export const adminGet = <T>(path: string) => read<T>(`/admin${path}`, '/admin/login');

/** A public lookup that sends a secret in the body instead of the URL. */
export async function apiLookup<T>(path: string, body: object): Promise<T | undefined> {
  const res = await request(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: process.env.APP_URL ?? 'http://localhost:3000' },
    body: JSON.stringify(body),
  });
  if (res.status === 404 || res.status === 400) return undefined;
  if (!res.ok) throw await toApiError(res);
  return (await res.json()).data;
}

/** Open to visitors. A page for visitors must work while the API is down, so this gives null instead of failing. */
export async function publicGet<T>(path: string): Promise<T | null> {
  try {
    const res = await request(path);
    return res.ok ? (await res.json()).data : null;
  } catch {
    return null;
  }
}

export const getMe = cache(async (): Promise<Me> => (await apiGet<Me>('/auth/me')).data);

export const getAdmin = cache(async (): Promise<Admin> => (await adminGet<Admin>('/auth/me')).data);

export async function isSignedIn(path: '/auth/me' | '/admin/auth/me' = '/auth/me'): Promise<boolean> {
  return (await request(path)).ok;
}

export const allows = (me: Me, permission: Permission): boolean => me.permissions.includes(permission);
