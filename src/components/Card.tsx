import React from 'react'
import { View, type ViewProps } from 'react-native'

export function Card({ children, className = '', ...props }: ViewProps & { className?: string }) {
  return (
    <View
      className={`bg-white rounded-2xl border border-gray-200 ${className}`}
      {...props}
    >
      {children}
    </View>
  )
}
