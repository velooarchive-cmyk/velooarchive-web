'use client'

import { useState } from 'react'
import { BookmarkPlus, Coins, Loader2, PlusCircle, Send } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/lib/auth-context'
import { useAppConfig } from '@/lib/use-app-config'
import { ChatMessage, Tool } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

interface AIGeneratorProps {
  tool: Tool
  onReset: () => void
  onSaveChat: (messages: ChatMessage[]) => void
}

export function AIGenerator({ tool, onReset, onSaveChat }: AIGeneratorProps) {
  const { user, deductCredits } = useAuth()
  const { config, routeAvailable } = useAppConfig()
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])

  const hasEnoughCredits = Boolean(user && user.credits >= tool.creditCost)
  const aiReady = routeAvailable && config.openai.configured

  const handleGenerate = async () => {
    if (!user) {
      toast.error('Login required.')
      return
    }

    if (!input.trim()) {
      toast.error('Please enter your request.')
      return
    }

    if (!hasEnoughCredits) {
      toast.error('Buy credits to start generating.')
      return
    }

    if (!aiReady) {
      toast.error(config.openai.message || 'AI generation is not active yet.')
      return
    }

    setIsGenerating(true)

    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          userCredits: user.credits,
          category: tool.category,
          toolId: tool.id,
          creditCost: tool.creditCost,
          input,
        }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data?.error || 'Generation failed.')
      }

      const userMessage: ChatMessage = {
        role: 'user',
        content: input,
        timestamp: new Date(),
      }
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: data.output,
        timestamp: new Date(),
      }

      const deducted = deductCredits(tool.creditCost)

      if (!deducted) {
        throw new Error('Could not deduct credits.')
      }

      const nextMessages = [...messages, userMessage, assistantMessage]
      setMessages(nextMessages)
      setOutput(data.output)
      toast.success(`${tool.creditCost} credit${tool.creditCost === 1 ? '' : 's'} used.`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Generation failed.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSave = () => {
    if (messages.length > 0) {
      onSaveChat(messages)
      toast.success('Chat saved.')
    }
  }

  const handleNewChat = () => {
    setInput('')
    setOutput('')
    setMessages([])
    onReset()
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <label className="text-sm font-medium text-foreground">Your request</label>
        <Textarea
          placeholder={tool.placeholder}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          className="min-h-[140px] resize-none rounded-2xl border-white/10 bg-black/20 text-foreground placeholder:text-muted-foreground focus:border-primary/50"
          disabled={isGenerating}
        />
      </div>

      <div className="glass-card flex items-center justify-between rounded-2xl p-4">
        <div className="flex items-center gap-2">
          <Coins className="h-4 w-4 text-primary" />
          <span className="text-sm text-muted-foreground">
            Cost: <span className="font-medium text-foreground">{tool.creditCost}</span>
          </span>
        </div>
        {user && (
          <span className={cn('text-sm font-medium', hasEnoughCredits ? 'text-foreground' : 'text-destructive')}>
            Credits: {user.credits}
          </span>
        )}
      </div>

      {!aiReady && (
        <div className="glass-card rounded-2xl border-amber-300/20 bg-amber-400/5 p-4 text-sm text-amber-50/80">
          {config.openai.message || 'AI generation is not active yet.'}
        </div>
      )}

      <Button
        onClick={handleGenerate}
        disabled={isGenerating || !hasEnoughCredits || !input.trim() || !aiReady}
        className="magnetic-button h-14 w-full rounded-2xl bg-primary text-base font-medium text-primary-foreground hover:bg-primary/90"
      >
        {isGenerating ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <>
            <Send className="mr-2 h-5 w-5" />
            Generate with AI
          </>
        )}
      </Button>

      {output && (
        <div className="space-y-4">
          <div className="glass-card rounded-2xl p-6">
            <p className="whitespace-pre-wrap leading-relaxed text-foreground">{output}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={handleSave} className="rounded-2xl">
              <BookmarkPlus className="mr-2 h-4 w-4" />
              Save chat
            </Button>
            <Button variant="outline" onClick={handleNewChat} className="rounded-2xl border-white/10">
              <PlusCircle className="mr-2 h-4 w-4" />
              New chat
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
