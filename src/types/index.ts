// ─── Mirrored from gnosis desktop frontend/src/App.tsx ───────────────────────
// Keep in sync with the backend Pydantic models in backend/app/api/courses.py

export interface GeneratedLesson {
  id: string
  title: string
  type: 'text' | 'image' | 'video' | 'interactive'
  content: string
  duration: number
  image_prompt?: string
  image_data?: string   // base64 PNG (AI-generated)
  image_url?: string    // web image URL (searched)
  video_prompt?: string
  video_url?: string
  is_exercise: boolean
  exercise_question?: string
}

export interface GeneratedQuestion {
  id: string
  type: 'multiple_choice' | 'open_ended'
  question: string
  // multiple_choice
  options?: string[]
  correct_index?: number
  explanation?: string
  // open_ended
  sample_answer?: string
  evaluation_criteria?: string[]
}

export interface GeneratedQuiz {
  id: string
  title: string
  description: string
  lesson_ids: string[]
  questions: GeneratedQuestion[]
}

export interface Course {
  id: string
  title: string
  description: string
  category: string
  progress: number
  lessons: number
  created: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  style: 'video' | 'text' | 'mixed' | 'interactive'
  scope: 'introduction' | 'comprehensive' | 'deep-dive'
  prompt: string
  knowledgeBase: string[]
  currentLesson: number
  totalLessons: number
  quizScore: number
  // Populated after generation
  outline?: string
  systemPrompt?: string
  generatedLessons?: GeneratedLesson[]
  generatedQuizzes?: GeneratedQuiz[]
}

// ─── API request / response shapes ───────────────────────────────────────────

export interface CourseGenerateRequest {
  title: string
  description: string
  difficulty: string
  style: string
  scope: string
  prompt: string
  knowledge_base: string[]
}

export interface CourseGenerateResponse {
  outline: string
  system_prompt: string
  lessons: GeneratedLesson[]
  quizzes: GeneratedQuiz[]
}

export interface ChatRequest {
  message: string
  session_id: string
  course_system_prompt?: string
  lesson_context?: string
}

export interface ChatResponse {
  response: string
  session_id: string
  state: string
  metadata: Record<string, unknown>
}

export interface EvaluateRequest {
  question: string
  student_answer: string
  sample_answer: string
  evaluation_criteria: string[]
}

export interface EvaluateResponse {
  score: number
  is_correct: boolean
  feedback: string
  correct_answer: string
}

// ─── Local quiz state ─────────────────────────────────────────────────────────

export interface QuizAnswer {
  questionId: string
  answer: string | number
  score?: number
  feedback?: string
  correct?: boolean
}
