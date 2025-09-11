'use client'

import React, { forwardRef } from 'react'

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  variant?: 'default' | 'minimal' | 'outlined'
  size?: 'sm' | 'md' | 'lg'
  error?: string
  helperText?: string
  className?: string
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ 
    label, 
    variant = 'default', 
    size = 'md', 
    error, 
    helperText, 
    className = '',
    ...props 
  }, ref) => {
    const baseClasses = 'w-full transition-all duration-300 outline-none font-light resize-none'
    
    const sizeClasses = {
      sm: 'px-3 py-2 text-sm',
      md: 'px-4 py-3',
      lg: 'px-6 py-4 text-lg'
    }
    
    const variantClasses = {
      default: 'border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500',
      minimal: 'border-b border-[#8D8D8D] focus:border-b focus:border-black bg-transparent',
      outlined: 'border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500'
    }
    
    const labelClasses = {
      default: 'block text-sm font-semibold text-gray-700 mb-2',
      minimal: 'block font-normal text-[#8D8D8D] mb-1',
      outlined: 'block text-sm font-medium text-gray-700 mb-2'
    }
    
    const textareaClasses = `${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`
    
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
        
        <textarea
          ref={ref}
          className={textareaClasses}
          style={{
            fontFamily: "'Poppins', sans-serif",
            fontWeight: 400
          }}
          {...props}
        />
        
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

Textarea.displayName = 'Textarea'

export default Textarea
