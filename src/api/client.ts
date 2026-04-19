import { API_BASE_URL } from './config'
import type {
  CourseGenerateRequest,
  CourseGenerateResponse,
  ChatRequest,
  ChatResponse,
  EvaluateRequest,
  EvaluateResponse,
} from '../types'

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`HTTP ${res.status}: ${text}`)
  }
  return res.json() as Promise<T>
}

// ─── Course ───────────────────────────────────────────────────────────────────

export async function generateCourse(
  req: CourseGenerateRequest,
): Promise<CourseGenerateResponse> {
  return request<CourseGenerateResponse>('/api/courses/generate', {
    method: 'POST',
    body: JSON.stringify(req),
  })
}

// ─── Chat ─────────────────────────────────────────────────────────────────────

export async function sendChat(req: ChatRequest): Promise<ChatResponse> {
  return request<ChatResponse>('/api/chat', {
    method: 'POST',
    body: JSON.stringify(req),
  })
}

// ─── Evaluate ─────────────────────────────────────────────────────────────────

export async function evaluateAnswer(req: EvaluateRequest): Promise<EvaluateResponse> {
  return request<EvaluateResponse>('/api/evaluate', {
    method: 'POST',
    body: JSON.stringify(req),
  })
}

// ─── Health ───────────────────────────────────────────────────────────────────

export async function healthCheck(): Promise<boolean> {
  try {
    await request('/health')
    return true
  } catch {
    return false
  }
}
