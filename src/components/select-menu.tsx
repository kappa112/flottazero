'use client'

import { useEffect, useRef, useState } from 'react'

type Option = { value: string; label: string }

export default function SelectMenu({
  name,
  options,
  defaultValue,
  className,
  autoSubmit,
}: {
  name: string
  options: Option[]
  defaultValue: string
  className?: string
  autoSubmit?: boolean
}) {
  const [value, setValue] = useState(defaultValue)
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  const current = options.find((o) => o.value === value) ?? options[0]

  return (
    <div ref={box} className="relative">
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={'flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] ' + (className ?? '')}
      >
        <span>{current.label}</span>
        <span aria-hidden className="text-[10px] opacity-60">▾</span>
      </button>
      {open && (
        <div
          role="listbox"
          className="dropdown-panel absolute left-0 z-30 mt-2 w-56 border border-[var(--border)] bg-[var(--menu-bg)] p-1.5"
        >
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              role="option"
              aria-selected={o.value === value}
              onClick={() => {
                setValue(o.value)
                setOpen(false)
                if (autoSubmit) setTimeout(() => box.current?.closest('form')?.requestSubmit(), 0)
              }}
              className={
                'menu-item block w-full px-3 py-2 text-left text-sm ' +
                (o.value === value ? 'font-medium text-cyan-400' : '')
              }
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
