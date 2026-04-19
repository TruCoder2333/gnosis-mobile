/**
 * Course overview screen — shown after tapping a course.
 * Acts as a hub: shows outline, stats, and links to Learn / Evaluate / Progress.
 */
import React from 'react'
import { ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useCoursesStore } from '../../src/store/useCourseStore'
import { Badge, DifficultyBadge } from '../../src/components/Badge'
import { Card } from '../../src/components/Card'

export default function CourseOverviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { courses, completedLessons, courseQuizAvg } = useCoursesStore()
  const course = courses.find(c => c.id === id)

  if (!course) {
    return (
      <SafeAreaView className="flex-1 bg-gray-100 items-center justify-center" edges={['top']}>
        <Text className="text-gray-400">Course not found.</Text>
      </SafeAreaView>
    )
  }

  const done = completedLessons[course.id]?.length ?? 0
  const total = course.generatedLessons?.length ?? course.lessons
  const quizAvg = courseQuizAvg(course)

  const navItems = [
    { label: 'Learn', sub: 'Go through lessons', icon: 'book-outline' as const, href: `/course/${id}/learn` },
    { label: 'Evaluate', sub: 'Take quizzes', icon: 'checkmark-circle-outline' as const, href: `/course/${id}/evaluate` },
    { label: 'Progress', sub: 'Track your stats', icon: 'bar-chart-outline' as const, href: `/course/${id}/progress` },
  ]

  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['top']}>
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        {/* Back */}
        <TouchableOpacity
          className="flex-row items-center gap-1 mb-5"
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={20} color="#6b7280" />
          <Text className="text-gray-500 text-sm">Back</Text>
        </TouchableOpacity>

        {/* Title */}
        <Text className="text-3xl font-bold text-gray-900 mb-1">{course.title}</Text>
        {course.description ? (
          <Text className="text-gray-500 mb-4">{course.description}</Text>
        ) : null}

        {/* Badges */}
        <View className="flex-row flex-wrap gap-2 mb-6">
          <DifficultyBadge difficulty={course.difficulty} />
          <Badge label={course.style} color="sky" />
          <Badge label={course.scope} color="purple" />
        </View>

        {/* Stats */}
        <View className="flex-row gap-3 mb-6">
          {[
            { label: 'Lessons', value: total },
            { label: 'Quizzes', value: course.generatedQuizzes?.length ?? 0 },
            { label: 'Done', value: `${done}/${total}` },
            { label: 'Quiz avg', value: quizAvg !== null ? `${quizAvg}%` : '—' },
          ].map(s => (
            <Card key={s.label} className="flex-1 p-3 items-center">
              <Text className="text-lg font-bold text-gray-900">{s.value}</Text>
              <Text className="text-xs text-gray-400">{s.label}</Text>
            </Card>
          ))}
        </View>

        {/* Outline */}
        {course.outline && (
          <Card className="p-4 mb-4">
            <Text className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">
              Outline
            </Text>
            <Text className="text-sm text-gray-700 leading-5">{course.outline}</Text>
          </Card>
        )}

        {/* Navigation */}
        <View className="gap-3 mb-6">
          {navItems.map(item => (
            <TouchableOpacity
              key={item.label}
              onPress={() => router.push(item.href as any)}
            >
              <Card className="px-4 py-4 flex-row items-center gap-4">
                <View className="w-10 h-10 bg-indigo-50 rounded-xl items-center justify-center">
                  <Ionicons name={item.icon} size={20} color="#4f46e5" />
                </View>
                <View className="flex-1">
                  <Text className="font-semibold text-gray-900">{item.label}</Text>
                  <Text className="text-xs text-gray-400 mt-0.5">{item.sub}</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#d1d5db" />
              </Card>
            </TouchableOpacity>
          ))}
        </View>

        {/* Prompt */}
        <Card className="p-4">
          <Text className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">
            Learning prompt
          </Text>
          <Text className="text-sm text-gray-700 leading-5">{course.prompt}</Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  )
}
