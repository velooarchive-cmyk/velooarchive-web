'use client'

import { createContext, ReactNode, useContext, useEffect, useState } from 'react'
import { DEFAULT_CREDITS } from './types'

interface User {
  id: string
  email: string
  name: string
  credits: number
}

interface StoredUser extends User {
  password?: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  signIn: (email: string, password: string) => Promise<boolean>
  signUp: (email: string, password: string) => Promise<boolean>
  signOut: () => void
  updateCredits: (newCredits: number) => void
  deductCredits: (amount: number) => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

function createNameFromEmail(email: string) {
  const [localPart] = email.split('@')
  const firstSegment = localPart.split(/[._-]/).filter(Boolean)[0] || 'User'

  return firstSegment.charAt(0).toUpperCase() + firstSegment.slice(1).toLowerCase()
}

function normalizeUser(user: Partial<StoredUser> & { email: string }): User {
  return {
    id: user.id || crypto.randomUUID(),
    email: user.email.toLowerCase(),
    name: user.name || createNameFromEmail(user.email),
    credits: Number(user.credits || 0),
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const savedUser = localStorage.getItem('velooarchive_user')

    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser)
        const normalized = normalizeUser(parsed)

        setUser(normalized)
        localStorage.setItem('velooarchive_user', JSON.stringify(normalized))
      } catch {
        localStorage.removeItem('velooarchive_user')
      }
    }

    setIsLoading(false)
  }, [])

  const signIn = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true)

    try {
      await new Promise((resolve) => setTimeout(resolve, 450))

      const existingUsers = JSON.parse(localStorage.getItem('velooarchive_users') || '{}') as Record<
        string,
        StoredUser
      >
      const key = email.toLowerCase()
      const existingUser = existingUsers[key]

      if (existingUser && existingUser.password === password) {
        const userData = normalizeUser(existingUser)
        setUser(userData)
        localStorage.setItem('velooarchive_user', JSON.stringify(userData))
        return true
      }

      return false
    } finally {
      setIsLoading(false)
    }
  }

  const signUp = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true)

    try {
      await new Promise((resolve) => setTimeout(resolve, 450))

      const existingUsers = JSON.parse(localStorage.getItem('velooarchive_users') || '{}') as Record<
        string,
        StoredUser
      >
      const key = email.toLowerCase()

      if (existingUsers[key]) {
        return false
      }

      const newUser: StoredUser = {
        id: crypto.randomUUID(),
        email: key,
        name: createNameFromEmail(key),
        credits: DEFAULT_CREDITS,
        password,
      }

      existingUsers[key] = newUser
      localStorage.setItem('velooarchive_users', JSON.stringify(existingUsers))

      const userData = normalizeUser(newUser)
      setUser(userData)
      localStorage.setItem('velooarchive_user', JSON.stringify(userData))
      return true
    } finally {
      setIsLoading(false)
    }
  }

  const signOut = () => {
    setUser(null)
    localStorage.removeItem('velooarchive_user')
  }

  const updateCredits = (newCredits: number) => {
    if (!user) return

    const updatedUser = {
      ...user,
      credits: Math.max(0, Number(newCredits.toFixed(2))),
    }

    setUser(updatedUser)
    localStorage.setItem('velooarchive_user', JSON.stringify(updatedUser))

    const existingUsers = JSON.parse(localStorage.getItem('velooarchive_users') || '{}') as Record<
      string,
      StoredUser
    >

    if (existingUsers[user.email]) {
      existingUsers[user.email] = {
        ...existingUsers[user.email],
        ...updatedUser,
      }
      localStorage.setItem('velooarchive_users', JSON.stringify(existingUsers))
    }
  }

  const deductCredits = (amount: number): boolean => {
    if (!user || user.credits < amount) {
      return false
    }

    updateCredits(user.credits - amount)
    return true
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, signIn, signUp, signOut, updateCredits, deductCredits }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}
