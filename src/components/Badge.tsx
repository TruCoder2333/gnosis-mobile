import React from 'react'
import { Text, View } from 'react-native'

type Color = 'indigo' | 'emerald' | 'amber' | 'red' | 'sky' | 'purple' | 'gray'

const colorMap: Record<Color, string> = {
  indigo:  'bg-indigo-100',
  emerald: 'bg-emerald-100',
  amber:   'bg-amber-100',
  red:     'bg-red-100',
  sky:     'bg-sky-100',
  purple:  'bg-purple-100',
  gray:    'bg-gray-100',
}

const textMap: Record<Color, string> = {
  indigo:  'text-indigo-700',
  emerald: 'text-emerald-700',
  amber:   'text-amber-700',
  red:     'text-red-700',
  sky:     'text-sky-700',
  purple:  'text-purple-700',
  gray:    'text-gray-600',
}

const difficultyColor: Record<string, Color> = {
  beginner:     'emerald',
  intermediate: 'amber',
  advanced:     'red',
}

export function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const color = difficultyColor[difficulty] ?? 'gray'
  return <Badge label={difficulty} color={color} />
}

export function Badge({ label, color = 'gray' }: { label: string; color?: Color }) {
  return (
    <View className={`${colorMap[color]} rounded-full px-2.5 py-0.5`}>
      <Text className={`${textMap[color]} text-xs font-medium capitalize`}>{label}</Text>
    </View>
  )
}
