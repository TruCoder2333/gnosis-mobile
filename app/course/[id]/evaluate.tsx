import React, { useState } from 'react'
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useCoursesStore } from '../../../src/store/useCourseStore'
import { evaluateAnswer } from '../../../src/api/client'
import { ProgressBar } from '../../../src/components/ProgressBar'
import { Card } from '../../../src/components/Card'
import type { GeneratedQuiz, QuizAnswer } from '../../../src/types'

export default function EvaluateScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { courses, quizAnswers, addQuizAnswer, clearQuizAnswersForQuiz } = useCoursesStore()
  const course = courses.find(c => c.id === id)

  const [activeQuizId, setActiveQuizId] = useState<string | null>(null)
  const [questionIdx, setQuestionIdx] = useState(0)
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [openAnswer, setOpenAnswer] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [quizDone, setQuizDone] = useState(false)

  if (!course) return null

  const quizzes = course.generatedQuizzes ?? []
  const activeQuiz: GeneratedQuiz | undefined = quizzes.find(q => q.id === activeQuizId)

  function startQuiz(quiz: GeneratedQuiz) {
    clearQuizAnswersForQuiz(quiz.questions.map(q => q.id))
    setActiveQuizId(quiz.id)
    setQuestionIdx(0)
    setSelectedOption(null)
    setOpenAnswer('')
    setQuizDone(false)
  }

  // ── Quiz list ──────────────────────────────────────────────────────────────
  if (!activeQuiz) {
    return (
      <SafeAreaView className="flex-1 bg-gray-100" edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
          <TouchableOpacity onPress={() => router.back()} className="flex-row items-center gap-1 mb-5">
            <Ionicons name="chevron-back" size={20} color="#6b7280" />
            <Text className="text-gray-500 text-sm">Back</Text>
          </TouchableOpacity>

          <Text className="text-3xl font-bold text-gray-900 mb-1">Evaluate</Text>
          <Text className="text-gray-500 text-sm mb-6">Test your knowledge</Text>

          {quizzes.length === 0 ? (
            <Card className="p-12 items-center">
              <Ionicons name="document-text-outline" size={36} color="#d1d5db" />
              <Text className="text-gray-400 text-sm mt-3 text-center">
                No quizzes yet. Generate a course to get quizzes.
              </Text>
            </Card>
          ) : (
            <View className="gap-3">
              {quizzes.map(quiz => {
                const answered = quizAnswers.filter(
                  a => quiz.questions.some(q => q.id === a.questionId) && a.score !== undefined,
                )
                const score =
                  answered.length === quiz.questions.length
                    ? Math.round(
                        (answered.reduce((s, a) => s + (a.score ?? 0), 0) / answered.length) * 100,
                      )
                    : null
                return (
                  <Card key={quiz.id} className="p-4">
                    <View className="flex-row items-start justify-between mb-1">
                      <Text className="font-semibold text-gray-900 flex-1 pr-2">{quiz.title}</Text>
                      {score !== null && (
                        <View
                          className={`px-2 py-0.5 rounded-full ${score >= 60 ? 'bg-emerald-100' : 'bg-red-100'}`}
                        >
                          <Text className={`text-xs font-semibold ${score >= 60 ? 'text-emerald-700' : 'text-red-700'}`}>
                            {score}%
                          </Text>
                        </View>
                      )}
                    </View>
                    {quiz.description ? (
                      <Text className="text-xs text-gray-400 mb-3">{quiz.description}</Text>
                    ) : null}
                    <Text className="text-xs text-gray-400 mb-4">{quiz.questions.length} questions</Text>
                    <TouchableOpacity
                      onPress={() => startQuiz(quiz)}
                      className="bg-indigo-600 rounded-xl py-2.5 items-center"
                    >
                      <Text className="text-white font-medium text-sm">
                        {score !== null ? 'Retake quiz' : 'Start quiz'}
                      </Text>
                    </TouchableOpacity>
                  </Card>
                )
              })}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    )
  }

  // ── Active quiz ────────────────────────────────────────────────────────────
  const questions = activeQuiz.questions
  const currentQ = questions[questionIdx]
  const thisQuizAnswers = quizAnswers.filter(a => questions.some(q => q.id === a.questionId))
  const finalScore =
    quizDone && thisQuizAnswers.length > 0
      ? Math.round(
          (thisQuizAnswers.reduce((s, a) => s + (a.score ?? 0), 0) / thisQuizAnswers.length) * 100,
        )
      : null
  const lastAnswer = thisQuizAnswers[thisQuizAnswers.length - 1]

  async function submitAnswer() {
    if (!currentQ) return
    setSubmitting(true)

    let answer: QuizAnswer

    if (currentQ.type === 'multiple_choice') {
      const correct = selectedOption === currentQ.correct_index
      answer = {
        questionId: currentQ.id,
        answer: selectedOption ?? 0,
        score: correct ? 1 : 0,
        feedback: correct
          ? `Correct! ${currentQ.explanation ?? ''}`
          : `Incorrect. ${currentQ.explanation ?? `Answer: ${currentQ.options?.[currentQ.correct_index ?? 0]}`}`,
        correct,
      }
      addQuizAnswer(answer)
      setSubmitting(false)
    } else {
      try {
        const res = await evaluateAnswer({
          question: currentQ.question,
          student_answer: openAnswer,
          sample_answer: currentQ.sample_answer ?? '',
          evaluation_criteria: currentQ.evaluation_criteria ?? [],
        })
        answer = {
          questionId: currentQ.id,
          answer: openAnswer,
          score: res.score,
          feedback: res.feedback,
          correct: res.is_correct,
        }
      } catch {
        answer = {
          questionId: currentQ.id,
          answer: openAnswer,
          score: 0.5,
          feedback: 'Could not evaluate — please try again.',
          correct: false,
        }
      }
      addQuizAnswer(answer)
      setSubmitting(false)
    }

    setSelectedOption(null)
    setOpenAnswer('')

    if (questionIdx + 1 >= questions.length) {
      setQuizDone(true)
    } else {
      setQuestionIdx(i => i + 1)
    }
  }

  // Results screen
  if (quizDone) {
    return (
      <SafeAreaView className="flex-1 bg-gray-100" edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
          <Card className="p-6 items-center mb-6">
            <Text className="text-5xl mb-3">{(finalScore ?? 0) >= 60 ? '🎉' : '📚'}</Text>
            <Text className="text-4xl font-bold text-gray-900 mb-1">{finalScore}%</Text>
            <Text className="text-gray-500 text-sm">
              {(finalScore ?? 0) >= 80
                ? 'Excellent work!'
                : (finalScore ?? 0) >= 60
                ? 'Good job — keep going!'
                : 'Keep studying and try again.'}
            </Text>
          </Card>

          <View className="gap-3 mb-6">
            {thisQuizAnswers.map((ans, i) => (
              <Card
                key={ans.questionId}
                className={`p-4 ${ans.correct ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'}`}
              >
                <Text className="text-xs font-semibold text-gray-500 mb-1">
                  Q{i + 1}: {questions.find(q => q.id === ans.questionId)?.question}
                </Text>
                <Text className="text-sm text-gray-700">{ans.feedback}</Text>
              </Card>
            ))}
          </View>

          <TouchableOpacity
            onPress={() => { setActiveQuizId(null); setQuizDone(false) }}
            className="bg-indigo-600 rounded-xl py-3 items-center"
          >
            <Text className="text-white font-semibold">Back to quizzes</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    )
  }

  // Question card
  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        {/* Header */}
        <View className="flex-row items-center justify-between mb-4">
          <View>
            <Text className="font-bold text-gray-900 text-lg">{activeQuiz.title}</Text>
            <Text className="text-xs text-gray-400">
              Question {questionIdx + 1} of {questions.length}
            </Text>
          </View>
          <TouchableOpacity onPress={() => { setActiveQuizId(null); setQuizDone(false) }}>
            <Ionicons name="close" size={24} color="#9ca3af" />
          </TouchableOpacity>
        </View>

        <ProgressBar value={((questionIdx) / questions.length) * 100} className="mb-6" />

        {/* Feedback from previous */}
        {lastAnswer && questionIdx > 0 && (
          <Card className={`p-3 mb-4 ${lastAnswer.correct ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
            <Text className={`text-sm ${lastAnswer.correct ? 'text-emerald-800' : 'text-red-800'}`}>
              {lastAnswer.feedback}
            </Text>
          </Card>
        )}

        <Card className="p-5 mb-4">
          <Text className="text-xs text-gray-400 uppercase tracking-wide mb-2">
            {currentQ?.type === 'multiple_choice' ? 'Multiple choice' : 'Open answer'}
          </Text>
          <Text className="text-base font-semibold text-gray-900 mb-5">{currentQ?.question}</Text>

          {currentQ?.type === 'multiple_choice' ? (
            <View className="gap-2">
              {currentQ.options?.map((opt, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => setSelectedOption(idx)}
                  className={`px-4 py-3 rounded-xl border ${
                    selectedOption === idx
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <Text
                    className={`text-sm ${selectedOption === idx ? 'text-indigo-700 font-medium' : 'text-gray-700'}`}
                  >
                    <Text className="font-bold">{String.fromCharCode(65 + idx)}. </Text>
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <TextInput
              className="border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-800 min-h-[110px]"
              placeholder="Write your answer here…"
              placeholderTextColor="#9ca3af"
              value={openAnswer}
              onChangeText={setOpenAnswer}
              multiline
              textAlignVertical="top"
            />
          )}
        </Card>

        <TouchableOpacity
          onPress={submitAnswer}
          disabled={
            submitting ||
            (currentQ?.type === 'multiple_choice' ? selectedOption === null : !openAnswer.trim())
          }
          className={`rounded-xl py-3.5 items-center flex-row justify-center gap-2 ${
            submitting ||
            (currentQ?.type === 'multiple_choice' ? selectedOption === null : !openAnswer.trim())
              ? 'bg-indigo-300'
              : 'bg-indigo-600'
          }`}
        >
          {submitting ? (
            <ActivityIndicator color="white" size="small" />
          ) : null}
          <Text className="text-white font-semibold">
            {submitting
              ? 'Evaluating…'
              : questionIdx + 1 < questions.length
              ? 'Submit & next'
              : 'Submit & finish'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}
