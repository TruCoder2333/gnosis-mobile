import React from 'react'
import { ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useCoursesStore } from '../../../src/store/useCourseStore'
import { ProgressBar } from '../../../src/components/ProgressBar'
import { Card } from '../../../src/components/Card'

export default function CourseProgressScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { courses, completedLessons, quizAnswers, courseQuizAvg } = useCoursesStore()
  const course = courses.find(c => c.id === id)

  if (!course) return null

  const lessons = course.generatedLessons ?? []
  const quizzes = course.generatedQuizzes ?? []
  const done = completedLessons[course.id] ?? []
  const progressPct = lessons.length ? Math.round((done.length / lessons.length) * 100) : 0
  const avgQuiz = courseQuizAvg(course)

  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <TouchableOpacity onPress={() => router.back()} className="flex-row items-center gap-1 mb-5">
          <Ionicons name="chevron-back" size={20} color="#6b7280" />
          <Text className="text-gray-500 text-sm">Back</Text>
        </TouchableOpacity>

        <Text className="text-3xl font-bold text-gray-900 mb-1">{course.title}</Text>
        <Text className="text-gray-500 text-sm mb-6">Progress overview</Text>

        {/* Summary */}
        <View className="flex-row gap-3 mb-6">
          {[
            { label: 'Course', value: `${progressPct}%`, color: 'text-indigo-600' },
            { label: 'Lessons', value: `${done.length}/${lessons.length}`, color: 'text-emerald-600' },
            { label: 'Quiz avg', value: avgQuiz !== null ? `${avgQuiz}%` : '—', color: 'text-purple-600' },
          ].map(s => (
            <Card key={s.label} className="flex-1 p-4 items-center">
              <Text className={`text-xl font-bold ${s.color}`}>{s.value}</Text>
              <Text className="text-xs text-gray-400 mt-0.5">{s.label}</Text>
            </Card>
          ))}
        </View>

        {/* Lessons */}
        <Card className="p-5 mb-4">
          <Text className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
            Lessons
          </Text>
          <ProgressBar value={progressPct} className="mb-4" />
          <View className="gap-2">
            {lessons.map((lesson, idx) => {
              const completed = done.includes(lesson.id)
              return (
                <View
                  key={lesson.id}
                  className={`flex-row items-center p-3 rounded-xl ${completed ? 'bg-emerald-50' : 'bg-gray-50'}`}
                >
                  <Text className="text-xs text-gray-300 w-6">{idx + 1}.</Text>
                  <View className="flex-1">
                    <Text className="text-sm font-medium text-gray-700" numberOfLines={1}>
                      {lesson.title}
                    </Text>
                    <Text className="text-xs text-gray-400 capitalize">{lesson.type} · {lesson.duration}m</Text>
                  </View>
                  <Ionicons
                    name={completed ? 'checkmark-circle' : 'ellipse-outline'}
                    size={18}
                    color={completed ? '#10b981' : '#d1d5db'}
                  />
                </View>
              )
            })}
          </View>
        </Card>

        {/* Quiz results */}
        {quizzes.length > 0 && (
          <Card className="p-5">
            <Text className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">
              Quiz results
            </Text>
            <View className="gap-4">
              {quizzes.map(quiz => {
                const answered = quizAnswers.filter(
                  a => quiz.questions.some(q => q.id === a.questionId) && a.score !== undefined,
                )
                const complete = answered.length === quiz.questions.length
                const score = complete
                  ? Math.round(
                      (answered.reduce((s, a) => s + (a.score ?? 0), 0) / answered.length) * 100,
                    )
                  : null
                return (
                  <View key={quiz.id}>
                    <View className="flex-row justify-between mb-1.5">
                      <Text className="text-sm font-medium text-gray-700 flex-1 pr-2" numberOfLines={1}>
                        {quiz.title}
                      </Text>
                      <Text
                        className={`text-sm font-semibold ${
                          score !== null
                            ? score >= 60
                              ? 'text-emerald-600'
                              : 'text-red-500'
                            : 'text-gray-400'
                        }`}
                      >
                        {score !== null ? `${score}%` : 'Not taken'}
                      </Text>
                    </View>
                    <ProgressBar
                      value={score ?? 0}
                      color={score !== null && score >= 60 ? 'bg-emerald-500' : 'bg-red-400'}
                    />
                    <Text className="text-xs text-gray-400 mt-1">
                      {answered.length}/{quiz.questions.length} questions answered
                    </Text>
                  </View>
                )
              })}
            </View>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}
