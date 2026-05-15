import { useEffect, useRef, useState } from 'react';

const SIGNUP_COOLDOWN_KEY = 'taskflow.signup.cooldownUntil';
const COOLDOWN_MS = 15 * 60 * 1000;
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../contexts/ToastContext';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import { CheckSquare, Moon, Sun } from 'lucide-react';

export default function SignupPage() {
  const { signUp } = useAuth();
  const { dark, toggle } = useTheme();
  const { addToast } = useToast();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('member');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const submittingRef = useRef(false);

  useEffect(() => {
    const updateCooldown = () => {
      const until = Number(sessionStorage.getItem(SIGNUP_COOLDOWN_KEY) || 0);
      const remaining = Math.ceil((until - Date.now()) / 1000);
      setCooldownSeconds(remaining > 0 ? remaining : 0);
    };
    updateCooldown();
    const id = window.setInterval(updateCooldown, 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current || loading || cooldownSeconds > 0) return;

    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    const { error, needsEmailConfirmation } = await signUp(email, password, fullName, role);
    if (error) {
      const isRateLimited =
        error.message.toLowerCase().includes('too many') ||
        error.message.toLowerCase().includes('wait');
      if (isRateLimited) {
        sessionStorage.setItem(SIGNUP_COOLDOWN_KEY, String(Date.now() + COOLDOWN_MS));
        setCooldownSeconds(Math.ceil(COOLDOWN_MS / 1000));
      }
      setError(
        error.message === 'User already registered'
          ? 'An account with this email already exists — try Sign in instead.'
          : error.message,
      );
      setLoading(false);
      submittingRef.current = false;
      return;
    }
    submittingRef.current = false;
    if (needsEmailConfirmation) {
      addToast('Check your email to confirm your account, then sign in.', 'success');
      window.location.hash = '#/login';
      return;
    }
    addToast('Account created! You are now signed in.', 'success');
    window.location.hash = '#/dashboard';
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-cyan-500 to-blue-600 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-20 w-64 h-64 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-20 w-96 h-96 bg-white rounded-full blur-3xl" />
        </div>
        <div className="relative text-center max-w-md">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-8 backdrop-blur-sm">
            <CheckSquare className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">Join TaskFlow</h1>
          <p className="text-lg text-blue-100 leading-relaxed">
            Create your account and start organizing your team's work with powerful project management tools.
          </p>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white dark:bg-gray-950">
        <div className="w-full max-w-md">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2 lg:hidden">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <CheckSquare className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white">TaskFlow</span>
            </div>
            <button onClick={toggle} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              {dark ? <Sun className="w-5 h-5 text-gray-400" /> : <Moon className="w-5 h-5 text-gray-600" />}
            </button>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Create account</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
            Get started with your free TaskFlow account
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              placeholder="John Doe"
              required
            />
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              required
            />
            <Select
              label="Role"
              value={role}
              onChange={e => setRole(e.target.value)}
              options={[
                { value: 'member', label: 'Member' },
                { value: 'admin', label: 'Admin' },
              ]}
            />
            {error && (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/30 text-sm text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800">
                {error}
              </div>
            )}
            <Button
              type="submit"
              loading={loading}
              disabled={cooldownSeconds > 0}
              className="w-full"
            >
              {cooldownSeconds > 0
                ? `Try again in ${Math.floor(cooldownSeconds / 60)}:${String(cooldownSeconds % 60).padStart(2, '0')}`
                : 'Create account'}
            </Button>
            {cooldownSeconds > 0 && (
              <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                Supabase blocked too many signup tries. Wait, or use{' '}
                <a href="#/login" className="text-blue-600 hover:underline">
                  Sign in
                </a>{' '}
                if you already signed up.
              </p>
            )}
          </form>

          <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            Already have an account?{' '}
            <a href="#/login" className="text-blue-600 hover:text-blue-700 font-medium">
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
