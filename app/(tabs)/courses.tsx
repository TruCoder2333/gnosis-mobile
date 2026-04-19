import React from 'react'
import { ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useCoursesStore } from '../../src/store/useCourseStore'
import { DifficultyBadge, Badge } from '../../src/components/Badge'
import { ProgressBar } from '../../src/components/ProgressBar'
import { Card } from '../../src/components/Card'

export default function CoursesScreen() {
  const router = useRouter()
  const { courses, completedLessons } = useCoursesStore()

  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['top']}>
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        {/* Header */}
        <View className="flex-row items-center justify-between mb-6">
          <View>
            <Text className="text-3xl font-bold text-gray-900">My courses</Text>
            <Text className="text-gray-500 text-sm mt-1">
              {courses.length} course{courses.length !== 1 ? 's' : ''}
            </Text>
          </View>
          <TouchableOpacity
            className="bg-indigo-600 rounded-xl px-4 py-2.5 flex-row items-center gap-2"
            onPress={() => router.push('/(tabs)/create')}
          >
            <Ionicons name="add" size={18} color="white" />
            <Text className="text-white font-medium text-sm">New</Text>
          </TouchableOpacity>
        </View>

        {courses.length === 0 ? (
          <Card className="p-16 items-center">
            <Ionicons name="book-outline" size={40} color="#d1d5db" />
            <Text className="text-lg font-semibold text-gray-700 mt-4">No courses yet</Text>
            <Text className="text-gray-400 text-sm mt-1 text-center">
              Create your first AI-generated course to start learning
            </Text>
            <TouchableOpacity
              className="bg-indigo-600 rounded-xl px-5 py-2.5 mt-6"
              onPress={() => router.push('/(tabs)/create')}
            >
              <Text className="text-white font-medium">Create course</Text>
            </TouchableOpacity>
          </Card>
        ) : (
          <View className="gap-3">
            {courses.map(course => {
              const done = completedLessons[course.id]?.length ?? 0
              const total = course.generatedLessons?.length ?? course.lessons
              const pct = total ? Math.round((done / total) * 100) : 0

              return (
                <TouchableOpacity
                  key={course.id}
                  onPress={() => router.push({ pathname: '/course/[id]', params: { id: course.id } })}
                >
                  <Card className="overflow-hidden">
                    <View className="p-4">
                      <View className="flex-row items-start justify-between mb-2">
                        <Text className="font-semibold text-gray-900 flex-1 pr-2" numberOfLines={2}>
                          {course.title}
                        </Text>
                        <Text className="text-xs text-gray-400">{course.created}</Text>
                      </View>

                      {course.description ? (
                        <Text className="text-sm text-gray-500 mb-3" numberOfLines={2}>
                          {course.description}
                        </Text>
                      ) : null}

                      <View className="flex-row flex-wrap gap-1.5 mb-3">
                        <DifficultyBadge difficulty={course.difficulty} />
                        <Badge label={course.style} color="sky" />
                        <Badge label={course.scope} color="purple" />
                      </View>

                      <View className="flex-row items-center justify-between mb-1">
                        <Text className="text-xs text-gray-500">Progress</Text>
                        <Text className="text-xs font-semibold text-gray-700">{pct}%</Text>
                      </View>
                      <ProgressBar value={pct} />
                    </View>

                    <View className="border-t border-gray-100 px-4 py-3 flex-row items-center justify-between">
                      <Text className="text-xs text-gray-400">{total} lessons</Text>
                      <View className="flex-row items-center gap-1">
                        <Text className="text-sm font-medium text-indigo-600">Open</Text>
                        <Ionicons name="chevron-forward" size={14} color="#4f46e5" />
                      </View>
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
