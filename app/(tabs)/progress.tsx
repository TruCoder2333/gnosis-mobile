import React from 'react'
import { ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useCoursesStore } from '../../src/store/useCourseStore'
import { ProgressBar } from '../../src/components/ProgressBar'
import { Card } from '../../src/components/Card'

export default function ProgressScreen() {
  const { courses, completedLessons, courseQuizAvg } = useCoursesStore()

  const totalLessons = courses.reduce((s, c) => s + (c.generatedLessons?.length ?? 0), 0)
  const totalDone = courses.reduce((s, c) => s + (completedLessons[c.id]?.length ?? 0), 0)
  const allQuizScores = courses.flatMap(c => {
    const avg = courseQuizAvg(c)
    return avg !== null ? [avg] : []
  })
  const avgQuiz = allQuizScores.length
    ? Math.round(allQuizScores.reduce((a, b) => a + b, 0) / allQuizScores.length)
    : null
  const totalMinutes = courses.reduce(
    (s, c) =>
      s +
      (completedLessons[c.id] ?? []).reduce((ls, lid) => {
        const lesson = c.generatedLessons?.find(l => l.id === lid)
        return ls + (lesson?.duration ?? 0)
      }, 0),
    0,
  )
  const timeLabel =
    totalMinutes >= 60
      ? `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`
      : `${totalMinutes}m`

  const stats = [
    { label: 'Lessons done', value: `${totalDone}/${totalLessons}`, color: 'text-indigo-600' },
    { label: 'Time spent', value: timeLabel, color: 'text-sky-600' },
    { label: 'Quiz average', value: avgQuiz !== null ? `${avgQuiz}%` : '—', color: 'text-purple-600' },
    { label: 'Courses', value: String(courses.length), color: 'text-emerald-600' },
  ]

  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['top']}>
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <View className="mb-6">
          <Text className="text-3xl font-bold text-gray-900">Progress</Text>
          <Text className="text-gray-500 mt-1">Your learning journey</Text>
        </View>

        {/* Stats */}
        <View className="flex-row flex-wrap gap-3 mb-6">
          {stats.map(s => (
            <Card key={s.label} className="flex-1 min-w-[44%] p-4 items-center">
              <Text className={`text-2xl font-bold ${s.color}`}>{s.value}</Text>
              <Text className="text-xs text-gray-500 mt-0.5">{s.label}</Text>
            </Card>
          ))}
        </View>

        {/* Course breakdown */}
        {courses.length === 0 ? (
          <Card className="p-12 items-center">
            <Text className="text-gray-400 text-sm">No courses yet.</Text>
          </Card>
        ) : (
          <Card className="p-5">
            <Text className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-5">
              Course breakdown
            </Text>
            <View className="gap-5">
              {courses.map(course => {
                const done = completedLessons[course.id]?.length ?? 0
                const total = course.generatedLessons?.length ?? 0
                const pct = total ? Math.round((done / total) * 100) : 0
                const quizAvg = courseQuizAvg(course)
                return (
                  <View key={course.id}>
                    <View className="flex-row items-start justify-between mb-1.5">
                      <View className="flex-1 pr-3">
                        <Text className="font-medium text-gray-800 text-sm" numberOfLines={1}>
                          {course.title}
                        </Text>
                        <Text className="text-xs text-gray-400 capitalize mt-0.5">
                          {course.difficulty} · {course.scope} · {course.created}
                        </Text>
                      </View>
                      <View className="items-end">
                        <Text className="text-sm font-semibold text-indigo-600">{pct}%</Text>
                        {quizAvg !== null && (
                          <Text className="text-xs text-gray-400">quiz {quizAvg}%</Text>
                        )}
                      </View>
                    </View>
                    <ProgressBar value={pct} />
                    <Text className="text-xs text-gray-400 mt-1">
                      {done}/{total} lessons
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
