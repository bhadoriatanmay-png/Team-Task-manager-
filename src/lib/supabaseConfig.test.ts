import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  isValidSupabaseUrl,
  isSupabaseConfigured,
  getSupabaseConfig,
  getSetupIssue,
} from './supabaseConfig';

const VALID_URL = 'https://abcdefghijklm.supabase.co';
const ANON_KEY = 'sb_publishable_test_key';
const SERVICE_ROLE_KEY = 'sb_secret_do_not_ship_this';

/** Put the environment in a known-good state, then override per test. */
function setEnv(url: string, key: string) {
  vi.stubEnv('VITE_SUPABASE_URL', url);
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', key);
  vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', '');
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('isValidSupabaseUrl', () => {
  it('accepts an https supabase.co project URL', () => {
    expect(isValidSupabaseUrl(VALID_URL)).toBe(true);
  });

  it('rejects plain http, since credentials would travel in the clear', () => {
    expect(isValidSupabaseUrl('http://abcdefghijklm.supabase.co')).toBe(false);
  });

  it('rejects hosts outside supabase.co', () => {
    expect(isValidSupabaseUrl('https://example.com')).toBe(false);
    expect(isValidSupabaseUrl('https://supabase.co.evil.test')).toBe(false);
  });

  it('rejects a key that has been pasted into the URL field', () => {
    expect(isValidSupabaseUrl('sb_publishable_abc123')).toBe(false);
    expect(isValidSupabaseUrl('https://sb_publishable_abc.supabase.co')).toBe(false);
  });

  it('rejects unparseable input rather than throwing', () => {
    expect(isValidSupabaseUrl('')).toBe(false);
    expect(isValidSupabaseUrl('not a url')).toBe(false);
  });
});

describe('getSupabaseConfig', () => {
  it('returns url and key when both are valid', () => {
    setEnv(VALID_URL, ANON_KEY);
    expect(getSupabaseConfig()).toEqual({ url: VALID_URL, key: ANON_KEY });
  });

  it('drops a service-role key so it can never reach the client', () => {
    setEnv(VALID_URL, SERVICE_ROLE_KEY);
    expect(getSupabaseConfig().key).toBe('');
  });

  it('drops an invalid url instead of passing it through', () => {
    setEnv('https://example.com', ANON_KEY);
    expect(getSupabaseConfig().url).toBe('');
  });

  it('trims surrounding whitespace from copy-pasted values', () => {
    setEnv(`  ${VALID_URL}  `, `  ${ANON_KEY}  `);
    expect(getSupabaseConfig()).toEqual({ url: VALID_URL, key: ANON_KEY });
  });
});

describe('isSupabaseConfigured', () => {
  it('is true only when url and key are both present and valid', () => {
    setEnv(VALID_URL, ANON_KEY);
    expect(isSupabaseConfigured()).toBe(true);
  });

  it('is false when the key is missing', () => {
    setEnv(VALID_URL, '');
    expect(isSupabaseConfigured()).toBe(false);
  });

  it('is false when the url is not a supabase project', () => {
    setEnv('https://example.com', ANON_KEY);
    expect(isSupabaseConfigured()).toBe(false);
  });

  it('is false when a service-role key was supplied', () => {
    setEnv(VALID_URL, SERVICE_ROLE_KEY);
    expect(isSupabaseConfigured()).toBe(false);
  });
});

describe('getSetupIssue', () => {
  it('reports no issue for a valid configuration', () => {
    setEnv(VALID_URL, ANON_KEY);
    expect(getSetupIssue()).toBeNull();
  });

  it('flags a service-role secret before anything else', () => {
    setEnv(VALID_URL, SERVICE_ROLE_KEY);
    expect(getSetupIssue()).toBe('secret-in-env');
  });

  it('flags a key pasted into the url variable', () => {
    setEnv('sb_publishable_abc123', ANON_KEY);
    expect(getSetupIssue()).toBe('url-is-key');
  });

  it('flags a missing key', () => {
    setEnv(VALID_URL, '');
    expect(getSetupIssue()).toBe('missing-key');
  });

  it('flags a missing url', () => {
    setEnv('', ANON_KEY);
    expect(getSetupIssue()).toBe('missing-url');
  });

  // Documents current behaviour: getSupabaseConfig() filters invalid URLs out before the
  // 'invalid-url' branch can be reached, so a bad host surfaces as 'missing-url'.
  // See "Known limitations" in ARCHITECTURE.md.
  it('reports a non-supabase host as missing rather than invalid', () => {
    setEnv('https://example.com', ANON_KEY);
    expect(getSetupIssue()).toBe('missing-url');
  });
});
