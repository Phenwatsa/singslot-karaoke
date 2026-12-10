import { Request } from 'express';
import { CorsOptions, CorsOptionsDelegate } from 'cors';

const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://localhost:8080'
];

/**
 * Parses comma-separated allowed origins from CORS_ORIGIN or CORS_ORIGINS.
 * Strips trailing slashes and explicitly ignores wildcard '*' to prevent
 * permissive CORS misconfiguration (DEF-SS-04 (4B) / TD-01).
 */
export const getAllowedCorsOrigins = (): string[] => {
  const raw = process.env.CORS_ORIGIN || process.env.CORS_ORIGINS || '';
  const parsed = raw
    .split(',')
    .map((entry) => entry.trim().replace(/\/+$/, ''))
    .filter((entry) => entry.length > 0 && entry !== '*');

  return parsed.length > 0 ? parsed : DEFAULT_ALLOWED_ORIGINS;
};

/**
 * Determines whether the incoming Origin matches the server's own host (true same-origin POST/PATCH/DELETE).
 * Ensures single-origin Cloud Run and local container deployments never block their own SPA requests.
 */
const isSameOriginRequest = (req: Request, normalizedOrigin: string): boolean => {
  const host = req.get('host');
  if (!host) return false;

  const forwardedProto = req.headers['x-forwarded-proto'];
  const proto =
    typeof forwardedProto === 'string' && forwardedProto.length > 0
      ? forwardedProto.split(',')[0].trim()
      : req.protocol || 'http';

  return normalizedOrigin === `${proto}://${host}`;
};

/**
 * Dynamic origin-restricted CORS policy (AC-14-POLISH, TD-01).
 * - Permits non-browser / probe requests without an Origin header.
 * - Permits true same-origin requests (matching server host).
 * - Permits cross-origin requests whose Origin matches the configured allowlist, emitting that exact Origin (never '*').
 * - Rejects disallowed Origins with HTTP 403 CORS_ORIGIN_NOT_ALLOWED.
 */
export const corsOptionsDelegate: CorsOptionsDelegate<Request> = (req, callback) => {
  const originHeader = req.headers.origin;

  if (!originHeader) {
    const options: CorsOptions = { origin: false, credentials: true };
    callback(null, options);
    return;
  }

  const normalizedOrigin = originHeader.trim().replace(/\/+$/, '');
  const allowedOrigins = getAllowedCorsOrigins();

  if (isSameOriginRequest(req, normalizedOrigin) || allowedOrigins.includes(normalizedOrigin)) {
    const options: CorsOptions = { origin: true, credentials: true };
    callback(null, options);
    return;
  }

  const err = Object.assign(new Error('Origin is not allowed by CORS policy.'), {
    status: 403,
    code: 'CORS_ORIGIN_NOT_ALLOWED'
  });
  callback(err, { origin: false });
};
