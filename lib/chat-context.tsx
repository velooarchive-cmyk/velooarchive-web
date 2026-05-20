'use client'

import { createContext, ReactNode, useContext, useEffect, useState } from 'react'
import { ALL_TOOLS, Category, ChatMessage, SavedChat } from './types'

interface ChatContextType {
  chats: SavedChat[]
  isLoading: boolean
  saveChat: (data: {
    title: string
    category: Category
    toolId: string
    toolName: string
    creditsSpent: number
    messages: ChatMessage[]
    id?: string
    userId?: string
  }) => SavedChat
  upsertChat: (chat: SavedChat) => void
  deleteChat: (chatId: string) => void
  getChat: (chatId: string) => SavedChat | undefined
  searchChats: (query: string) => SavedChat[]
}

const ChatContext = createContext<ChatContextType | undefined>(undefined)

function hydrateChat(chat: SavedChat): SavedChat {
  return {
    ...chat,
    createdAt: new Date(chat.createdAt),
    updatedAt: new Date(chat.updatedAt),
    messages: chat.messages.map((message) => ({
      ...message,
      timestamp: new Date(message.timestamp),
    })),
  }
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const [chats, setChats] = useState<SavedChat[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const savedChats = localStorage.getItem('velooarchive_chats')

    if (savedChats) {
      try {
        const parsed = JSON.parse(savedChats) as SavedChat[]
        setChats(parsed.map(hydrateChat))
      } catch {
        localStorage.removeItem('velooarchive_chats')
      }
    }

    setIsLoading(false)
  }, [])

  const persistChats = (nextChats: SavedChat[]) => {
    localStorage.setItem('velooarchive_chats', JSON.stringify(nextChats))
  }

  const upsertChat = (chat: SavedChat) => {
    setChats((current) => {
      const exists = current.some((item) => item.id === chat.id)
      const nextChats = exists
        ? current.map((item) => (item.id === chat.id ? hydrateChat(chat) : item))
        : [hydrateChat(chat), ...current]

      const sorted = [...nextChats].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
      persistChats(sorted)
      return sorted
    })
  }

  const saveChat = (data: {
    title: string
    category: Category
    toolId: string
    toolName: string
    creditsSpent: number
    messages: ChatMessage[]
    id?: string
    userId?: string
  }) => {
    const now = new Date()
    const nextChat: SavedChat = {
      id: data.id || crypto.randomUUID(),
      userId: data.userId || 'local-user',
      title: data.title || `${data.toolName} - ${now.toLocaleDateString()}`,
      category: data.category,
      toolId: data.toolId,
      toolName: data.toolName,
      creditsSpent: data.creditsSpent,
      messages: data.messages,
      createdAt: now,
      updatedAt: now,
    }

    upsertChat(nextChat)
    return nextChat
  }

  const deleteChat = (chatId: string) => {
    setChats((current) => {
      const nextChats = current.filter((chat) => chat.id !== chatId)
      persistChats(nextChats)
      return nextChats
    })
  }

  const getChat = (chatId: string) => {
    return chats.find((chat) => chat.id === chatId)
  }

  const searchChats = (query: string) => {
    if (!query.trim()) return chats

    const normalizedQuery = query.toLowerCase()

    return chats.filter(
      (chat) =>
        chat.title.toLowerCase().includes(normalizedQuery) ||
        chat.toolName.toLowerCase().includes(normalizedQuery) ||
        chat.messages.some((message) => message.content.toLowerCase().includes(normalizedQuery))
    )
  }

  return (
    <ChatContext.Provider value={{ chats, isLoading, saveChat, upsertChat, deleteChat, getChat, searchChats }}>
      {children}
    </ChatContext.Provider>
  )
}

export function useChats() {
  const context = useContext(ChatContext)

  if (context === undefined) {
    throw new Error('useChats must be used within a ChatProvider')
  }

  return context
}

export function groupChatsByDate(chats: SavedChat[]): Record<string, SavedChat[]> {
  const groups: Record<string, SavedChat[]> = {}
  const today = new Date()
  const yesterday = new Date(today)
  const lastWeek = new Date(today)

  yesterday.setDate(yesterday.getDate() - 1)
  lastWeek.setDate(lastWeek.getDate() - 7)

  chats.forEach((chat) => {
    const chatDate = new Date(chat.updatedAt)
    let key: string

    if (chatDate.toDateString() === today.toDateString()) {
      key = 'Today'
    } else if (chatDate.toDateString() === yesterday.toDateString()) {
      key = 'Yesterday'
    } else if (chatDate > lastWeek) {
      key = 'This Week'
    } else {
      key = chatDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    }

    if (!groups[key]) {
      groups[key] = []
    }

    groups[key].push(chat)
  })

  return groups
}

export function getToolById(toolId: string) {
  return ALL_TOOLS.find((tool) => tool.id === toolId)
}
