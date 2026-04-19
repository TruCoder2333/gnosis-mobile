import React from 'react'
import { ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useCoursesStore } from '../../src/store/useCourseStore'
import { ProgressBar } from '../../src/components/ProgressBar'
import { Card } from '../../src/components/Card'

type StatItem = { label: string; value: string | number; color: string }

export default function DashboardScreen() {
  const router = useRouter()
  const { courses, completedLessons, courseQuizAvg } = useCoursesStore()

  const totalProgress =
    courses.length
      ? Math.round(courses.reduce((s, c) => s + c.progress, 0) / courses.length)
      : 0
  const activeCourses = courses.filter(c => c.progress > 0 && c.progress < 100).length
  const completedCourses = courses.filter(c => c.progress === 100).length

  const stats: StatItem[] = [
    { label: 'Avg progress', value: `${totalProgress}%`, color: 'text-indigo-600' },
    { label: 'Courses', value: courses.length, color: 'text-sky-600' },
    { label: 'In progress', value: activeCourses, color: 'text-amber-600' },
    { label: 'Completed', value: completedCourses, color: 'text-emerald-600' },
  ]

  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['top']}>
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        {/* Header */}
        <View className="mb-6">
          <Text className="text-3xl font-bold text-gray-900">gnosis</Text>
          <Text className="text-gray-500 mt-1">Your learning dashboard</Text>
        </View>

        {/* Stats grid */}
        <View className="flex-row flex-wrap gap-3 mb-6">
          {stats.map(s => (
            <Card key={s.label} className="flex-1 min-w-[44%] p-4 items-center">
              <Text className={`text-2xl font-bold ${s.color}`}>{s.value}</Text>
              <Text className="text-xs text-gray-500 mt-0.5">{s.label}</Text>
            </Card>
          ))}
        </View>

        {/* Quick actions */}
        <Text className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
          Quick actions
        </Text>
        <TouchableOpacity
          className="bg-indigo-600 rounded-xl px-5 py-3.5 flex-row items-center gap-3 mb-2"
          onPress={() => router.push('/(tabs)/create')}
        >
          <Ionicons name="add-circle-outline" size={20} color="white" />
          <Text className="text-white font-semibold">Create new course</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="bg-white border border-gray-200 rounded-xl px-5 py-3.5 flex-row items-center gap-3 mb-6"
          onPress={() => router.push('/(tabs)/courses')}
        >
          <Ionicons name="book-outline" size={20} color="#6b7280" />
          <Text className="text-gray-700 font-medium">Browse courses</Text>
        </TouchableOpacity>

        {/* Recent courses */}
        <Text className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
          Recent courses
        </Text>
        {courses.length === 0 ? (
          <Card className="p-10 items-center">
            <Ionicons name="book-outline" size={32} color="#d1d5db" />
            <Text className="text-gray-400 text-sm mt-2">No courses yet</Text>
          </Card>
        ) : (
          <View className="gap-3">
            {courses.slice(0, 5).map(course => {
              const done = completedLessons[course.id]?.length ?? 0
              const total = course.generatedLessons?.length ?? course.lessons
              const pct = total ? Math.round((done / total) * 100) : 0
              return (
                <TouchableOpacity
                  key={course.id}
                  onPress={() => router.push({ pathname: '/course/[id]', params: { id: course.id } })}
                >
                  <Card className="p-4 flex-row items-center gap-4">
                    <View className="flex-1">
                      <Text className="font-semibold text-gray-900" numberOfLines={1}>{course.title}</Text>
                      <Text className="text-xs text-gray-400 capitalize mt-0.5">
                        {course.difficulty} · {course.scope}
                      </Text>
                      <ProgressBar value={pct} className="mt-2" />
                    </View>
                    <View className="items-end">
                      <Text className="text-sm font-bold text-indigo-600">{pct}%</Text>
                      <Ionicons name="chevron-forward" size={16} color="#d1d5db" />
                    </View>
                  </Card>
                </TouchableOpacity>
              )
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}
