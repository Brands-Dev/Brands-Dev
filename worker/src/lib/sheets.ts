import { SignJWT, importPKCS8 } from 'jose';
import type { Env } from '../types';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SHEETS_API = 'https://sheets.googleapis.com/v4/spreadsheets';

let cachedToken: { value: string; expiresAt: number } | null = null;

export function sheetsConfigured(env: Env): boolean {
  return !!(env.GOOGLE_SERVICE_ACCOUNT_EMAIL && env.GOOGLE_PRIVATE_KEY && env.GOOGLE_SHEET_ID);
}

async function getAccessToken(env: Env): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && cachedToken.expiresAt > now + 30) {
    return cachedToken.value;
  }

  const privateKey = await importPKCS8(env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'), 'RS256');

  const jwt = await new SignJWT({ scope: 'https://www.googleapis.com/auth/spreadsheets' })
    .setProtectedHeader({ alg: 'RS256' })
    .setIssuer(env.GOOGLE_SERVICE_ACCOUNT_EMAIL)
    .setAudience(TOKEN_URL)
    .setIssuedAt(now)
    .setExpirationTime(now + 3600)
    .sign(privateKey);

  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });

  if (!response.ok) {
    throw new Error(`Google auth failed: ${response.status} ${await response.text()}`);
  }

  const data = await response.json<{ access_token: string; expires_in: number }>();
  cachedToken = { value: data.access_token, expiresAt: now + data.expires_in };
  return data.access_token;
}

export async function readRange(env: Env, range: string): Promise<string[][]> {
  const token = await getAccessToken(env);
  const url = `${SHEETS_API}/${env.GOOGLE_SHEET_ID}/values/${encodeURIComponent(range)}`;
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });

  if (!response.ok) {
    throw new Error(`Sheets read failed: ${response.status} ${await response.text()}`);
  }

  const data = await response.json<{ values?: string[][] }>();
  return data.values ?? [];
}

export async function appendRow(env: Env, range: string, row: unknown[]): Promise<void> {
  const token = await getAccessToken(env);
  const url = `${SHEETS_API}/${env.GOOGLE_SHEET_ID}/values/${encodeURIComponent(range)}:append?valueInputOption=RAW`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ values: [row] }),
  });

  if (!response.ok) {
    throw new Error(`Sheets append failed: ${response.status} ${await response.text()}`);
  }
}

export async function updateRow(env: Env, range: string, row: unknown[]): Promise<void> {
  const token = await getAccessToken(env);
  const url = `${SHEETS_API}/${env.GOOGLE_SHEET_ID}/values/${encodeURIComponent(range)}?valueInputOption=RAW`;
  const response = await fetch(url, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ values: [row] }),
  });

  if (!response.ok) {
    throw new Error(`Sheets update failed: ${response.status} ${await response.text()}`);
  }
}

/** Deletes one row (1-based, as shown in the Sheets UI) of the named tab. */
export async function deleteRow(env: Env, tabName: string, rowNumber: number): Promise<void> {
  const token = await getAccessToken(env);
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  // Row deletion needs the tab's numeric sheetId, not its name.
  const metaResponse = await fetch(
    `${SHEETS_API}/${env.GOOGLE_SHEET_ID}?fields=sheets.properties(sheetId,title)`,
    { headers },
  );
  if (!metaResponse.ok) {
    throw new Error(`Sheets metadata failed: ${metaResponse.status} ${await metaResponse.text()}`);
  }
  const meta = await metaResponse.json<{ sheets: { properties: { sheetId: number; title: string } }[] }>();
  const sheetId = meta.sheets.find((s) => s.properties.title === tabName)?.properties.sheetId;
  if (sheetId === undefined) throw new Error(`Sheet tab "${tabName}" not found`);

  const response = await fetch(`${SHEETS_API}/${env.GOOGLE_SHEET_ID}:batchUpdate`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      requests: [
        {
          deleteDimension: {
            range: { sheetId, dimension: 'ROWS', startIndex: rowNumber - 1, endIndex: rowNumber },
          },
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Sheets delete failed: ${response.status} ${await response.text()}`);
  }
}
