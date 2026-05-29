import { User, useAuthStore } from '../store/useAuthStore';
import { Habit } from '../types/Habit';

// Ajuste o IP ou porta conforme necessário para testes em dispositivos físicos (ex: http://192.168.x.x:3000/api)
// Para emuladores Android usando Expo: use 'http://10.0.2.2:3000/api' se localhost não funcionar
const API_URL = 'http://localhost:3000/api';

type LoginPayload = {
  email: string;
  password: string;
};

type SignupPayload = {
  name: string;
  email: string;
  password: string;
};

type RawAuthResponse = {
  token?: string;
  sessionToken?: string;
  accessToken?: string;
  user?: User;
};

export type AuthResponse = {
  token: string;
  user: User;
};

function getHeaders(): HeadersInit {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = useAuthStore.getState().token;

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

async function getErrorMessage(response: Response, fallback: string): Promise<string> {
  const body = await response.json().catch(() => null);

  if (body?.error) return body.error;
  if (body?.message) return body.message;

  return fallback;
}

function normalizeAuthResponse(data: RawAuthResponse): AuthResponse {
  const token = data.token || data.sessionToken || data.accessToken;

  if (!token) {
    throw new Error('A API não devolveu um token de sessão.');
  }

  if (!data.user) {
    throw new Error('A API não devolveu os dados do usuário.');
  }

  return {
    token,
    user: data.user,
  };
}

export async function fetchHabits(): Promise<Habit[]> {
  const response = await fetch(`${API_URL}/habits`, { headers: getHeaders() });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, 'Falha ao buscar hábitos'));
  }

  return await response.json();
}

export async function toggleHabit(id: string): Promise<Habit> {
  const response = await fetch(`${API_URL}/habits/${id}/toggle`, {
    method: 'PATCH',
    headers: getHeaders(),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, 'Falha ao atualizar hábito'));
  }

  return await response.json();
}

export async function createHabit(data: Omit<Habit, 'id' | 'completedToday' | 'streak' | 'createdAt'>): Promise<Habit> {
  const response = await fetch(`${API_URL}/habits`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, 'Falha ao criar hábito'));
  }

  return await response.json();
}

export async function deleteHabit(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/habits/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, 'Falha ao excluir hábito'));
  }
}

export async function loginAPI(data: LoginPayload): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, 'Credenciais inválidas'));
  }

  return normalizeAuthResponse(await response.json());
}

export async function signupAPI(data: SignupPayload): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, 'Falha ao criar conta'));
  }

  return normalizeAuthResponse(await response.json());
}

export async function logoutAPI(): Promise<void> {
  const response = await fetch(`${API_URL}/auth/logout`, {
    method: 'POST',
    headers: getHeaders(),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, 'Falha ao fazer logout'));
  }
}
