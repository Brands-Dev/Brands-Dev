import type { Env } from '../types';

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export async function verifyTurnstile(env: Env, token: string, ip?: string): Promise<boolean> {
  if (!token) return false;

  const body = new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token });
  if (ip) body.set('remoteip', ip);

  const response = await fetch(VERIFY_URL, { method: 'POST', body });
  const data = await response.json<{ success: boolean }>();
  return data.success;
}
