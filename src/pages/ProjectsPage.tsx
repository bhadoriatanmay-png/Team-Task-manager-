import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import type { Project, Profile } from '../types';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import TextArea from '../components/ui/TextArea';
import Modal from '../components/ui/Modal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import Pagination from '../components/ui/Pagination';
import { FolderKanban, Plus, Users, ListTodo, Trash2, UserPlus, X } from 'lucide-react';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#F97316'];

export default function ProjectsPage() {
  const { user, profile } = useAuth();
  const { addToast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showMembers, setShowMembers] = useState<string | null>(null);
  const [members, setMembers] = useState<Profile[]>([]);
  const [allProfiles, setAllProfiles] = useState<Profile[]>([]);
  const [page, setPage] = useState(1);
  const perPage = 6;

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [formLoading, setFormLoading] = useState(false);

  const fetchProjects = async () => {
    if (!user) return;
    setLoading(true);
    const { data: memberships } = await supabase
      .from('project_members')
      .select('project_id')
      .eq('user_id', user.id);

    const projectIds = memberships?.map(m => m.project_id) || [];
    if (projectIds.length === 0) {
      setProjects([]);
      setLoading(false);
      return;
    }

    const { data } = await supabase
      .from('projects')
      .select('*')
      .in('id', projectIds)
      .order('created_at', { ascending: false });

    // Get task counts
    if (data) {
      const withCounts = await Promise.all(data.map(async p => {
        const { count } = await supabase
          .from('tasks')
          .select('*', { count: 'exact', head: true })
          .eq('project_id', p.id);
        const { count: memberCount } = await supabase
          .from('project_members')
          .select('*', { count: 'exact', head: true })
          .eq('project_id', p.id);
        return { ...p, task_count: count || 0, member_count: memberCount || 0 };
      }));
      setProjects(withCounts);
    }
    setLoading(false);
  };

  const fetchMembers = async (projectId: string) => {
    const { data } = await supabase
      .from('project_members')
      .select('*, profile:profiles(*)')
      .eq('project_id', projectId);
    setMembers((data?.map(d => d.profile as Profile) || []) as Profile[]);
  };

  const fetchAllProfiles = async () => {
    const { data } = await supabase.from('profiles').select('*');
    setAllProfiles(data || []);
  };

  useEffect(() => {
    fetchProjects();
    fetchAllProfiles();
  }, [user]);

  const handleCreate = async () => {
    if (!name.trim() || !user) return;
    setFormLoading(true);
    const { data: project, error } = await supabase
      .from('projects')
      .insert({ name: name.trim(), description, color, created_by: user.id })
      .select()
      .single();

    if (error) {
      addToast('Failed to create project', 'error');
    } else if (project) {
      // Add creator as project member
      await supabase.from('project_members').insert({ project_id: project.id, user_id: user.id });
      addToast('Project created!', 'success');
      setShowCreate(false);
      setName('');
      setDescription('');
      setColor(COLORS[0]);
      fetchProjects();
    }
    setFormLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this project and all its tasks?')) return;
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) addToast('Failed to delete project', 'error');
    else {
      addToast('Project deleted', 'success');
      fetchProjects();
    }
  };

  const handleAddMember = async (projectId: string, userId: string) => {
    const { error } = await supabase.from('project_members').insert({ project_id: projectId, user_id: userId });
    if (error) addToast('Failed to add member', 'error');
    else {
      addToast('Member added!', 'success');
      fetchMembers(projectId);
      fetchProjects();
    }
  };

  const handleRemoveMember = async (projectId: string, userId: string) => {
    const { error } = await supabase.from('project_members').delete().eq('project_id', projectId).eq('user_id', userId);
    if (error) addToast('Failed to remove member', 'error');
    else {
      addToast('Member removed', 'success');
      fetchMembers(projectId);
      fetchProjects();
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  const totalPages = Math.ceil(projects.length / perPage);
  const paginatedProjects = projects.slice((page - 1) * perPage, page * perPage);
  const isAdmin = profile?.role === 'admin';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Projects</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        {isAdmin && (
          <Button onClick={() => setShowCreate(true)}>
            <Plus className="w-4 h-4" /> New Project
          </Button>
        )}
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="w-8 h-8" />}
          title="No projects yet"
          description={isAdmin ? 'Create your first project to start organizing tasks' : 'Ask an admin to add you to a project'}
          action={isAdmin ? <Button onClick={() => setShowCreate(true)}><Plus className="w-4 h-4" /> Create Project</Button> : undefined}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedProjects.map(p => (
            <div key={p.id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 hover:shadow-md transition-all group">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: p.color + '20' }}>
                    <FolderKanban className="w-5 h-5" style={{ color: p.color }} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{p.name}</h3>
                    {p.description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1">{p.description}</p>}
                  </div>
                </div>
                {isAdmin && p.created_by === user?.id && (
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => { setShowMembers(p.id); fetchMembers(p.id); }} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                      <Users className="w-4 h-4 text-gray-400" />
                    </button>
                    <button onClick={() => handleDelete(p.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors">
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-4 mt-4 text-xs text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-1"><ListTodo className="w-3.5 h-3.5" /> {p.task_count || 0} tasks</span>
                <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {p.member_count || 0} members</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {/* Create project modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New Project">
        <div className="space-y-4">
          <Input label="Project Name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Website Redesign" />
          <TextArea label="Description" value={description} onChange={e => setDescription(e.target.value)} placeholder="Brief description of the project" />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Color</label>
            <div className="flex gap-2">
              {COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-lg transition-transform ${color === c ? 'scale-110 ring-2 ring-offset-2 ring-gray-400 dark:ring-gray-600 dark:ring-offset-gray-800' : 'hover:scale-105'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleCreate} loading={formLoading}>Create Project</Button>
          </div>
        </div>
      </Modal>

      {/* Members modal */}
      <Modal open={!!showMembers} onClose={() => setShowMembers(null)} title="Project Members" size="lg">
        <div className="space-y-4">
          <div className="space-y-2">
            {members.map(m => (
              <div key={m.id} className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-gray-800">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-sm font-semibold text-blue-600 dark:text-blue-400">
                    {m.full_name?.charAt(0)?.toUpperCase() || '?'}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">{m.full_name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 capitalize">{m.role}</div>
                  </div>
                </div>
                {isAdmin && m.id !== user?.id && (
                  <button onClick={() => handleRemoveMember(showMembers!, m.id)} className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/30">
                    <X className="w-4 h-4 text-red-400" />
                  </button>
                )}
              </div>
            ))}
          </div>
          {isAdmin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Add Member</label>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {allProfiles
                  .filter(p => !members.some(m => m.id === p.id))
                  .map(p => (
                    <button
                      key={p.id}
                      onClick={() => handleAddMember(showMembers!, p.id)}
                      className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      <div className="w-7 h-7 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-xs font-semibold text-gray-600 dark:text-gray-300">
                        {p.full_name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                      <span className="text-sm text-gray-700 dark:text-gray-300">{p.full_name}</span>
                      <UserPlus className="w-4 h-4 text-gray-400 ml-auto" />
                    </button>
                  ))}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
