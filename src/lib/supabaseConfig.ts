const STORAGE_URL_KEY = 'taskflow.supabase.url';

export function getSupabaseConfig() {
  const envUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
  const envKey = (
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
  )?.trim() ?? '';

  const url =
    (envUrl && isValidSupabaseUrl(envUrl) ? envUrl : '') ||
    (import.meta.env.DEV ? localStorage.getItem(STORAGE_URL_KEY)?.trim() ?? '' : '');
  const key = envKey.startsWith('sb_secret') ? '' : envKey;

  return { url, key };
}

export function isValidSupabaseUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname.endsWith('.supabase.co') &&
      !parsed.hostname.startsWith('sb_')
    );
  } catch {
    return false;
  }
}

export function isSupabaseConfigured(): boolean {
  const { url, key } = getSupabaseConfig();
  return Boolean(url && key && isValidSupabaseUrl(url));
}

export function saveSupabaseUrl(url: string): void {
  localStorage.setItem(STORAGE_URL_KEY, url.trim());
}

export type SetupIssue =
  | 'missing-url'
  | 'missing-key'
  | 'invalid-url'
  | 'url-is-key'
  | 'secret-in-env';

export function getSetupIssue(): SetupIssue | null {
  const envUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
  const envKey = (
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
  )?.trim() ?? '';

  if (envKey.startsWith('sb_secret')) return 'secret-in-env';
  if (envUrl.startsWith('sb_')) return 'url-is-key';
  if (!envKey && !getSupabaseConfig().key) return 'missing-key';

  const { url } = getSupabaseConfig();
  if (!url) return 'missing-url';
  if (!isValidSupabaseUrl(url)) return 'invalid-url';

  return null;
}
