import React from 'react'
import { View } from 'react-native'

export function ProgressBar({
  value,
  className = '',
  color = 'bg-indigo-500',
}: {
  value: number          // 0–100
  className?: string
  color?: string
}) {
  return (
    <View className={`w-full h-1.5 bg-gray-200 rounded-full overflow-hidden ${className}`}>
      <View
        className={`h-full ${color} rounded-full`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </View>
  )
}
