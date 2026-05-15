export type Role = 'admin' | 'member';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export interface Profile {
  id: string;
  full_name: string;
  avatar_url: string;
  role: Role;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  member_count?: number;
  task_count?: number;
}

export interface ProjectMember {
  id: string;
  project_id: string;
  user_id: string;
  joined_at: string;
  profile?: Profile;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  due_date: string | null;
  project_id: string;
  assigned_to: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  profile?: Profile;
  project?: Project;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  project_id: string | null;
  task_id: string | null;
  action: string;
  details: string;
  created_at: string;
  profile?: Profile;
}
