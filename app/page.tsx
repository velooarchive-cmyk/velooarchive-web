'use client'

import { AuthProvider } from '@/lib/auth-context'
import { ChatProvider } from '@/lib/chat-context'
import { MainApp } from '@/components/main-app'

export default function HomePage() {
  return (
    <AuthProvider>
      <ChatProvider>
        <MainApp />
      </ChatProvider>
    </AuthProvider>
  )
}
