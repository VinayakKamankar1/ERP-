import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
}

export function Input({
  label,
  error,
  helperText,
  id,
  className = '',
  ...props
}: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={id} className="text-sm font-normal text-[#1b263b]">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm font-normal text-[#1b263b] placeholder:text-[#73808f] focus:outline-none focus:border-[#3a5a40] ${className}`}
        {...props}
      />
      {error && (
        <p className="text-xs font-normal text-[#8f5048]">{error}</p>
      )}
      {!error && helperText && (
        <p className="text-xs font-normal text-[#73808f]">{helperText}</p>
      )}
    </div>
  )
}
