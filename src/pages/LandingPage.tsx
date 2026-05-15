import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import {
  Users, CheckSquare, Shield, Moon, Sun,
  ArrowRight, BarChart3, Kanban, Search, Bell, Zap, Star
} from 'lucide-react';

export default function LandingPage() {
  const { user } = useAuth();
  const { dark, toggle } = useTheme();

  const features = [
    { icon: <Kanban className="w-6 h-6" />, title: 'Kanban Board', desc: 'Drag tasks between Todo, In Progress, and Completed columns with real-time updates.' },
    { icon: <Shield className="w-6 h-6" />, title: 'Role-Based Access', desc: 'Admins manage projects and tasks. Members update their assigned tasks only.' },
    { icon: <BarChart3 className="w-6 h-6" />, title: 'Analytics Dashboard', desc: 'Track project progress, overdue tasks, and team productivity at a glance.' },
    { icon: <Users className="w-6 h-6" />, title: 'Team Collaboration', desc: 'Assign members to projects, delegate tasks, and monitor activity logs.' },
    { icon: <Search className="w-6 h-6" />, title: 'Search & Filter', desc: 'Find tasks by priority, status, assignee, or project instantly.' },
    { icon: <Bell className="w-6 h-6" />, title: 'Smart Notifications', desc: 'Stay informed with toast alerts for task updates and deadlines.' },
  ];

  const stats = [
    { value: '10K+', label: 'Tasks Completed' },
    { value: '500+', label: 'Teams Active' },
    { value: '99.9%', label: 'Uptime' },
    { value: '4.9', label: 'User Rating' },
  ];

  const testimonials = [
    { name: 'Sarah Chen', role: 'Engineering Lead', text: 'TaskFlow transformed how our team manages sprints. The Kanban board is intuitive and the analytics are invaluable.', avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=100' },
    { name: 'Marcus Johnson', role: 'Product Manager', text: 'Finally a task manager that balances power with simplicity. Our team adopted it in a day.', avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=100' },
    { name: 'Aisha Patel', role: 'Design Director', text: 'The clean interface and dark mode make late-night project reviews a pleasure. Highly recommend.', avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=100' },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-950/80 backdrop-blur-lg border-b border-gray-200/50 dark:border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <CheckSquare className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900 dark:text-white">TaskFlow</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={toggle} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              {dark ? <Sun className="w-5 h-5 text-gray-400" /> : <Moon className="w-5 h-5 text-gray-600" />}
            </button>
            {user ? (
              <a href="#/dashboard" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                Dashboard
              </a>
            ) : (
              <div className="flex items-center gap-2">
                <a href="#/login" className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                  Log in
                </a>
                <a href="#/signup" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                  Get Started
                </a>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 text-sm font-medium mb-6">
            <Zap className="w-4 h-4" /> Now with real-time collaboration
          </div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white tracking-tight leading-[1.1] mb-6">
            Manage tasks<br />
            <span className="text-blue-600">like a team.</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-8 leading-relaxed">
            TaskFlow brings clarity to chaos. Organize projects, assign tasks, track progress, and ship on time -- all in one beautiful workspace.
          </p>
          <div className="flex items-center justify-center gap-4">
            <a
              href={user ? '#/dashboard' : '#/signup'}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl text-base font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40"
            >
              Start for free <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={user ? '#/dashboard' : '#/login'}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-xl text-base font-semibold hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
            >
              See it in action
            </a>
          </div>
          {/* Hero visual */}
          <div className="mt-16 relative max-w-5xl mx-auto">
            <div className="absolute -inset-4 bg-gradient-to-r from-blue-600/20 via-cyan-500/20 to-emerald-500/20 rounded-2xl blur-3xl" />
            <div className="relative bg-gray-900 rounded-2xl shadow-2xl p-6 border border-gray-800">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                {['To Do', 'In Progress', 'Completed'].map((col, i) => (
                  <div key={col} className="space-y-3">
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`w-2 h-2 rounded-full ${['bg-gray-400', 'bg-blue-500', 'bg-emerald-500'][i]}`} />
                      <span className="text-sm font-medium text-gray-400">{col}</span>
                      <span className="text-xs text-gray-600 bg-gray-800 px-1.5 py-0.5 rounded">{[2, 1, 3][i]}</span>
                    </div>
                    {[0, 1].slice(0, i === 1 ? 1 : 2).map(j => (
                      <div key={j} className="bg-gray-800 rounded-lg p-3 border border-gray-700/50">
                        <div className="h-3 bg-gray-700 rounded w-3/4 mb-2" />
                        <div className="h-2 bg-gray-700/50 rounded w-1/2" />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-gray-50 dark:bg-gray-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Everything your team needs
            </h2>
            <p className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              Powerful features designed for modern teams who want to move fast without breaking things.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(f => (
              <div key={f.title} className="p-6 bg-white dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700/50 hover:shadow-lg hover:border-blue-200 dark:hover:border-blue-800 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4 group-hover:scale-110 transition-transform">
                  {f.icon}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map(s => (
              <div key={s.label} className="text-center">
                <div className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-2">{s.value}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 bg-gray-50 dark:bg-gray-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Loved by teams everywhere
            </h2>
            <p className="text-lg text-gray-500 dark:text-gray-400">
              See what our users have to say about TaskFlow.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map(t => (
              <div key={t.name} className="p-6 bg-white dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700/50">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-4">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">{t.name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="p-12 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-2xl shadow-2xl shadow-blue-600/25">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Ready to streamline your workflow?
            </h2>
            <p className="text-lg text-blue-100 mb-8 max-w-xl mx-auto">
              Join thousands of teams already using TaskFlow to deliver projects on time.
            </p>
            <a
              href={user ? '#/dashboard' : '#/signup'}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-blue-600 rounded-xl text-base font-semibold hover:bg-blue-50 transition-all shadow-lg"
            >
              Get started free <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
                <CheckSquare className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold text-gray-900 dark:text-white">TaskFlow</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
              <a href="#" className="hover:text-gray-700 dark:hover:text-gray-200 transition-colors">Privacy</a>
              <a href="#" className="hover:text-gray-700 dark:hover:text-gray-200 transition-colors">Terms</a>
              <a href="#" className="hover:text-gray-700 dark:hover:text-gray-200 transition-colors">Contact</a>
            </div>
            <p className="text-sm text-gray-400 dark:text-gray-500">&copy; 2026 TaskFlow. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
