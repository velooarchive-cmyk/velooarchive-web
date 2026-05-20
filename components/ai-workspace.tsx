'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { useChats } from '@/lib/chat-context'
import { Category, Tool, ChatMessage, SavedChat } from '@/lib/types'
import { CategorySelector, ToolSelector } from '@/components/tool-selector'
import { AIGenerator } from '@/components/ai-generator'
import { CreditHeader } from '@/components/credits'
import { ChatHistoryDrawer } from '@/components/chat-history'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Sparkles } from 'lucide-react'

interface AIWorkspaceProps {
  initialCategory?: Category
  initialTool?: Tool
  initialChat?: SavedChat
}

export function AIWorkspace({ initialCategory, initialTool, initialChat }: AIWorkspaceProps) {
  const { user } = useAuth()
  const { saveChat } = useChats()
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(initialCategory || null)
  const [selectedTool, setSelectedTool] = useState<Tool | null>(initialTool || null)
  const [step, setStep] = useState<'category' | 'tool' | 'generate'>(
    initialTool ? 'generate' : initialCategory ? 'tool' : 'category'
  )

  // Handle continuing from a saved chat
  useEffect(() => {
    if (initialChat) {
      const tool = { 
        id: initialChat.toolId, 
        name: initialChat.toolName,
        category: initialChat.category,
        creditCost: initialChat.creditsSpent,
        placeholder: ''
      } as Tool
      setSelectedCategory(initialChat.category)
      setSelectedTool(tool)
      setStep('generate')
    }
  }, [initialChat])

  const handleCategorySelect = (category: Category) => {
    setSelectedCategory(category)
    setSelectedTool(null)
    setStep('tool')
  }

  const handleToolSelect = (tool: Tool) => {
    setSelectedTool(tool)
    setStep('generate')
  }

  const handleReset = () => {
    setSelectedCategory(null)
    setSelectedTool(null)
    setStep('category')
  }

  const handleBack = () => {
    if (step === 'generate') {
      setStep('tool')
    } else if (step === 'tool') {
      setSelectedCategory(null)
      setStep('category')
    }
  }

  const handleSaveChat = (messages: ChatMessage[]) => {
    if (!selectedTool || !selectedCategory) return
    
    saveChat({
      title: `${selectedTool.name} - ${new Date().toLocaleDateString()}`,
      category: selectedCategory,
      toolId: selectedTool.id,
      toolName: selectedTool.name,
      creditsSpent: selectedTool.creditCost,
      messages,
    })
  }

  const renderStepIndicator = () => (
    <div className="flex items-center gap-2 text-sm">
      <span className={step === 'category' ? 'text-primary' : 'text-muted-foreground'}>
        Category
      </span>
      <span className="text-muted-foreground">/</span>
      <span className={step === 'tool' ? 'text-primary' : 'text-muted-foreground'}>
        Tool
      </span>
      <span className="text-muted-foreground">/</span>
      <span className={step === 'generate' ? 'text-primary' : 'text-muted-foreground'}>
        Generate
      </span>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header with Credits */}
      <CreditHeader />

      {/* Navigation */}
      <div className="flex items-center justify-between">
        {step !== 'category' ? (
          <Button 
            variant="ghost" 
            onClick={handleBack}
            className="rounded-xl"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        ) : (
          <div />
        )}
        {renderStepIndicator()}
        <ChatHistoryDrawer />
      </div>

      {/* Step Content */}
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
        {step === 'category' && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-foreground mb-2">
                What would you like to create?
              </h2>
              <p className="text-muted-foreground">
                Choose a category to get started
              </p>
            </div>
            <CategorySelector
              selected={selectedCategory}
              onSelect={handleCategorySelect}
            />
          </div>
        )}

        {step === 'tool' && selectedCategory && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-foreground mb-2">
                Select a tool
              </h2>
              <p className="text-muted-foreground">
                {selectedCategory === 'vintedhelp' 
                  ? 'Tools to help you sell on Vinted'
                  : 'Build your brand with AI'}
              </p>
            </div>
            <ToolSelector
              category={selectedCategory}
              selected={selectedTool}
              onSelect={handleToolSelect}
            />
          </div>
        )}

        {step === 'generate' && selectedTool && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-foreground">
                  {selectedTool.name}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {selectedTool.creditCost} credit{selectedTool.creditCost > 1 ? 's' : ''} per generation
                </p>
              </div>
            </div>
            <AIGenerator
              tool={selectedTool}
              onReset={handleReset}
              onSaveChat={handleSaveChat}
            />
          </div>
        )}
      </div>
    </div>
  )
}
