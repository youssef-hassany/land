"use client"

import { useId, useState, type ReactNode } from "react"
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { cn } from "@/lib/utils"

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  description,
  type = "text",
  maxLength,
  className,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  description?: string
  type?: "text" | "url" | "email"
  maxLength?: number
  className?: string
}) {
  const id = useId()
  return (
    <Field className={className}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
      />
      {description && <FieldDescription>{description}</FieldDescription>}
    </Field>
  )
}

export function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  maxLength,
  rows = 4,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  maxLength?: number
  rows?: number
}) {
  const id = useId()
  return (
    <Field>
      <div className="flex items-baseline justify-between">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {maxLength && (
          <span className="text-xs text-muted-foreground tabular-nums">
            {value.length}/{maxLength}
          </span>
        )}
      </div>
      <Textarea
        id={id}
        value={value}
        rows={rows}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  )
}

/** Comma-separated list input, e.g. "React, TypeScript". */
export function TagsField({
  label,
  value,
  onChange,
  placeholder,
  description,
}: {
  label: string
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
  description?: string
}) {
  const id = useId()
  // Keep the raw text so typing "React, " doesn't lose the trailing comma.
  const [text, setText] = useState(value.join(", "))
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        value={text}
        placeholder={placeholder}
        onChange={(e) => {
          setText(e.target.value)
          onChange(
            e.target.value
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
          )
        }}
      />
      <FieldDescription>{description ?? "Separate with commas."}</FieldDescription>
    </Field>
  )
}

let keySeed = 0

/** A list of repeatable items (experience, projects...) with add, remove and reorder. */
export function ListEditor<T>({
  items,
  onChange,
  createItem,
  itemTitle,
  addLabel,
  max,
  renderItem,
}: {
  items: T[]
  onChange: (items: T[]) => void
  createItem: () => T
  itemTitle: (item: T, index: number) => string
  addLabel: string
  max: number
  renderItem: (item: T, update: (patch: Partial<T>) => void, index: number) => ReactNode
}) {
  // Stable keys so inputs keep their state when items are removed or reordered.
  const [keys, setKeys] = useState(() => items.map(() => keySeed++))
  if (keys.length !== items.length) {
    // Items were replaced from outside (e.g. reset); start fresh.
    setKeys(items.map(() => keySeed++))
  }

  const update = (index: number, patch: Partial<T>) =>
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)))
  const remove = (index: number) => {
    setKeys(keys.filter((_, i) => i !== index))
    onChange(items.filter((_, i) => i !== index))
  }
  const move = (index: number, dir: -1 | 1) => {
    const swap = <V,>(list: V[]) => {
      const next = [...list]
      const [moved] = next.splice(index, 1)
      next.splice(index + dir, 0, moved!)
      return next
    }
    setKeys(swap(keys))
    onChange(swap(items))
  }
  const add = () => {
    setKeys([...keys, keySeed++])
    onChange([...items, createItem()])
  }

  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={keys[i] ?? `i${i}`} className="rounded-md border-2 border-brand-forest/15 bg-background p-4">
          <div className="mb-4 flex items-center justify-between gap-2">
            <p className="truncate text-sm font-medium">{itemTitle(item, i)}</p>
            <div className="flex shrink-0 gap-0.5">
              <Button type="button" size="icon-xs" variant="ghost" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">
                <ArrowUpIcon />
              </Button>
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                disabled={i === items.length - 1}
                onClick={() => move(i, 1)}
                aria-label="Move down"
              >
                <ArrowDownIcon />
              </Button>
              <Button type="button" size="icon-xs" variant="ghost" onClick={() => remove(i)} aria-label="Remove">
                <Trash2Icon className="text-destructive" />
              </Button>
            </div>
          </div>
          <div className="space-y-4">{renderItem(item, (patch) => update(i, patch), i)}</div>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        className={cn("w-full border-dashed shadow-none hover:shadow-block-sm", items.length >= max && "hidden")}
        onClick={add}
      >
        <PlusIcon data-icon="inline-start" /> {addLabel}
      </Button>
    </div>
  )
}
