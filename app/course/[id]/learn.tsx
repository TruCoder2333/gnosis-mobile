import React, { useState } from 'react'
import {
  Image,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useCoursesStore } from '../../../src/store/useCourseStore'
import { sendChat } from '../../../src/api/client'
import { ProgressBar } from '../../../src/components/ProgressBar'
import { Card } from '../../../src/components/Card'
import type { GeneratedLesson } from '../../../src/types'

interface TutorMessage { role: 'user' | 'assistant'; content: string }

export default function LearnScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { courses, completedLessons, toggleLessonComplete } = useCoursesStore()
  const course = courses.find(c => c.id === id)

  const [activeLessonId, setActiveLessonId] = useState<string | null>(null)
  const [chatOpen, setChatOpen] = useState(false)
  const [chatMessages, setChatMessages] = useState<TutorMessage[]>([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const sessionId = React.useRef(`session-${Date.now()}`).current

  if (!course) return null

  const lessons = course.generatedLessons ?? []
  const activeLesson: GeneratedLesson | undefined =
    lessons.find(l => l.id === activeLessonId) ?? lessons[0]
  const completedIds = completedLessons[course.id] ?? []
  const progressPct = lessons.length ? Math.round((completedIds.length / lessons.length) * 100) : 0

  async function handleSendChat() {
    const text = chatInput.trim()
    if (!text || chatLoading) return
    setChatMessages(prev => [...prev, { role: 'user', content: text }])
    setChatInput('')
    setChatLoading(true)
    try {
      const lessonContext = activeLesson
        ? `Lesson: ${activeLesson.title}\n${activeLesson.content.slice(0, 300)}`
        : undefined
      const res = await sendChat({
        message: text,
        session_id: sessionId,
        course_system_prompt: course.systemPrompt,
        lesson_context: lessonContext,
      })
      setChatMessages(prev => [...prev, { role: 'assistant', content: res.response }])
    } catch {
      setChatMessages(prev => [
        ...prev,
        { role: 'assistant', content: 'Could not reach the tutor. Check your connection.' },
      ])
    } finally {
      setChatLoading(false)
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['top']}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 py-3 bg-gray-950">
        <TouchableOpacity onPress={() => router.back()} className="flex-row items-center gap-1">
          <Ionicons name="chevron-back" size={20} color="#9ca3af" />
          <Text className="text-gray-400 text-sm">Back</Text>
        </TouchableOpacity>
        <View className="flex-1 mx-4">
          <ProgressBar value={progressPct} color="bg-indigo-500" />
          <Text className="text-xs text-gray-500 text-center mt-0.5">
            {completedIds.length}/{lessons.length}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setChatOpen(true)}
          className="flex-row items-center gap-1.5 bg-indigo-600 px-3 py-1.5 rounded-lg"
        >
          <Ionicons name="chatbubble-outline" size={16} color="white" />
          <Text className="text-white text-sm font-medium">Tutor</Text>
        </TouchableOpacity>
      </View>

      <View className="flex-1 flex-row">
        {/* Lesson list sidebar */}
        <View className="w-1/3 bg-white border-r border-gray-100">
          <ScrollView>
            {lessons.map((lesson, idx) => {
              const isActive = lesson.id === (activeLessonId ?? lessons[0]?.id)
              const isDone = completedIds.includes(lesson.id)
              return (
                <TouchableOpacity
                  key={lesson.id}
                  onPress={() => setActiveLessonId(lesson.id)}
                  className={`px-3 py-3 border-b border-gray-50 ${isActive ? 'bg-indigo-50' : ''}`}
                >
                  <View className="flex-row items-start gap-2">
                    <Text className="text-xs text-gray-300 mt-0.5 w-4">{idx + 1}</Text>
                    <View className="flex-1">
                      <Text
                        className={`text-xs font-medium leading-4 ${isActive ? 'text-indigo-700' : 'text-gray-700'}`}
                        numberOfLines={3}
                      >
                        {lesson.title}
                      </Text>
                      <Text className="text-xs text-gray-400 mt-0.5 capitalize">
                        {lesson.duration}m
                      </Text>
                    </View>
                    {isDone && <Ionicons name="checkmark-circle" size={14} color="#10b981" />}
                  </View>
                </TouchableOpacity>
              )
            })}
          </ScrollView>
        </View>

        {/* Lesson content */}
        <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 40 }}>
          {activeLesson ? (
            <>
              {/* Lesson image */}
              {activeLesson.image_data && (
                <Image
                  source={{ uri: `data:image/png;base64,${activeLesson.image_data}` }}
                  className="w-full h-48"
                  resizeMode="cover"
                />
              )}
              {activeLesson.image_url && (
                <Image
                  source={{ uri: activeLesson.image_url }}
                  className="w-full h-48"
                  resizeMode="cover"
                />
              )}

              {/* Video placeholder */}
              {activeLesson.type === 'video' && (
                <View className="w-full h-36 bg-gray-950 items-center justify-center">
                  <Ionicons name="play-circle-outline" size={48} color="#374151" />
                  <Text className="text-gray-500 text-xs mt-1">{activeLesson.video_prompt ?? 'Video'}</Text>
                </View>
              )}

              <View className="p-4">
                <Text className="text-xs text-gray-400 uppercase tracking-wide mb-1 capitalize">
                  {activeLesson.type} · {activeLesson.duration} min
                </Text>
                <Text className="text-xl font-bold text-gray-900 mb-4">{activeLesson.title}</Text>
                <Text className="text-sm text-gray-700 leading-6">{activeLesson.content}</Text>

                {/* Complete button */}
                <TouchableOpacity
                  onPress={() => toggleLessonComplete(course.id, activeLesson.id)}
                  className={`mt-5 flex-row items-center gap-2 px-4 py-2.5 rounded-lg border self-start ${
                    completedIds.includes(activeLesson.id)
                      ? 'bg-emerald-50 border-emerald-200'
                      : 'bg-white border-gray-200'
                  }`}
                >
                  <Ionicons
                    name={completedIds.includes(activeLesson.id) ? 'checkmark-circle' : 'ellipse-outline'}
                    size={18}
                    color={completedIds.includes(activeLesson.id) ? '#10b981' : '#9ca3af'}
                  />
                  <Text className={`text-sm font-medium ${
                    completedIds.includes(activeLesson.id) ? 'text-emerald-700' : 'text-gray-600'
                  }`}>
                    {completedIds.includes(activeLesson.id) ? 'Completed' : 'Mark as complete'}
                  </Text>
                </TouchableOpacity>

                {/* Exercise */}
                {activeLesson.is_exercise && activeLesson.exercise_question && (
                  <Card className="mt-4 p-4 bg-amber-50 border-amber-200">
                    <Text className="text-sm font-semibold text-amber-800 mb-2">Exercise</Text>
                    <Text className="text-sm text-gray-700 mb-3">{activeLesson.exercise_question}</Text>
                    <View className="flex-row gap-2">
                      <TextInput
                        className="flex-1 bg-white border border-amber-200 rounded-lg px-3 py-2 text-sm"
                        placeholder="Your answer…"
                        placeholderTextColor="#9ca3af"
                        value={chatInput}
                        onChangeText={setChatInput}
                      />
                      <TouchableOpacity
                        className="bg-amber-500 px-4 rounded-lg items-center justify-center"
                        onPress={() => {
                          setChatOpen(true)
                          handleSendChat()
                        }}
                      >
                        <Text className="text-white font-medium text-sm">Submit</Text>
                      </TouchableOpacity>
                    </View>
                  </Card>
                )}
              </View>
            </>
          ) : (
            <View className="flex-1 items-center justify-center p-12">
              <Ionicons name="book-outline" size={40} color="#d1d5db" />
              <Text className="text-gray-400 text-sm mt-2">Select a lesson to begin</Text>
            </View>
          )}
        </ScrollView>
      </View>

      {/* Chat modal */}
      <Modal visible={chatOpen} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView className="flex-1 bg-white" edges={['top']}>
          <KeyboardAvoidingView
            className="flex-1"
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            {/* Modal header */}
            <View className="flex-row items-center justify-between px-5 py-4 bg-gray-950">
              <View>
                <Text className="text-white font-semibold">AI Tutor</Text>
                <Text className="text-gray-500 text-xs">Ask anything about this lesson</Text>
              </View>
              <TouchableOpacity onPress={() => setChatOpen(false)}>
                <Ionicons name="close" size={24} color="#9ca3af" />
              </TouchableOpacity>
            </View>

            {/* Messages */}
            <ScrollView
              className="flex-1 bg-gray-50 px-4 py-4"
              contentContainerStyle={{ gap: 10 }}
            >
              {chatMessages.length === 0 && (
                <View className="items-center mt-16">
                  <View className="w-14 h-14 bg-indigo-100 rounded-full items-center justify-center">
                    <Ionicons name="chatbubbles-outline" size={28} color="#4f46e5" />
                  </View>
                  <Text className="text-gray-400 text-sm mt-3 text-center">
                    Ask your tutor anything about this lesson.
                  </Text>
                </View>
              )}
              {chatMessages.map((msg, i) => (
                <View
                  key={i}
                  className={`${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <View
                    className={`max-w-[85%] px-4 py-3 rounded-2xl ${
                      msg.role === 'user'
                        ? 'bg-indigo-600 rounded-br-sm'
                        : 'bg-white border border-gray-200 rounded-bl-sm'
                    }`}
                  >
                    <Text
                      className={`text-sm leading-5 ${
                        msg.role === 'user' ? 'text-white' : 'text-gray-800'
                      }`}
                    >
                      {msg.content}
                    </Text>
                  </View>
                </View>
              ))}
              {chatLoading && (
                <View className="items-start">
                  <View className="bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-4 py-3">
                    <ActivityIndicator size="small" color="#6b7280" />
                  </View>
                </View>
              )}
            </ScrollView>

            {/* Input */}
            <View className="flex-row items-center gap-2 p-3 bg-white border-t border-gray-100">
              <TextInput
                className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm"
                placeholder="Ask your tutor…"
                placeholderTextColor="#9ca3af"
                value={chatInput}
                onChangeText={setChatInput}
                onSubmitEditing={handleSendChat}
                returnKeyType="send"
              />
              <TouchableOpacity
                onPress={handleSendChat}
                disabled={chatLoading || !chatInput.trim()}
                className={`w-10 h-10 rounded-xl items-center justify-center ${
                  chatLoading || !chatInput.trim() ? 'bg-indigo-300' : 'bg-indigo-600'
                }`}
              >
                <Ionicons name="send" size={16} color="white" />
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  )
}
