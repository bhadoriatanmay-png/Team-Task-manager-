import { useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { getSetupIssue, isValidSupabaseUrl, saveSupabaseUrl } from '../lib/supabaseConfig';
import migrationSql from '../../supabase/migrations/20260515071248_create_initial_schema.sql?raw';
import { CheckSquare, Copy, Moon, Sun } from 'lucide-react';

const issueMessages: Record<string, string> = {
  'missing-url':
    'Project URL not loaded. If it is already in .env, stop the dev server (Ctrl+C) and run npm run dev again. Otherwise paste it below.',
  'missing-key': 'Publishable key missing in .env (VITE_SUPABASE_ANON_KEY).',
  'invalid-url': 'Project URL invalid. It must look like https://abcdefgh.supabase.co',
  'url-is-key': 'VITE_SUPABASE_URL has an API key, not a URL. Fix .env or save URL below.',
  'secret-in-env':
    'VITE_SUPABASE_ANON_KEY has a secret key. Use sb_publishable_... only, never sb_secret_...',
};

export default function SupabaseSetup() {
  const { dark, toggle } = useTheme();
  const issue = getSetupIssue();
  const envKey = (
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
  )?.trim();
  const hasPublishableKey = Boolean(envKey && envKey.startsWith('sb_publishable'));
  const envUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
  const needsDevServerRestart = hasPublishableKey && issue === 'missing-url';

  const [projectUrl, setProjectUrl] = useState(() => envUrl);
  const [copied, setCopied] = useState(false);

  const handleSaveUrl = () => {
    const trimmed = projectUrl.trim();
    if (!isValidSupabaseUrl(trimmed)) return;
    saveSupabaseUrl(trimmed);
    window.location.reload();
  };

  const handleCopySql = async () => {
    await navigator.clipboard.writeText(migrationSql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const urlValid = isValidSupabaseUrl(projectUrl.trim());

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 flex flex-col">
      <nav className="border-b border-gray-200 dark:border-gray-800 px-4 h-16 flex items-center justify-between max-w-2xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <CheckSquare className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900 dark:text-white">TaskFlow</span>
        </div>
        <button
          type="button"
          onClick={toggle}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          aria-label="Toggle theme"
        >
          {dark ? <Sun className="w-5 h-5 text-gray-400" /> : <Moon className="w-5 h-5 text-gray-600" />}
        </button>
      </nav>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-xl w-full rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 p-8 shadow-sm space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Supabase setup</h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Publishable key is in <code className="bg-gray-200 dark:bg-gray-800 px-1 rounded">.env</code>.
              Add your project URL and run the database migration.
            </p>
          </div>

          {needsDevServerRestart && (
            <p className="text-sm text-blue-800 dark:text-blue-200 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
              <strong>.env</strong> already has your URL and key. Restart the dev server: press{' '}
              <strong>Ctrl+C</strong> in the terminal, then run <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">npm run dev</code>.
            </p>
          )}

          {issue && !needsDevServerRestart && (
            <p className="text-sm text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
              {issueMessages[issue]}
            </p>
          )}

          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-900 dark:text-white">1. Publishable key</p>
            <p
              className={`text-sm ${hasPublishableKey ? 'text-green-700 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}
            >
              {hasPublishableKey ? 'Configured in .env' : 'Missing — add VITE_SUPABASE_ANON_KEY to .env'}
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="project-url" className="text-sm font-medium text-gray-900 dark:text-white block">
              2. Project URL
            </label>
            <input
              id="project-url"
              type="url"
              placeholder="https://your-project-id.supabase.co"
              value={projectUrl}
              onChange={(e) => setProjectUrl(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white text-sm"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Dashboard → your project → <strong>Connect</strong> → copy Project URL
            </p>
            <button
              type="button"
              onClick={handleSaveUrl}
              disabled={!urlValid}
              className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Save URL & continue
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-900 dark:text-white">3. Database migration</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Supabase → SQL Editor → New query → paste → Run
            </p>
            <button
              type="button"
              onClick={handleCopySql}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <Copy className="w-4 h-4" />
              {copied ? 'Copied!' : 'Copy migration SQL'}
            </button>
          </div>

          <div className="text-xs text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-800 pt-4">
            <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">Permanent .env (optional)</p>
            <pre className="bg-gray-900 text-gray-100 p-3 rounded-lg overflow-x-auto">
{`VITE_SUPABASE_URL=https://your-id.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...`}
            </pre>
            <p className="mt-2">Never put <code className="bg-gray-200 dark:bg-gray-800 px-1 rounded">sb_secret_</code> in the frontend.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
