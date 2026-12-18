import 'server-only';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { toApiError } from './api-error';
import type { Me, PageMeta, Permission } from './types';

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

/** Reads from the API as the signed-in person. Sends them to login when the session has ended. */
export async function apiGet<T>(path: string): Promise<{ data: T; meta?: PageMeta }> {
  const res = await request(path);
  if (res.status === 401) redirect('/login');
  if (!res.ok) throw await toApiError(res);
  return res.json();
}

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

export const getMe = cache(async (): Promise<Me> => (await apiGet<Me>('/auth/me')).data);

export async function isSignedIn(): Promise<boolean> {
  return (await request('/auth/me')).ok;
}

export const allows = (me: Me, permission: Permission): boolean => me.permissions.includes(permission);
