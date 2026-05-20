'use client'

import { useState } from 'react'
import { Category, Tool, VINTED_TOOLS, BRAND_TOOLS } from '@/lib/types'
import { cn } from '@/lib/utils'
import { ShoppingBag, Palette, ChevronDown, Check } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface CategorySelectorProps {
  selected: Category | null
  onSelect: (category: Category) => void
}

export function CategorySelector({ selected, onSelect }: CategorySelectorProps) {
  const categories = [
    {
      id: 'vintedhelp' as Category,
      name: 'VintedHelp',
      description: 'Tools for Vinted sellers',
      icon: ShoppingBag,
      toolCount: VINTED_TOOLS.length,
    },
    {
      id: 'brandbuilder' as Category,
      name: 'BrandBuilder',
      description: 'Build your brand identity',
      icon: Palette,
      toolCount: BRAND_TOOLS.length,
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {categories.map((category) => {
        const Icon = category.icon
        const isSelected = selected === category.id
        
        return (
          <button
            key={category.id}
            onClick={() => onSelect(category.id)}
            className={cn(
              'glass-card glass-card-hover rounded-2xl p-6 text-left transition-all',
              isSelected && 'ring-2 ring-primary glow-accent'
            )}
          >
            <div className="flex items-start justify-between">
              <div className={cn(
                'w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors',
                isSelected ? 'bg-primary text-primary-foreground' : 'bg-secondary text-foreground'
              )}>
                <Icon className="w-6 h-6" />
              </div>
              {isSelected && (
                <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                  <Check className="w-4 h-4 text-primary-foreground" />
                </div>
              )}
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-1">{category.name}</h3>
            <p className="text-sm text-muted-foreground mb-2">{category.description}</p>
            <p className="text-xs text-muted-foreground">{category.toolCount} tools available</p>
          </button>
        )
      })}
    </div>
  )
}

interface ToolSelectorProps {
  category: Category
  selected: Tool | null
  onSelect: (tool: Tool) => void
}

export function ToolSelector({ category, selected, onSelect }: ToolSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const tools = category === 'vintedhelp' ? VINTED_TOOLS : BRAND_TOOLS

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <button className="w-full glass-card rounded-xl p-4 flex items-center justify-between hover:bg-secondary/50 transition-colors">
          <span className={cn(
            'text-left',
            selected ? 'text-foreground' : 'text-muted-foreground'
          )}>
            {selected ? selected.name : 'Select a tool...'}
          </span>
          <ChevronDown className={cn(
            'w-4 h-4 text-muted-foreground transition-transform',
            isOpen && 'rotate-180'
          )} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        className="w-[var(--radix-dropdown-menu-trigger-width)] max-h-80 overflow-y-auto bg-card border-border"
        align="start"
      >
        {tools.map((tool) => (
          <DropdownMenuItem
            key={tool.id}
            onClick={() => {
              onSelect(tool)
              setIsOpen(false)
            }}
            className={cn(
              'flex items-center justify-between cursor-pointer',
              selected?.id === tool.id && 'bg-primary/10'
            )}
          >
            <span>{tool.name}</span>
            <span className="text-xs text-muted-foreground ml-2">
              {tool.creditCost} {tool.creditCost === 1 ? 'credit' : 'credits'}
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

// Mobile-friendly card grid for tools
interface ToolCardGridProps {
  category: Category
  selected: Tool | null
  onSelect: (tool: Tool) => void
}

export function ToolCardGrid({ category, selected, onSelect }: ToolCardGridProps) {
  const tools = category === 'vintedhelp' ? VINTED_TOOLS : BRAND_TOOLS

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2">
      {tools.map((tool) => {
        const isSelected = selected?.id === tool.id
        
        return (
          <button
            key={tool.id}
            onClick={() => onSelect(tool)}
            className={cn(
              'glass-card rounded-xl p-4 text-left transition-all',
              isSelected ? 'ring-2 ring-primary bg-primary/5' : 'hover:bg-secondary/50'
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-sm font-medium text-foreground">{tool.name}</span>
              <span className={cn(
                'text-xs px-2 py-0.5 rounded-full whitespace-nowrap',
                isSelected ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
              )}>
                {tool.creditCost} cr
              </span>
            </div>
          </button>
        )
      })}
    </div>
  )
}
