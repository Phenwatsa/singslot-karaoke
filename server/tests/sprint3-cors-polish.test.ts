import { describe, it, expect, afterEach } from '@jest/globals';
import fs from 'fs';
import path from 'path';
import request from 'supertest';
import { app } from '../src/app';

describe('Sprint 3 Slice F-14: CORS Hardening & Configuration Hygiene (TEST-14-POLISH, AC-14-POLISH, TD-01 / DEF-SS-04 (4B))', () => {
  const originalCorsOrigin = process.env.CORS_ORIGIN;
  const originalCorsOrigins = process.env.CORS_ORIGINS;

  afterEach(() => {
    if (originalCorsOrigin === undefined) {
      delete process.env.CORS_ORIGIN;
    } else {
      process.env.CORS_ORIGIN = originalCorsOrigin;
    }
    if (originalCorsOrigins === undefined) {
      delete process.env.CORS_ORIGINS;
    } else {
      process.env.CORS_ORIGINS = originalCorsOrigins;
    }
  });

  it('TEST-14-POLISH: allows configured Origin and emits exact Access-Control-Allow-Origin (never wildcard *)', async () => {
    process.env.CORS_ORIGIN = 'https://app.singslot.example, http://localhost:5173';

    const res = await request(app)
      .get('/api/health')
      .set('Origin', 'https://app.singslot.example');

    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBe('https://app.singslot.example');
    expect(res.headers['access-control-allow-origin']).not.toBe('*');
  });

  it('TEST-14-POLISH: supports CORS_ORIGINS alias and rejects disallowed Origin with 403 CORS_ORIGIN_NOT_ALLOWED', async () => {
    delete process.env.CORS_ORIGIN;
    process.env.CORS_ORIGINS = 'https://allowed.singslot.example';

    const allowedRes = await request(app)
      .get('/api/health')
      .set('Origin', 'https://allowed.singslot.example');
    expect(allowedRes.status).toBe(200);
    expect(allowedRes.headers['access-control-allow-origin']).toBe('https://allowed.singslot.example');

    const blockedRes = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil-untrusted.example');
    expect(blockedRes.status).toBe(403);
    expect(blockedRes.body.success).toBe(false);
    expect(blockedRes.body.error.code).toBe('CORS_ORIGIN_NOT_ALLOWED');
    expect(blockedRes.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('TEST-14-POLISH: rejects preflight OPTIONS from disallowed Origin and never allows wildcard * in env', async () => {
    process.env.CORS_ORIGIN = '*, https://trusted.singslot.example';

    const blockedPreflight = await request(app)
      .options('/api/rooms')
      .set('Origin', 'https://attacker.example')
      .set('Access-Control-Request-Method', 'POST');

    expect(blockedPreflight.status).toBe(403);
    expect(blockedPreflight.headers['access-control-allow-origin']).toBeUndefined();

    const allowedPreflight = await request(app)
      .options('/api/rooms')
      .set('Origin', 'https://trusted.singslot.example')
      .set('Access-Control-Request-Method', 'POST');

    expect([200, 204]).toContain(allowedPreflight.status);
    expect(allowedPreflight.headers['access-control-allow-origin']).toBe('https://trusted.singslot.example');
  });

  it('TEST-14-POLISH: permits same-origin / non-browser requests without Origin header', async () => {
    process.env.CORS_ORIGIN = 'https://trusted.singslot.example';

    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('TEST-14-POLISH: permits explicit same-origin requests matching request host & protocol while rejecting mismatched origins', async () => {
    process.env.CORS_ORIGIN = 'https://other-allowed.singslot.example';

    const sameOriginRes = await request(app)
      .get('/api/health')
      .set('Host', 'singslot-demo.a.run.app')
      .set('X-Forwarded-Proto', 'https')
      .set('Origin', 'https://singslot-demo.a.run.app');

    expect(sameOriginRes.status).toBe(200);
    expect(sameOriginRes.headers['access-control-allow-origin']).toBe('https://singslot-demo.a.run.app');
    expect(sameOriginRes.headers['access-control-allow-origin']).not.toBe('*');

    const crossOriginRes = await request(app)
      .get('/api/health')
      .set('Host', 'singslot-demo.a.run.app')
      .set('X-Forwarded-Proto', 'https')
      .set('Origin', 'https://spoofed-origin.example');

    expect(crossOriginRes.status).toBe(403);
    expect(crossOriginRes.body.error.code).toBe('CORS_ORIGIN_NOT_ALLOWED');
    expect(crossOriginRes.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('TEST-14-POLISH: documents CORS_ORIGIN in root .env.example, server/.env.example, and docker-compose.yml', () => {
    const repoRoot = path.resolve(__dirname, '../..');
    const rootEnv = fs.readFileSync(path.join(repoRoot, '.env.example'), 'utf8');
    const serverEnv = fs.readFileSync(path.join(repoRoot, 'server/.env.example'), 'utf8');
    const dockerCompose = fs.readFileSync(path.join(repoRoot, 'docker-compose.yml'), 'utf8');

    expect(rootEnv).toMatch(/^CORS_ORIGIN=/m);
    expect(serverEnv).toMatch(/^CORS_ORIGIN=/m);
    expect(dockerCompose).toMatch(/CORS_ORIGIN/);
  });
});
