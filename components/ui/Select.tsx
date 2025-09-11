'use client'

import React, { forwardRef } from 'react'

interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange' | 'size'> {
  options: SelectOption[]
  label?: string
  variant?: 'default' | 'minimal' | 'outlined'
  size?: 'sm' | 'md' | 'lg'
  error?: string
  helperText?: string
  onChange?: (value: string) => void
  className?: string
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ 
    options,
    label, 
    variant = 'default', 
    size = 'md', 
    error, 
    helperText, 
    onChange,
    className = '',
    ...props 
  }, ref) => {
    const baseClasses = 'w-full transition-all duration-300 outline-none font-light appearance-none'
    
    const sizeClasses = {
      sm: 'px-3 py-2 text-sm',
      md: 'px-4 py-3',
      lg: 'px-6 py-4 text-lg'
    }
    
    const variantClasses = {
      default: 'border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500',
      minimal: 'border-b border-[#8D8D8D] focus:border-b-2 focus:border-primary-500 bg-transparent',
      outlined: 'border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500'
    }
    
    const labelClasses = {
      default: 'block text-sm font-semibold text-gray-700 mb-2',
      minimal: 'block font-normal text-[#8D8D8D] mb-1',
      outlined: 'block text-sm font-medium text-gray-700 mb-2'
    }
    
    const selectClasses = `${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`
    
    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      if (onChange) {
        onChange(e.target.value)
      }
    }
    
    return (
      <div className="w-full">
        {label && (
          <label 
            htmlFor={props.id} 
            className={labelClasses[variant]}
            style={{
              fontFamily: "'Poppins', sans-serif",
              fontWeight: variant === 'minimal' ? 400 : 600
            }}
          >
            {label}
          </label>
        )}
        
        <div className="relative">
          <select
            ref={ref}
            className={selectClasses}
            style={{
              fontFamily: "'Poppins', sans-serif",
              fontWeight: 400
            }}
            onChange={handleChange}
            {...props}
          >
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className="py-2"
              >
                {option.label}
              </option>
            ))}
          </select>
          
          {/* Custom dropdown arrow */}
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
            <svg
              className="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>
        
        {error && (
          <p className="mt-1 text-sm text-red-600">{error}</p>
        )}
        
        {helperText && !error && (
          <p className="mt-1 text-sm text-gray-500">{helperText}</p>
        )}
      </div>
    )
  }
)

Select.displayName = 'Select'

export default Select
