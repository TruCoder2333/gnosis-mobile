import { useState, useCallback } from 'react'
import type { Course, QuizAnswer } from '../types'

// Simple in-memory store using React state lifted at the root.
// Replace with Zustand or MMKV-backed persistence if you want data to survive app restarts.

let _courses: Course[] = []
let _completedLessons: Record<string, string[]> = {}
let _quizAnswers: QuizAnswer[] = []
const _listeners = new Set<() => void>()

function notify() {
  _listeners.forEach(fn => fn())
}

export function useCoursesStore() {
  const [, rerender] = useState(0)

  const subscribe = useCallback(() => {
    const fn = () => rerender(n => n + 1)
    _listeners.add(fn)
    return () => _listeners.delete(fn)
  }, [])

  // subscribe on first render
  useState(() => subscribe())

  const addCourse = useCallback((course: Course) => {
    _courses = [course, ..._courses]
    notify()
  }, [])

  const toggleLessonComplete = useCallback((courseId: string, lessonId: string) => {
    const current = _completedLessons[courseId] ?? []
    const already = current.includes(lessonId)
    _completedLessons = {
      ..._completedLessons,
      [courseId]: already ? current.filter(id => id !== lessonId) : [...current, lessonId],
    }
    notify()
  }, [])

  const addQuizAnswer = useCallback((answer: QuizAnswer) => {
    _quizAnswers = [..._quizAnswers, answer]
    notify()
  }, [])

  const clearQuizAnswersForQuiz = useCallback((questionIds: string[]) => {
    _quizAnswers = _quizAnswers.filter(a => !questionIds.includes(a.questionId))
    notify()
  }, [])

  const courseQuizAvg = useCallback((course: Course): number | null => {
    const quizzes = course.generatedQuizzes ?? []
    if (!quizzes.length) return null
    const scores: number[] = []
    for (const quiz of quizzes) {
      const answered = _quizAnswers.filter(
        a => quiz.questions.some(q => q.id === a.questionId) && a.score !== undefined,
      )
      if (answered.length === quiz.questions.length) {
        scores.push(answered.reduce((s, a) => s + (a.score ?? 0), 0) / answered.length)
      }
    }
    return scores.length
      ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100)
      : null
  }, [])

  return {
    courses: _courses,
    completedLessons: _completedLessons,
    quizAnswers: _quizAnswers,
    addCourse,
    toggleLessonComplete,
    addQuizAnswer,
    clearQuizAnswersForQuiz,
    courseQuizAvg,
  }
}
