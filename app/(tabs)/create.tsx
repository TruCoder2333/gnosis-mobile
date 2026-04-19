import React, { useState } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { generateCourse } from '../../src/api/client'
import { useCoursesStore } from '../../src/store/useCourseStore'
import { Card } from '../../src/components/Card'
import type { Course } from '../../src/types'

type Difficulty = 'beginner' | 'intermediate' | 'advanced'
type Style = 'video' | 'text' | 'mixed' | 'interactive'
type Scope = 'introduction' | 'comprehensive' | 'deep-dive'

function Selector<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: T[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <View className="mb-4">
      <Text className="text-sm font-medium text-gray-700 mb-2">{label}</Text>
      <View className="flex-row flex-wrap gap-2">
        {options.map(opt => (
          <TouchableOpacity
            key={opt}
            onPress={() => onChange(opt)}
            className={`px-3 py-1.5 rounded-full border ${
              value === opt
                ? 'bg-indigo-600 border-indigo-600'
                : 'bg-white border-gray-200'
            }`}
          >
            <Text
              className={`text-sm capitalize font-medium ${
                value === opt ? 'text-white' : 'text-gray-600'
              }`}
            >
              {opt}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  )
}

export default function CreateScreen() {
  const router = useRouter()
  const { addCourse } = useCoursesStore()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [prompt, setPrompt] = useState('')
  const [category, setCategory] = useState('language')
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner')
  const [style, setStyle] = useState<Style>('mixed')
  const [scope, setScope] = useState<Scope>('introduction')
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const inputCls =
    'bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 w-full'

  async function handleGenerate() {
    if (!title.trim() || !prompt.trim()) return
    setGenerating(true)
    setError(null)
    try {
      const data = await generateCourse({
        title,
        description,
        difficulty,
        style,
        scope,
        prompt,
        knowledge_base: [],
      })

      const course: Course = {
        id: Date.now().toString(),
        title: title.charAt(0).toUpperCase() + title.slice(1),
        description: description.charAt(0).toUpperCase() + description.slice(1),
        category,
        progress: 0,
        lessons: data.lessons.length,
        created: new Date().toISOString().split('T')[0],
        difficulty,
        style,
        scope,
        prompt,
        knowledgeBase: [],
        currentLesson: 0,
        totalLessons: data.lessons.length,
        quizScore: 0,
        outline: data.outline,
        systemPrompt: data.system_prompt,
        generatedLessons: data.lessons,
        generatedQuizzes: data.quizzes,
      }

      addCourse(course)
      // Reset form
      setTitle(''); setDescription(''); setPrompt('')
      router.push({ pathname: '/course/[id]', params: { id: course.id } })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setGenerating(false)
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['top']}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 20, paddingBottom: 60 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-6">
            <Text className="text-3xl font-bold text-gray-900">Create course</Text>
            <Text className="text-gray-500 text-sm mt-1">
              AI generates lessons, images, and quizzes for you
            </Text>
          </View>

          <Card className="p-5">
            {/* Title */}
            <Text className="text-sm font-medium text-gray-700 mb-1.5">Course title</Text>
            <TextInput
              className={`${inputCls} mb-4`}
              placeholder="e.g. Introduction to machine learning"
              placeholderTextColor="#9ca3af"
              value={title}
              onChangeText={setTitle}
            />

            {/* Description */}
            <Text className="text-sm font-medium text-gray-700 mb-1.5">Short description</Text>
            <TextInput
              className={`${inputCls} mb-4`}
              placeholder="One or two sentences"
              placeholderTextColor="#9ca3af"
              value={description}
              onChangeText={setDescription}
            />

            {/* Prompt */}
            <Text className="text-sm font-medium text-gray-700 mb-1.5">
              Learning prompt <Text className="text-gray-400 font-normal">(required)</Text>
            </Text>
            <TextInput
              className={`${inputCls} mb-1`}
              placeholder="Describe what you want to learn, your goals, and current knowledge level…"
              placeholderTextColor="#9ca3af"
              value={prompt}
              onChangeText={setPrompt}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
              style={{ minHeight: 110 }}
            />
            <Text className="text-xs text-gray-400 mb-5">
              More detail = better tailored course.
            </Text>

            <Selector
              label="Difficulty"
              options={['beginner', 'intermediate', 'advanced'] as Difficulty[]}
              value={difficulty}
              onChange={setDifficulty}
            />
            <Selector
              label="Style"
              options={['text', 'video', 'mixed', 'interactive'] as Style[]}
              value={style}
              onChange={setStyle}
            />
            <Selector
              label="Scope"
              options={['introduction', 'comprehensive', 'deep-dive'] as Scope[]}
              value={scope}
              onChange={setScope}
            />

            {error && (
              <View className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
                <Text className="text-red-700 text-sm">{error}</Text>
              </View>
            )}

            <TouchableOpacity
              onPress={handleGenerate}
              disabled={generating || !title.trim() || !prompt.trim()}
              className={`rounded-xl py-3.5 flex-row items-center justify-center gap-2 ${
                generating || !title.trim() || !prompt.trim()
                  ? 'bg-indigo-300'
                  : 'bg-indigo-600'
              }`}
            >
              {generating ? (
                <>
                  <ActivityIndicator color="white" size="small" />
                  <Text className="text-white font-semibold">Generating…</Text>
                </>
              ) : (
                <>
                  <Ionicons name="flash-outline" size={18} color="white" />
                  <Text className="text-white font-semibold">Generate with AI</Text>
                </>
              )}
            </TouchableOpacity>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
