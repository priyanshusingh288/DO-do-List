/**
 * DO-do List Types
 * Mapped to FastAPI Pydantic schemas in backend/schemas.py
 */

export interface Task {
  id: number;
  title: string;
  note?: string | null;
  start_time: string; // ISO datetime string
  end_time: string;   // ISO datetime string
  remind?: string | null; // ISO datetime string
  is_completed: boolean;
  created_at: string; // ISO datetime string
}

export interface TaskCreateInput {
  title: string;
  note?: string | null;
  start_time: string;
  end_time: string;
  remind?: string | null;
}

export interface TaskUpdateInput {
  title?: string;
  note?: string | null;
  is_completed?: boolean;
  start_time?: string;
  end_time?: string;
  remind?: string | null;
}

export interface User {
  id: number;
  email: string;
  is_active: boolean;
}

export interface AuthToken {
  access_token: string;
  token_type: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
}

export type TabType = 'today' | 'calendar' | 'add' | 'reminders' | 'more';

export type TaskFilter = 'all' | 'pending' | 'completed' | 'reminders';
