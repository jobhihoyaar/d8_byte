"use client"

import { ChevronDown } from 'lucide-react'

interface AdminDropdownProps {
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  placeholder?: string
  className?: string
}

export default function AdminDropdown({
  value,
  onChange,
  options,
  placeholder = "Select...",
  className = ""
}: AdminDropdownProps) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`
          w-full appearance-none px-4 py-2 pr-10
          bg-[#1a1a1a] hover:bg-[#252525]
          border border-white/10 rounded-lg
          text-white placeholder-white/40
          focus:outline-none focus:ring-2 focus:ring-[#fe3e00]/50
          transition-colors cursor-pointer
          [&>option]:bg-[#1a1a1a] [&>option]:text-white [&>option]:py-2
          [&>option:hover]:bg-[#252525]
          ${className}
        `}
        style={{
          WebkitAppearance: 'none',
          MozAppearance: 'none'
        }}
      >
        {placeholder && <option value="" disabled className="text-white/40">{placeholder}</option>}
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            className="bg-[#1a1a1a] text-white py-2 hover:bg-[#252525]"
          >
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
    </div>
  )
} 