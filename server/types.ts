export interface Env {
  ADMIN_USERNAME: string;
  ADMIN_PASSWORD: string;
  JWT_SECRET: string;
  TURNSTILE_SECRET_KEY: string;
  TURNSTILE_SITE_KEY: string;
  RESEND_API_KEY: string;
  /** Secret, YYYY-MM-DD: used only to compute the age shown on the site. */
  BIRTH_DATE?: string;
  CONTACT_TO_EMAIL: string;
  CONTACT_FROM_EMAIL: string;
  R2_PUBLIC_URL: string;
  DB: D1Database;
  /** Rate limit for the admin login (wrangler.toml [[ratelimits]]). */
  LOGIN_LIMITER?: RateLimit;
  UPLOADS: R2Bucket;
}
