// src/services/apiClient.ts
import { ENV } from '@/config/env';

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${ENV.API_BASE_URL}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    throw new Error(`API Error (${res.status}) on ${path}`);
  }
  return res.json() as Promise<T>;
}