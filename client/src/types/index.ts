export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  createdAt: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface Project {
  id: string;
  title: string;
  description?: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  owner: User;
  members?: ProjectMember[];
  _count?: {
    columns: number;
  };
}

export interface ProjectMember {
  id: string;
  userId: string;
  projectId: string;
  role: MemberRole;
  user: User;
}

export interface Column {
  id: string;
  title: string;
  position: number;
  projectId: string;
  tasks: Task[];
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  columnId: string;
  assigneeId?: string;
  priority: Priority;
  dueDate?: string;
  position: number;
  createdAt: string;
  updatedAt: string;
  assignee?: User;
}

export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export enum MemberRole {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER',
  VIEWER = 'VIEWER',
}

export interface CreateProjectDto {
  title: string;
  description?: string;
}

export interface CreateTaskDto {
  title: string;
  description?: string;
  columnId: string;
  priority?: Priority;
  dueDate?: string;
  assigneeId?: string;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  priority?: Priority;
  dueDate?: string;
  assigneeId?: string;
}

export interface MoveTaskDto {
  columnId?: string;
  position?: number;
}

