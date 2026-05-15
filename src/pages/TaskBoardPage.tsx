import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import type { Task, Project, Profile, TaskStatus, Priority } from '../types';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import TextArea from '../components/ui/TextArea';
import Select from '../components/ui/Select';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import { Plus, Search, KanbanSquare, Calendar, Trash2, CreditCard as Edit } from 'lucide-react';

const COLUMNS: { status: TaskStatus; label: string; color: string }[] = [
  { status: 'todo', label: 'To Do', color: 'bg-gray-400' },
  { status: 'in_progress', label: 'In Progress', color: 'bg-blue-500' },
  { status: 'completed', label: 'Completed', color: 'bg-emerald-500' },
];

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

const STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

export default function TaskBoardPage() {
  const { user, profile } = useAuth();
  const { addToast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [members, setMembers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterProject, setFilterProject] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [dragTask, setDragTask] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [dueDate, setDueDate] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data: memberships } = await supabase
      .from('project_members')
      .select('project_id')
      .eq('user_id', user.id);

    const projectIds = memberships?.map(m => m.project_id) || [];
    if (projectIds.length === 0) {
      setTasks([]);
      setProjects([]);
      setLoading(false);
      return;
    }

    const [tasksRes, projectsRes] = await Promise.all([
      supabase.from('tasks').select('*, profile:profiles!tasks_assigned_to_fkey(id, full_name, role, avatar_url), project:projects(id, name, color)').in('project_id', projectIds).order('created_at', { ascending: false }),
      supabase.from('projects').select('*').in('id', projectIds),
    ]);

    setTasks(tasksRes.data || []);
    setProjects(projectsRes.data || []);

    // Get all unique member IDs from tasks
    const memberIds = [...new Set((tasksRes.data || []).map(t => t.assigned_to).filter(Boolean))] as string[];
    if (memberIds.length > 0) {
      const { data: profiles } = await supabase.from('profiles').select('*').in('id', memberIds);
      setMembers(profiles || []);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filteredTasks = tasks.filter(t => {
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterProject && t.project_id !== filterProject) return false;
    if (filterPriority && t.priority !== filterPriority) return false;
    return true;
  });

  const getColumnTasks = (status: TaskStatus) => filteredTasks.filter(t => t.status === status);

  const handleDragStart = (taskId: string) => setDragTask(taskId);

  const handleDrop = async (newStatus: TaskStatus) => {
    if (!dragTask) return;
    const task = tasks.find(t => t.id === dragTask);
    if (!task || task.status === newStatus) { setDragTask(null); return; }

    // Optimistic update
    setTasks(prev => prev.map(t => t.id === dragTask ? { ...t, status: newStatus } : t));

    const { error } = await supabase.from('tasks').update({ status: newStatus }).eq('id', dragTask);
    if (error) {
      addToast('Failed to update task status', 'error');
      setTasks(prev => prev.map(t => t.id === dragTask ? { ...t, status: task.status } : t));
    } else {
      // Log activity
      await supabase.from('activity_logs').insert({
        user_id: user!.id,
        project_id: task.project_id,
        task_id: dragTask,
        action: `moved task "${task.title}" to ${newStatus.replace('_', ' ')}`,
      });
      addToast('Task updated', 'success');
    }
    setDragTask(null);
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setPriority('medium');
    setStatus('todo');
    setDueDate('');
    setProjectId('');
    setAssignedTo('');
  };

  const handleCreate = async () => {
    if (!title.trim()) {
      addToast('Please enter a task title', 'error');
      return;
    }
    if (!projectId) {
      addToast('Please select a project', 'error');
      return;
    }
    if (!user) {
      addToast('You must be logged in to create tasks', 'error');
      return;
    }
    setFormLoading(true);
    const { error } = await supabase.from('tasks').insert({
      title: title.trim(),
      description,
      priority,
      status,
      due_date: dueDate || null,
      project_id: projectId,
      assigned_to: assignedTo || null,
      created_by: user.id,
    });

    if (error) addToast('Failed to create task', 'error');
    else {
      addToast('Task created!', 'success');
      setShowCreate(false);
      resetForm();
      fetchData();
    }
    setFormLoading(false);
  };

  const handleEdit = async () => {
    if (!editTask) return;
    if (!title.trim()) {
      addToast('Please enter a task title', 'error');
      return;
    }
    setFormLoading(true);
    const { error } = await supabase.from('tasks').update({
      title: title.trim(),
      description,
      priority,
      status,
      due_date: dueDate || null,
      project_id: projectId,
      assigned_to: assignedTo || null,
    }).eq('id', editTask.id);

    if (error) addToast('Failed to update task', 'error');
    else {
      addToast('Task updated!', 'success');
      setEditTask(null);
      resetForm();
      fetchData();
    }
    setFormLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this task?')) return;
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (error) addToast('Failed to delete task', 'error');
    else {
      addToast('Task deleted', 'success');
      fetchData();
    }
  };

  const openEdit = (task: Task) => {
    setEditTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setPriority(task.priority);
    setStatus(task.status);
    setDueDate(task.due_date || '');
    setProjectId(task.project_id);
    setAssignedTo(task.assigned_to || '');
  };

  const isAdmin = profile?.role === 'admin';

  if (loading) return <LoadingSpinner size="lg" />;

  const projectOptions = [{ value: '', label: 'All Projects' }, ...projects.map(p => ({ value: p.id, label: p.name }))];
  const memberOptions = [{ value: '', label: 'Unassigned' }, ...members.map(m => ({ value: m.id, label: m.full_name }))];
  const projectFormOptions = projects.map(p => ({ value: p.id, label: p.name }));

  const renderTaskCard = (task: Task) => {
    const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'completed';
    const canEdit = isAdmin || task.assigned_to === user?.id || task.created_by === user?.id;

    return (
      <div
        key={task.id}
        draggable={canEdit}
        onDragStart={() => handleDragStart(task.id)}
        className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-all ${dragTask === task.id ? 'opacity-50' : ''} ${isOverdue ? 'border-l-2 border-l-red-500' : ''}`}
      >
        <div className="flex items-start justify-between gap-2 mb-2">
          <h4 className="text-sm font-medium text-gray-900 dark:text-white leading-snug">{task.title}</h4>
          {canEdit && (
            <div className="flex items-center gap-0.5 shrink-0">
              <button onClick={() => openEdit(task)} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <Edit className="w-3.5 h-3.5 text-gray-400" />
              </button>
              {(isAdmin || task.created_by === user?.id) && (
                <button onClick={() => handleDelete(task.id)} className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors">
                  <Trash2 className="w-3.5 h-3.5 text-red-400" />
                </button>
              )}
            </div>
          )}
        </div>
        {task.description && (
          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-2">{task.description}</p>
        )}
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="priority" value={task.priority} />
          {task.due_date && (
            <span className={`flex items-center gap-1 text-xs ${isOverdue ? 'text-red-500' : 'text-gray-400'}`}>
              <Calendar className="w-3 h-3" />
              {new Date(task.due_date).toLocaleDateString()}
            </span>
          )}
        </div>
        {(task.profile as any)?.full_name && (
          <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-gray-100 dark:border-gray-700">
            <div className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-[10px] font-semibold text-blue-600 dark:text-blue-400">
              {(task.profile as any).full_name.charAt(0).toUpperCase()}
            </div>
            <span className="text-xs text-gray-500 dark:text-gray-400">{(task.profile as any).full_name}</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Task Board</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode('board')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${viewMode === 'board' ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500'}`}
            >
              Board
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${viewMode === 'list' ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500'}`}
            >
              List
            </button>
          </div>
          <Button onClick={() => { resetForm(); setShowCreate(true); }}>
            <Plus className="w-4 h-4" /> New Task
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <Select
          value={filterProject}
          onChange={e => setFilterProject(e.target.value)}
          options={projectOptions}
          className="!w-auto min-w-[140px]"
        />
        <Select
          value={filterPriority}
          onChange={e => setFilterPriority(e.target.value)}
          options={[{ value: '', label: 'All Priorities' }, ...PRIORITY_OPTIONS]}
          className="!w-auto min-w-[130px]"
        />
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={<KanbanSquare className="w-8 h-8" />}
          title="No tasks yet"
          description="Create your first task to start tracking work"
          action={<Button onClick={() => { resetForm(); setShowCreate(true); }}><Plus className="w-4 h-4" /> Create Task</Button>}
        />
      ) : viewMode === 'board' ? (
        /* Kanban Board */
        <div className="grid md:grid-cols-3 gap-4">
          {COLUMNS.map(col => (
            <div
              key={col.status}
              onDragOver={e => e.preventDefault()}
              onDrop={() => handleDrop(col.status)}
              className="bg-gray-100 dark:bg-gray-900/50 rounded-xl p-3 min-h-[200px]"
            >
              <div className="flex items-center gap-2 mb-3 px-1">
                <div className={`w-2.5 h-2.5 rounded-full ${col.color}`} />
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">{col.label}</h3>
                <span className="text-xs text-gray-400 bg-gray-200 dark:bg-gray-800 px-1.5 py-0.5 rounded-full">
                  {getColumnTasks(col.status).length}
                </span>
              </div>
              <div className="space-y-2">
                {getColumnTasks(col.status).map(renderTaskCard)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List view */
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800">
                <th className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase px-4 py-3">Task</th>
                <th className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase px-4 py-3 hidden sm:table-cell">Project</th>
                <th className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase px-4 py-3">Priority</th>
                <th className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase px-4 py-3 hidden md:table-cell">Status</th>
                <th className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase px-4 py-3 hidden lg:table-cell">Due Date</th>
                <th className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase px-4 py-3 hidden lg:table-cell">Assignee</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map(task => {
                const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'completed';
                return (
                  <tr key={task.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(task)} className="text-sm font-medium text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left">
                          {task.title}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className="text-xs text-gray-500 dark:text-gray-400">{(task.project as any)?.name}</span>
                    </td>
                    <td className="px-4 py-3"><Badge variant="priority" value={task.priority} /></td>
                    <td className="px-4 py-3 hidden md:table-cell"><Badge variant="status" value={task.status} /></td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className={`text-xs ${isOverdue ? 'text-red-500 font-medium' : 'text-gray-500 dark:text-gray-400'}`}>
                        {task.due_date ? new Date(task.due_date).toLocaleDateString() : '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {(task.profile as any)?.full_name || 'Unassigned'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit task modal */}
      <Modal
        open={showCreate || !!editTask}
        onClose={() => { setShowCreate(false); setEditTask(null); resetForm(); }}
        title={editTask ? 'Edit Task' : 'New Task'}
        size="lg"
      >
        <div className="space-y-4">
          <Input label="Title" value={title} onChange={e => setTitle(e.target.value)} placeholder="Task title" />
          <TextArea label="Description" value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the task" />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Priority" value={priority} onChange={e => setPriority(e.target.value as Priority)} options={PRIORITY_OPTIONS} />
            <Select label="Status" value={status} onChange={e => setStatus(e.target.value as TaskStatus)} options={STATUS_OPTIONS} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Due Date" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
            <Select label="Project" value={projectId} onChange={e => setProjectId(e.target.value)} options={projectFormOptions} />
          </div>
          <Select label="Assign To" value={assignedTo} onChange={e => setAssignedTo(e.target.value)} options={memberOptions} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => { setShowCreate(false); setEditTask(null); resetForm(); }}>Cancel</Button>
            <Button onClick={editTask ? handleEdit : handleCreate} loading={formLoading}>
              {editTask ? 'Save Changes' : 'Create Task'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
