export interface Env {
  ALLOWED_ORIGINS: string;
  ADMIN_USERNAME: string;
  ADMIN_PASSWORD: string;
  JWT_SECRET: string;
  GOOGLE_SHEET_ID: string;
  GOOGLE_SERVICE_ACCOUNT_EMAIL: string;
  GOOGLE_PRIVATE_KEY: string;
  TURNSTILE_SECRET_KEY: string;
  TURNSTILE_SITE_KEY: string;
  RESEND_API_KEY: string;
  CONTACT_TO_EMAIL: string;
  R2_PUBLIC_URL: string;
  PROJECTS_CACHE: KVNamespace;
  UPLOADS: R2Bucket;
}
