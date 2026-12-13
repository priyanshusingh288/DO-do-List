import type {
  AuthToken,
  LoginCredentials,
  RegisterInput,
  Task,
  TaskCreateInput,
  TaskUpdateInput,
  User,
} from '../types/task';

const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/+$/, '');
const TOKEN_KEY = 'dodo_access_token';
const USER_EMAIL_KEY = 'dodo_user_email';

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

export const tokenStorage = {
  getToken(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  setToken(token: string, email?: string) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
      if (email) {
        localStorage.setItem(USER_EMAIL_KEY, email);
      }
    } catch {
      // Ignore storage failures
    }
  },
  getEmail(): string | null {
    try {
      return localStorage.getItem(USER_EMAIL_KEY);
    } catch {
      return null;
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_EMAIL_KEY);
    } catch {
      // Ignore storage failures
    }
  },
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function parseErrorDetail(errJson: unknown, fallback: string): string {
  if (!errJson || typeof errJson !== 'object') return fallback;
  const detail = (errJson as { detail?: unknown }).detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0] as { msg?: string };
    if (first?.msg) return first.msg;
  }
  return fallback;
}

async function request<T>(
  path: string,
  options: RequestInit & { timeoutMs?: number; skipAuth?: boolean } = {}
): Promise<T> {
  const { timeoutMs = 15000, skipAuth = false, headers: customHeaders, ...rest } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const headers = new Headers(customHeaders);
  if (!skipAuth) {
    const token = tokenStorage.getToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      ...rest,
      headers,
      signal: controller.signal,
    });

    if (res.status === 401 && !skipAuth) {
      tokenStorage.clear();
      unauthorizedHandler?.();
      throw new ApiError('Session expired. Please log in again.', 401);
    }

    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      const message = parseErrorDetail(errJson, `Request failed (${res.status})`);
      throw new ApiError(message, res.status);
    }

    if (res.status === 204) {
      return undefined as T;
    }

    return (await res.json()) as T;
  } finally {
    clearTimeout(timeoutId);
  }
}

export const authApi = {
  async login(credentials: LoginCredentials): Promise<AuthToken> {
    const body = new URLSearchParams();
    body.set('username', credentials.email.trim());
    body.set('password', credentials.password);

    const token = await request<AuthToken>('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
      skipAuth: true,
    });

    tokenStorage.setToken(token.access_token, credentials.email.trim());
    return token;
  },

  async register(input: RegisterInput): Promise<User> {
    return request<User>('/users/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: input.email.trim(),
        password: input.password,
      }),
      skipAuth: true,
    });
  },
};

export const taskApi = {
  async checkBackend(): Promise<boolean> {
    try {
      await request<{ message: string }>('/', { timeoutMs: 2000, skipAuth: true });
      return true;
    } catch {
      return false;
    }
  },

  async getTasks(params?: { startDate?: string; endDate?: string }): Promise<Task[]> {
    const query = new URLSearchParams();
    if (params?.startDate) query.append('start_date', params.startDate);
    if (params?.endDate) query.append('end_date', params.endDate);
    const suffix = query.toString() ? `?${query.toString()}` : '';
    return request<Task[]>(`/tasks/${suffix}`);
  },

  async createTask(input: TaskCreateInput): Promise<Task> {
    return request<Task>('/tasks/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
  },

  async toggleTask(taskId: number): Promise<Task> {
    return request<Task>(`/tasks/${taskId}/toggle`, {
      method: 'PATCH',
    });
  },

  async updateTask(taskId: number, updates: TaskUpdateInput): Promise<Task> {
    return request<Task>(`/tasks/${taskId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
  },

  async deleteTask(taskId: number): Promise<void> {
    await request<void>(`/tasks/${taskId}`, {
      method: 'DELETE',
    });
  },
};
