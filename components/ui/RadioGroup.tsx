'use client'

import React from 'react'

interface RadioOption {
  value: string
  label: string
  disabled?: boolean
}

interface RadioGroupProps {
  options: RadioOption[]
  value: string
  onChange: (value: string) => void
  label?: string
  variant?: 'default' | 'minimal'
  size?: 'sm' | 'md' | 'lg'
  error?: string
  className?: string
  name?: string
}

const labelClasses = {
  default: 'block text-sm font-semibold text-gray-700 mb-3',
  minimal: 'block font-normal text-[#8D8D8D] mb-2'
}

const optionClasses = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg'
}

const radioClasses = {
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-6 h-6'
}

const RadioGroup: React.FC<RadioGroupProps> = ({
  options,
  value,
  onChange,
  label,
  variant = 'default',
  size = 'md',
  error,
  className = '',
  name
}) => {
  // Generate a unique name if not provided to group radios correctly
  const groupName = React.useId?.() || name || 'radio-group'

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <span
          className={labelClasses[variant]}
          style={{
            fontFamily: "'Poppins', sans-serif",
            fontWeight: variant === 'minimal' ? 400 : 600
          }}
        >
          {label}
        </span>
      )}

      <div className="space-y-3">
        {options.map((option, idx) => {
          const id = `${groupName}-${option.value}`
          const isChecked = value === option.value
          return (
            <label
              key={option.value}
              htmlFor={id}
              className={`flex items-center cursor-pointer group transition-all duration-200 ${
                option.disabled ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-80'
              }`}
            >
              <div className="relative flex items-center">
                <input
                  id={id}
                  name={groupName}
                  type="radio"
                  value={option.value}
                  checked={isChecked}
                  onChange={() => !option.disabled && onChange(option.value)}
                  disabled={option.disabled}
                  className="sr-only"
                  aria-checked={isChecked}
                  tabIndex={option.disabled ? -1 : 0}
                />
                <div
                  className={`${radioClasses[size]} border-2 rounded-full flex items-center justify-center transition-all duration-200 ${
                    isChecked
                      ? 'border-primary-500 bg-primary-500'
                      : 'border-gray-300 bg-white group-hover:border-gray-400'
                  }`}
                  aria-hidden="true"
                >
                  {isChecked && (
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  )}
                </div>
              </div>
              <span
                className={`ml-3 ${optionClasses[size]} ${
                  isChecked ? 'text-gray-900 font-medium' : 'text-gray-600'
                }`}
                style={{
                  fontFamily: "'Poppins', sans-serif",
                  fontWeight: isChecked ? 500 : 400
                }}
              >
                {option.label}
              </span>
            </label>
          )
        })}
      </div>

      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}
    </div>
  )
}

export default RadioGroup
